import express from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { db } from './db.js';
import { buildMap, collides, TILE, BASE_SPEED, mulberry, G, O, MAP_IDS } from '../shared/world.js';
import { normalizeAppearance, LIMITS } from '../shared/appearance.js';
import { CLASSES, CLASS_ORDER, DEFAULT_CLASS, getClass } from '../shared/umbandaClasses.js';
import { ITEMS, GEAR, MOUNTS, MONSTERS, BIOMES } from '../shared/gameContent.js';
import { QUESTS, SHOP_CATALOG } from '../shared/loreAndWorldData.js';
import { NPCS } from '../shared/npcs.js';
import { startDiscordBot } from './discordBot.js';

const PORT = process.env.PORT || 3001;
// Contas de staff: "nome:senha,nome2:senha2" (use variável de ambiente em produção!)
if(process.env.NODE_ENV==='production'&&!process.env.STAFF)throw new Error('Configure STAFF com usuário e senha fortes antes de publicar.');
const STAFF = Object.fromEntries((process.env.STAFF || 'admin:admin123').split(',').map(s => s.split(':')).map(([n, p]) => [n.toLowerCase(), p]));
const discordInteractionIds=new Map();

const app = express();
app.get('/health', (_, res) => res.json({ ok: true, online: players.size }));
// Se o cliente foi buildado (client/dist), o próprio servidor o entrega: 1 processo, 1 porta.
const DIST = fileURLToPath(new URL('../client/dist', import.meta.url));
if (fs.existsSync(DIST)) app.use(express.static(DIST));
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true } });

// Discord usa interações assinadas (slash commands) e webhook opcional para espelhar o chat do jogo.
app.post('/discord/interactions',express.raw({type:'application/json'}),(req,res)=>{
  const keyHex=process.env.DISCORD_PUBLIC_KEY,stamp=req.get('X-Signature-Timestamp'),sigHex=req.get('X-Signature-Ed25519');
  if(!keyHex||!stamp||!sigHex||!Buffer.isBuffer(req.body))return res.sendStatus(401);
  const age=Math.abs(Date.now()/1000-Number(stamp));if(!Number.isFinite(age)||age>300)return res.sendStatus(401);
  try{const prefix=Buffer.from('302a300506032b6570032100','hex'),rawKey=Buffer.from(keyHex,'hex'),signature=Buffer.from(sigHex,'hex');if(rawKey.length!==32||signature.length!==64)return res.sendStatus(401);const publicKey=crypto.createPublicKey({key:Buffer.concat([prefix,rawKey]),format:'der',type:'spki'});if(!crypto.verify(null,Buffer.concat([Buffer.from(stamp),req.body]),publicKey,signature))return res.sendStatus(401);}catch{return res.sendStatus(401);}
  let interaction;try{interaction=JSON.parse(req.body.toString('utf8'));}catch{return res.sendStatus(400);}
  if(interaction.id){const now=Date.now();for(const [id,time]of discordInteractionIds)if(now-time>300000)discordInteractionIds.delete(id);if(discordInteractionIds.has(interaction.id))return res.sendStatus(401);discordInteractionIds.set(interaction.id,now);if(discordInteractionIds.size>5000)discordInteractionIds.delete(discordInteractionIds.keys().next().value);}
  if(interaction.type===1)return res.json({type:1});
  if(interaction.type!==2)return res.json({type:4,data:{content:'Comando não suportado.',flags:64}});
  const command=interaction.data?.name,options=interaction.data?.options||[],message=String(options.find(o=>o.name==='mensagem')?.value||'').trim().slice(0,400),user=interaction.member?.user||interaction.user||{},roles=interaction.member?.roles||[];
  if(command==='graal-chat'){
    if(!message)return res.json({type:4,data:{content:'Escreva uma mensagem para o jogo.',flags:64}});
    io.emit('discord:message',{name:`Discord · ${String(user.global_name||user.username||'Aventureiro').slice(0,32)}`,text:message});
    log('discord',`Mensagem de ${user.username||'Discord'} enviada ao jogo`);
    return res.json({type:4,data:{content:'Mensagem enviada aos jogadores online.',flags:64}});
  }
  if(command==='graal-anunciar'){
    const allowed=(process.env.DISCORD_ADMIN_ROLE_IDS||'').split(',').map(v=>v.trim()).filter(Boolean);
    if(!allowed.length||!roles.some(role=>allowed.includes(role)))return res.json({type:4,data:{content:'Você não tem permissão para anunciar no jogo.',flags:64}});
    if(!message)return res.json({type:4,data:{content:'Escreva o anúncio do evento.',flags:64}});
    io.emit('broadcast',{text:message,from:`Discord · ${String(user.global_name||user.username||'Staff').slice(0,32)}`});
    log('discord',`Anúncio de ${user.username||'Staff'} enviado ao jogo`);
    return res.json({type:4,data:{content:'Anúncio enviado aos jogadores online.',flags:64}});
  }
  return res.json({type:4,data:{content:'Comando desconhecido.',flags:64}});
});

/** @type {Map<string, any>} socket.id -> jogador */
const players = new Map();
const rcSubs = new Set();
const logs = [];
const mobsByMap = new Map();
const worldEditsByMap = new Map();
const loadedWorldEdits=db.getWorldEdits();
const targetsEventIsland=edit=>edit?.portal?.to==='presente'||edit?.moveObject?.warp?.to==='presente'||edit?.moveBuilding?.warp?.to==='presente'||edit?.warp?.to==='presente';
const savedWorldEdits=Object.fromEntries(Object.entries(loadedWorldEdits).map(([mapId,edits])=>[mapId,(Array.isArray(edits)?edits:[]).filter(edit=>!targetsEventIsland(edit))]));
if(Object.values(loadedWorldEdits).reduce((n,edits)=>n+(Array.isArray(edits)?edits.length:0),0)!==Object.values(savedWorldEdits).reduce((n,edits)=>n+edits.length,0))db.saveWorldEdits(savedWorldEdits);
const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const STATES = new Set(['idle', 'walk', 'push']);
const EMOTES = new Set(['wave', 'heart', 'angry', 'sleep', 'lol', 'alert']);
const DISCORD_WEBHOOK=process.env.DISCORD_WEBHOOK_URL||'';
function mirrorChatToDiscord(p,text){
  if(!DISCORD_WEBHOOK)return;
  try{const u=new URL(DISCORD_WEBHOOK);if(u.protocol!=='https:'||!['discord.com','discordapp.com'].includes(u.hostname))return;}catch{return;}
  fetch(DISCORD_WEBHOOK,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({content:`**${String(p.name).slice(0,24)}** · ${p.map}: ${String(text).slice(0,450)}`,allowed_mentions:{parse:[]}})}).then(r=>{if(!r.ok)log('discord',`Webhook retornou HTTP ${r.status}`);}).catch(()=>log('discord','Webhook indisponível; o jogo continua normalmente.'));
}

// ───────────────────────── utilidades ─────────────────────────
function log(type, msg) {
  const e = { t: Date.now(), type, msg }; logs.push(e); if (logs.length > 500) logs.shift();
  console.log(`[${type}] ${msg}`);
  for (const id of rcSubs) io.to(id).emit('rc:log', e);
}
const hash = pw => { const salt = crypto.randomBytes(8).toString('hex'); return { salt, h: crypto.scryptSync(pw, salt, 32).toString('hex') }; };
const verify = (pw, { salt, h }) => crypto.timingSafeEqual(Buffer.from(h, 'hex'), crypto.scryptSync(pw, salt, 32));
const canSee = (viewer, t) => !t.invisible || viewer.role === 'staff';
const pub = p => ({ id: p.id, name: p.name, role: p.role, x: p.x, y: p.y, d: p.dir, s: p.state, app: p.appearance, inv: p.invisible, classId: p.classId, shield: p.shield, mountId:p.mountId,gear:p.equipment });
const self = p => ({ ...pub(p), gralats: p.gralats, hp: p.hp, maxHp: p.maxHp, speed: p.speedMult, jailed: p.jailed, noClip:!!p.noClip, godMode:!!p.godMode, cooldowns: p.cooldowns, inventory:p.inventory, mounts:p.mounts, xp:p.xp,questId:p.questId,questProgress:p.questProgress,completedQuests:p.completedQuests,dailyClaims:p.dailyClaims,ownedHats:p.ownedHats,ownedShields:p.ownedShields,ownedClasses:p.ownedClasses,ownedGear:p.ownedGear });
const classFamily = p => getClass(p.classId).family || p.classId;
const num = (v, min, max, d = 0) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : d);
const gearStats=p=>Object.values(p.equipment||{}).reduce((s,id)=>{const g=GEAR[id];if(g){s.attack+=g.attack||0;s.defense+=g.defense||0;s.speed+=g.speed||0;}return s;},{attack:0,defense:0,speed:0});

/** Envia evento para todos de um mapa (respeitando invisibilidade de `target`). */
function toMap(mapId, evt, payload, { target = null, except = null } = {}) {
  for (const p of players.values()) if (p.map === mapId && p !== except && (!target || canSee(p, target))) p.sock.emit(evt, payload);
}
const youUpdate = p => p.sock.emit('you:update', { gralats: p.gralats, hp: p.hp, maxHp: p.maxHp, speed: p.speedMult, invisible: p.invisible, jailed: p.jailed, noClip:!!p.noClip, godMode:!!p.godMode, classId:p.classId, cooldowns:p.cooldowns, shield:p.shield, inventory:p.inventory, mounts:p.mounts, mountId:p.mountId, xp:p.xp,questId:p.questId,questProgress:p.questProgress,completedQuests:p.completedQuests,dailyClaims:p.dailyClaims,ownedHats:p.ownedHats,ownedShields:p.ownedShields,ownedClasses:p.ownedClasses,ownedGear:p.ownedGear,gear:p.equipment,appearance:p.appearance });
const dirVec = d => DIRS[d] || [0, 1];
const classSpeed = (p,x=p.x,y=p.y) => {let m=1;if(classFamily(p)==='caboclo'&&['overworld','mata'].includes(p.map)){const map=buildMap(p.map),tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if([G.GRASS,G.GRASS2].includes(map.ground[ty*map.w+tx]))m*=1.12;}if(p.speedBuffUntil>Date.now())m*=1.16;if(p.mountId&&MOUNTS[p.mountId])m*=MOUNTS[p.mountId].speed;return m*(1+gearStats(p).speed);};
function floatNumber(p, value, kind) { toMap(p.map, 'combat:number', { id:p.id, value, kind }, {target:p}); }
function heal(p, amount, kind='heal') { const before=p.hp,bonus=classFamily(p)==='pretoVelho'?1.2:1; p.hp=Math.min(p.maxHp,p.hp+Math.round(amount*bonus)); if(p.hp>before){floatNumber(p, '+'+(p.hp-before), kind);p.sock.emit('you:update',{hp:p.hp,maxHp:p.maxHp});} }
function damage(from, target, amount, kind='damage', knock=0) {
  if (target.hp<=0) return;
  if(target.godMode){floatNumber(target,'BLOQUEIO','shield');return;}
  if(classFamily(target)==='pombaGira'&&Math.random()<0.08){floatNumber(target,'ESQUIVA','shield');return;}
  const reduction=(classFamily(target)==='pretoVelho' && target.state!=='walk' ? 0.9 : 1)*(1-Math.min(.4,gearStats(target).defense*.045))*(target.defenseDownUntil>Date.now()?1.2:1);
  const absorbed=Math.min(target.shield||0,amount); target.shield-=absorbed; if(absorbed) floatNumber(target,'-'+absorbed,'shield');
  const actual=Math.max(1,Math.round((amount-absorbed)*reduction)); target.hp=Math.max(0,target.hp-actual); if(actual) floatNumber(target,'-'+actual,kind);
  target.sock.emit('you:update',{hp:target.hp,maxHp:target.maxHp,shield:target.shield});
  if(knock){const v=dirVec(from.dir),x=target.x+v[0]*knock,y=target.y+v[1]*knock;if(!collides(buildMap(target.map),x,y))teleport(target,x,y);}
  if(target.hp===0){const winner=players.get(from.id);if(winner&&winner!==target){winner.gralats+=25;winner.xp+=10;winner.sock.emit('toast',{text:'Vitória no desafio · +25 Axé · +10 XP',kind:'success'});youUpdate(winner);savePlayer(winner);}target.hp=target.maxHp;target.shield=0;const s=spawnOf(target.map);teleport(target,s.x,s.y);target.sock.emit('you:update',{hp:target.hp,maxHp:target.maxHp,shield:0});log('pvp',`${from.name} derrotou ${target.name}`);}
}
function castSkill(p, key, aim={}) {
  const cls=getClass(p.classId), skill=cls.skills[key], now=Date.now(); if(!skill||p.jailed)return;
  if(p.role!=='staff'&&(p.cooldowns[key]||0)>now){p.sock.emit('skill:rejected',{key,remaining:p.cooldowns[key]-now});return;}
  p.cooldowns[key]=p.role==='staff'?now:now+skill.cooldown; p.sock.emit('you:update',{cooldowns:p.cooldowns});
  const v=dirVec(p.dir), originX=p.x,originY=p.y,ax=num(aim.x,originX-10000,originX+10000,originX+v[0]*skill.range),ay=num(aim.y,originY-10000,originY+10000,originY+v[1]*skill.range);
  let dx=ax-originX,dy=ay-originY,len=Math.hypot(dx,dy)||1; dx/=len;dy/=len;
  const aimDir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');let dashEndX=originX+dx*Math.min(len,skill.range),dashEndY=originY+dy*Math.min(len,skill.range);
  const fx={id:p.id,name:skill.name,key,classId:p.classId,type:skill.type,x:originX,y:originY,tx:originX+dx*Math.min(len,skill.range),ty:originY+dy*Math.min(len,skill.range),range:skill.range,color:skill.color,duration:skill.duration||650};
  toMap(p.map,'skill:fx',fx,{target:p});
  const castMap=p.map;
  setTimeout(()=>{
    if(!players.has(p.id)||p.map!==castMap)return;
    if(key==='F'&&classFamily(p)==='caboclo'){p.speedBuffUntil=Date.now()+6000;p.sock.emit('you:update',{speedBuffUntil:p.speedBuffUntil});heal(p,skill.heal||0);}
    if(['dash','dashHit','shield'].includes(skill.type)){const map=buildMap(p.map),dist=Math.min(skill.range,len||skill.range);let safe=0;for(let step=8;step<=dist;step+=8){if(collides(map,originX+dx*step,originY+dy*step))break;safe=step;}if(safe&&!collides(map,originX+dx*Math.min(dist,safe+8),originY+dy*Math.min(dist,safe+8)))safe=Math.min(dist,safe+8);dashEndX=originX+dx*safe;dashEndY=originY+dy*safe;if(safe)teleport(p,dashEndX,dashEndY);if(skill.shield){p.shield=Math.min(60,p.shield+skill.shield);p.shieldUntil=Date.now()+skill.duration;p.sock.emit('you:update',{shield:p.shield});floatNumber(p,'+'+skill.shield,'shield');}}
    if(key==='E'&&classFamily(p)==='pombaGira')p.slowUntil=0;
    const area=['circle','zone','heal'].includes(skill.type),ally=skill.type==='heal',isOutside=['house','jail','staff'].includes(p.map);
    const hits=(rx,ry,dist)=>area?dist<=skill.range:skill.type==='dashHit'?Math.hypot(originX+rx-dashEndX,originY+ry-dashEndY)<42:skill.type==='line'?(rx*dx+ry*dy)>=0&&(rx*dx+ry*dy)<=skill.range&&Math.abs(rx*dy-ry*dx)<24:['cone','shot'].includes(skill.type)?dist<=skill.range+20&&rx*dx+ry*dy>0&&Math.abs(rx*dy-ry*dx)<(skill.type==='cone'?48:20):false;
    for(const t of players.values()){
      if(t===p||t.map!==p.map||t.invisible||t.hp<=0||isOutside)continue;
      const rx=t.x-originX,ry=t.y-originY,dist=Math.hypot(rx,ry);
      if(ally){if(dist<=skill.range)heal(t,skill.heal||0);continue;}
      if(hits(rx,ry,dist)){damage({...p,dir:aimDir},t,skill.damage||0,'damage',(skill.type==='shot'||(key==='E'&&classFamily(p)==='pombaGira'))?5:0);if(skill.type==='zone'){t.slowUntil=Date.now()+(skill.duration||3000);t.sock.emit('you:update',{slowUntil:t.slowUntil});}if(skill.type==='line'){t.defenseDownUntil=Date.now()+3500;t.sock.emit('you:update',{defenseDownUntil:t.defenseDownUntil});}}
    }
    if(!isOutside){
      if(ally){if(Math.hypot(p.x-originX,p.y-originY)<=skill.range)heal(p,skill.heal||0);}
      else for(const m of mobsByMap.get(p.map)||[]){if(!m.alive)continue;const rx=m.x-originX,ry=m.y-originY,dist=Math.hypot(rx,ry);if(hits(rx,ry,dist)){mobDamage(p,m,skill.damage||0);if(skill.type==='zone'&&classFamily(p)==='pretoVelho')m.slowUntil=Date.now()+(skill.duration||3000);if((skill.type==='zone'&&classFamily(p)==='pombaGira')||skill.type==='line')m.defenseDownUntil=Date.now()+3500;if(skill.type==='shot'||(key==='E'&&classFamily(p)==='pombaGira')){m.x+=dx*7;m.y+=dy*7;}}}
    }
    if(key==='F'&&classFamily(p)==='caboclo'){
      for(const t of players.values())if(t!==p&&t.map===p.map&&!t.invisible&&Math.hypot(t.x-originX,t.y-originY)<=skill.range){t.speedBuffUntil=Date.now()+6000;t.sock.emit('you:update',{speedBuffUntil:t.speedBuffUntil});const d=Math.hypot(t.x-originX,t.y-originY)||1,x=t.x+(t.x-originX)/d*22,y=t.y+(t.y-originY)/d*22;if(!collides(buildMap(t.map),x,y))teleport(t,x,y);}
      for(const m of mobsByMap.get(p.map)||[])if(m.alive&&Math.hypot(m.x-originX,m.y-originY)<=skill.range){const d=Math.hypot(m.x-originX,m.y-originY)||1;m.x+=(m.x-originX)/d*24;m.y+=(m.y-originY)/d*24;}
    }
  }, ['zone','line','cone','circle','heal'].includes(skill.type)?380:skill.type==='shot'?220:90);
  if(skill.type==='zone'&&skill.duration>1000){for(let t=1000;t<skill.duration;t+=1000)setTimeout(()=>{
    if(!players.has(p.id)||p.map!==castMap)return;
    for(const target of players.values())if(target!==p&&target.map===castMap&&!target.invisible&&Math.hypot(target.x-originX,target.y-originY)<=skill.range){damage(p,target,skill.damage||0,'damage',0);if(classFamily(p)==='pombaGira'){target.defenseDownUntil=Date.now()+1800;target.sock.emit('you:update',{defenseDownUntil:target.defenseDownUntil});}if(classFamily(p)==='pretoVelho'){target.slowUntil=Date.now()+1200;target.sock.emit('you:update',{slowUntil:target.slowUntil});}}
    for(const m of mobsByMap.get(castMap)||[])if(m.alive&&Math.hypot(m.x-originX,m.y-originY)<=skill.range)mobDamage(p,m,skill.damage||0);
  },t);}
}

/** Troca de mapa (sem tela de loading: o cliente reconstrói o mundo a partir do id determinístico). */
function changeMap(p, mapId, x, y, staffTeleport=false) {
  if(mapId==='presente'&&!staffTeleport)return false;
  const old = p.map;
  if (old && old !== mapId) toMap(old, 'player:leave', { id: p.id }, { target: p, except: p });
  p.map = mapId; p.x = x; p.y = y; p.lastMove = Date.now();
  if(old&&old!==mapId&&mapId!=='overworld'&&p.questId&&QUESTS[p.questId]?.target==='travel'){p.questProgress=1;p.sock.emit('quest:update',{questId:p.questId,questProgress:1});}
  if(BIOMES[mapId]&&!p.visitedMaps.includes(mapId)){p.visitedMaps.push(mapId);p.gralats+=mapId==='overworld'?0:35;if(mapId==='presente')p.inventory.presente_evento=(p.inventory.presente_evento||0)+1;p.sock.emit('toast',{text:mapId==='presente'?'Ilha descoberta · +35 Axé · presente especial recebido!':`Novo reino descoberto · +${mapId==='overworld'?0:35} Axé`,kind:'success'});if(p.questId&&QUESTS[p.questId]?.target==='travel'&&mapId!=='overworld'){p.questProgress=1;p.sock.emit('quest:update',{questId:p.questId,questProgress:1});}savePlayer(p);}
  ensureMonsters(mapId);
  p.sock.emit('map:state', { mapId, you: self(p), players: [...players.values()].filter(o => o !== p && o.map === mapId && canSee(p, o)).map(pub), monsters:(mobsByMap.get(mapId)||[]).map(mobPublic),worldEdits:worldEditsByMap.get(mapId)||[] });
  toMap(mapId, 'player:join', pub(p), { target: p, except: p });
  return true;
}
function teleport(p, x, y) {
  p.x = x; p.y = y; p.lastMove = Date.now();
  p.sock.emit('you:correct', { x, y });
  toMap(p.map, 'player:tp', { id: p.id, x, y }, { target: p, except: p });
}
function nearestWalkable(map,x,y){if(!collides(map,x,y))return{x,y};const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);for(let r=1;r<=8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const px=(tx+dx)*TILE+TILE/2,py=(ty+dy)*TILE+TILE/2;if(!collides(map,px,py))return{x:px,y:py};}return map.spawn;}
const placeAt = (p, mapId, x, y, staffTeleport=false) => (p.map === mapId ? teleport(p, x, y) : changeMap(p, mapId, x, y, staffTeleport));
const spawnOf = id => buildMap(id).spawn;
function ensureMonsters(mapId){
  if(mobsByMap.has(mapId)||!BIOMES[mapId])return;
  const map=buildMap(mapId),types=Object.values(MONSTERS).filter(m=>m.biomes.includes(mapId)&&!m.boss),bosses=Object.values(MONSTERS).filter(m=>m.biomes.includes(mapId)&&m.boss),rand=mulberry(mapId.split('').reduce((a,c)=>a+c.charCodeAt(0),19)*7919),list=[];
  for(let i=0;i<(types.length?8:0);i++){
    let x=map.w/2,y=map.h/2;
    for(let tries=0;tries<80;tries++){const tx=4+Math.floor(rand()*(map.w-8)),ty=4+Math.floor(rand()*(map.h-8));if(!collides(map,tx*TILE+8,ty*TILE+8)&&Math.hypot(tx-map.w/2,ty-map.h/2)>9){x=tx*TILE+8;y=ty*TILE+8;break;}}
    const t=types[i%types.length];list.push({id:`${mapId}-beast-${i}`,type:t.id,map:mapId,x,y,homeX:x,homeY:y,hp:t.hp,maxHp:t.hp,alive:true,respawnAt:0,lastAttack:0});
  }
  for(const boss of bosses){const pos=nearestWalkable(map,map.w*.68*TILE+8,map.h*.68*TILE+8);list.push({id:`${mapId}-boss-${boss.id}`,type:boss.id,map:mapId,x:pos.x,y:pos.y,homeX:pos.x,homeY:pos.y,hp:boss.hp,maxHp:boss.hp,alive:true,respawnAt:0,lastAttack:0,boss:true});}
  mobsByMap.set(mapId,list);
}
const mobPublic=m=>{const d=MONSTERS[m.type];return{id:m.id,type:m.type,x:m.x,y:m.y,hp:m.hp,maxHp:m.maxHp,alive:m.alive,name:d.name,boss:!!d.boss,icon:d.icon,color:d.color};};
const BUILDINGS={home:{w:6,h:5},shop:{w:6,h:5},inn:{w:6,h:5},smith:{w:7,h:5},stable:{w:7,h:5},sanctuary:{w:8,h:5},townhall:{w:10,h:6}};
const SOLID_OBJECTS=new Set([O.TREE,O.ROCK,O.TORCH,O.WALL,O.BUSH,O.CRYSTAL,O.CACTUS,O.ROOTS]);
function applyWorldEdit(map,edit){
  if(edit.portal){const {x,y,to,tx,ty,label}=edit.portal;if(x<0||y<0||x>=map.w||y>=map.h)return;const i=y*map.w+x;map.objects[i]=O.PORTAL;map.collide[i]=0;map.warps=map.warps.filter(w=>w.x!==x||w.y!==y);map.warps.push({x,y,to,tx,ty,label});return;}
  if(edit.removePortal){const {x,y}=edit.removePortal;if(x<0||y<0||x>=map.w||y>=map.h)return;const i=y*map.w+x;if(map.objects[i]===O.PORTAL)map.objects[i]=O.NONE;map.collide[i]=([G.WATER,G.SKY].includes(map.ground[i]))?1:0;map.warps=map.warps.filter(w=>w.x!==x||w.y!==y);return;}
  if(edit.moveObject){const {from,to,object,warp}=edit.moveObject;if(from.tx<0||from.ty<0||to.tx<0||to.ty<0||from.tx>=map.w||from.ty>=map.h||to.tx>=map.w||to.ty>=map.h)return;const fi=from.ty*map.w+from.tx,ti=to.ty*map.w+to.tx;map.objects[fi]=O.NONE;map.collide[fi]=map.ground[fi]===G.WATER?1:0;map.objects[ti]=object;map.collide[ti]=(map.ground[ti]===G.WATER||SOLID_OBJECTS.has(object))?1:0;if(warp){map.warps=map.warps.filter(w=>!(w.x===from.tx&&w.y===from.ty));map.warps.push({...warp,x:to.tx,y:to.ty});}return;}
  if(edit.moveBuilding){const {from,to,building,warp}=edit.moveBuilding,old=map.buildings.find(b=>b.tx===from.tx&&b.ty===from.ty);if(!old)return;map.buildings=map.buildings.filter(b=>b!==old);map.warps=map.warps.filter(w=>!(w.x===old.doorX&&w.y===old.doorY));for(let y=0;y<old.h;y++)for(let x=0;x<old.w;x++){const tx=old.tx+x,ty=old.ty+y;if(tx<0||ty<0||tx>=map.w||ty>=map.h)continue;const i=ty*map.w+tx;map.objects[i]=O.NONE;map.collide[i]=map.ground[i]===G.WATER?1:0;}map.buildings.push(building);for(let y=0;y<building.h;y++)for(let x=0;x<building.w;x++){const tx=building.tx+x,ty=building.ty+y;if(tx<0||ty<0||tx>=map.w||ty>=map.h)continue;map.objects[ty*map.w+tx]=O.NONE;map.collide[ty*map.w+tx]=(tx===building.doorX&&ty===building.doorY)?0:1;}if(warp)map.warps.push(warp);return;}
  if(edit.removeBuilding){const {tx,ty}=edit.removeBuilding,b=map.buildings.find(x=>x.tx===tx&&x.ty===ty);if(!b)return;map.buildings=map.buildings.filter(x=>x!==b);map.warps=map.warps.filter(w=>!(w.x===b.doorX&&w.y===b.doorY));for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const px=b.tx+x,py=b.ty+y;if(px<0||py<0||px>=map.w||py>=map.h)continue;map.objects[py*map.w+px]=O.NONE;map.collide[py*map.w+px]=map.ground[py*map.w+px]===G.WATER?1:0;}return;}
  if(edit.building){const b=edit.building;if(!map.buildings.some(x=>x.tx===b.tx&&x.ty===b.ty&&x.type===b.type))map.buildings.push(b);for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const tx=b.tx+x,ty=b.ty+y;if(tx<0||ty<0||tx>=map.w||ty>=map.h)continue;map.objects[ty*map.w+tx]=O.NONE;map.collide[ty*map.w+tx]=(tx===b.doorX&&ty===b.doorY)?0:1;}if(edit.warp&&!map.warps.some(w=>w.x===edit.warp.x&&w.y===edit.warp.y))map.warps.push(edit.warp);return;}
  const {tx,ty,object}=edit;if(tx<0||ty<0||tx>=map.w||ty>=map.h)return;const i=ty*map.w+tx;map.objects[i]=object;map.collide[i]=([G.WATER,G.SKY].includes(map.ground[i])||SOLID_OBJECTS.has(object))?1:0;
}
function persistWorldEdit(mapId,edit){const map=buildMap(mapId),edits=worldEditsByMap.get(mapId)||[];applyWorldEdit(map,edit);edits.push(edit);worldEditsByMap.set(mapId,edits);db.saveWorldEdits(Object.fromEntries(worldEditsByMap));toMap(mapId,'world:edit',edit);}
for(const [mapId,edits] of Object.entries(savedWorldEdits)){const map=buildMap(mapId);if(!map||!Array.isArray(edits))continue;for(const edit of edits)applyWorldEdit(map,edit);worldEditsByMap.set(mapId,edits);}
function mobDamage(p,m,amount){
  if(!m?.alive)return;const finalDamage=Math.round(amount*(m.defenseDownUntil>Date.now()?1.2:1));m.hp=Math.max(0,m.hp-finalDamage);toMap(m.map,'monster:hit',{id:m.id,hp:m.hp,maxHp:m.maxHp,by:p.id},{target:p});
  if(m.hp>0)return;
  m.alive=false;m.respawnAt=Date.now()+(MONSTERS[m.type].boss?90000:18000);p.xp+=MONSTERS[m.type].xp;p.gralats+=10+MONSTERS[m.type].xp;p.kills++;
  if(p.questId&&QUESTS[p.questId]?.target==='kill'){p.questProgress=Math.min(QUESTS[p.questId].count,p.questProgress+1);p.sock.emit('quest:update',{questId:p.questId,questProgress:p.questProgress});}
  const drop=MONSTERS[m.type].drop;p.inventory[drop]=(p.inventory[drop]||0)+1;
  savePlayer(p);
  const unlock='';
  toMap(m.map,'monster:death',{id:m.id,boss:!!MONSTERS[m.type].boss});p.sock.emit('toast',{text:`${MONSTERS[m.type].name} derrotado · +${MONSTERS[m.type].xp} XP · ${ITEMS[drop].name}${unlock}`,kind:'success'});youUpdate(p);
  log('pve',`${p.name} derrotou ${MONSTERS[m.type].name} em ${m.map}`);
}

function removePlayer(p, why) {
  if (!players.delete(p.id)) return;
  rcSubs.delete(p.id);
  toMap(p.map, 'player:leave', { id: p.id }, { target: p });
  savePlayer(p);
  log('conn', `${p.name} saiu (${why})`);
}
function savePlayer(p){db.saveAccount({name:p.name,pass:p.pass,gralats:p.gralats,appearance:p.appearance,classId:p.classId,inventory:p.inventory,mounts:p.mounts,mountId:p.mountId,xp:p.xp,kills:p.kills,questId:p.questId,questProgress:p.questProgress,completedQuests:p.completedQuests,dailyClaims:p.dailyClaims,ownedHats:p.ownedHats,ownedShields:p.ownedShields,ownedClasses:p.ownedClasses,ownedGear:p.ownedGear,equipment:p.equipment,visitedMaps:p.visitedMaps});}

// ───────────────────────── conexões ─────────────────────────
io.on('connection', sock => {
  const ip = sock.handshake.address;

  sock.on('login', (d, ack) => {
    if (typeof ack !== 'function' || players.has(sock.id)) return;
    const name = String(d?.name ?? '').trim(), key = name.toLowerCase(), pw = String(d?.password ?? '');
    if (!/^[A-Za-z0-9_]{3,14}$/.test(name)) return ack({ ok: false, error: 'Nome inválido (3–14 letras/números/_).' });
    if (db.isBanned(name)) return ack({ ok: false, error: 'Esta conta está banida.' });
    if ([...players.values()].some(p => p.name.toLowerCase() === key)) return ack({ ok: false, error: 'Este nome já está online.' });
    const isStaff = key in STAFF;
    const existingAccount=db.getAccount(name);let acc = existingAccount ?? { name, pass: null, gralats: 100, appearance: normalizeAppearance(d?.appearance) };
    if (isStaff) { if (pw !== STAFF[key]) return ack({ ok: false, error: 'Senha de staff incorreta.' }); }
    else if (acc.pass) { if (!verify(pw, acc.pass)) return ack({ ok: false, error: 'Senha incorreta.' }); }
    else if (pw) acc.pass = hash(pw);

    const starterGear=['espada_madeira','tunica_viajante','botas_couro'],legacyWeapon=existingAccount&& !Array.isArray(acc.ownedGear)?Object.values(GEAR).find(g=>g.slot==='weapon'&&g.appearance===acc.appearance?.sword)?.id:null,ownedGear=[...new Set([...starterGear,...(Array.isArray(acc.ownedGear)?acc.ownedGear.filter(id=>GEAR[id]):[]),...(legacyWeapon?[legacyWeapon]:[])])],equipment={weapon:acc.equipment?.weapon,armor:acc.equipment?.armor,boots:acc.equipment?.boots,amulet:acc.equipment?.amulet};
    equipment.weapon=ownedGear.includes(equipment.weapon)?equipment.weapon:(legacyWeapon&&ownedGear.includes(legacyWeapon)?legacyWeapon:'espada_madeira');equipment.armor=ownedGear.includes(equipment.armor)?equipment.armor:'tunica_viajante';equipment.boots=ownedGear.includes(equipment.boots)?equipment.boots:'botas_couro';equipment.amulet=ownedGear.includes(equipment.amulet)?equipment.amulet:null;
    const appearance=normalizeAppearance(acc.appearance),weapon=GEAR[equipment.weapon],armor=GEAR[equipment.armor];if(weapon?.appearance!==undefined)appearance.sword=weapon.appearance;if(armor?.look)Object.assign(appearance,armor.look);
    const p = { id: sock.id, sock, ip, name, pass: acc.pass, role: isStaff ? 'staff' : 'player', map: null, x: 0, y: 0, dir: 'down', state: 'idle',
      appearance, equipment, ownedGear, gralats: acc.gralats, hp: 100, maxHp: 100, speedMult: 1, invisible: false, jailed: false,
      ping: 0, lastMove: Date.now(), lastAtk: 0, chatTimes: [], classId: CLASSES[acc.classId]?acc.classId:DEFAULT_CLASS, lastClassChange:0, cooldowns: {}, shield: 0, shieldUntil: 0, speedBuffUntil: 0, slowUntil: 0, defenseDownUntil: 0,
      inventory:{pocao:2,erva:1,...(acc.inventory||{})},mounts:Array.isArray(acc.mounts)?acc.mounts.filter(id=>MOUNTS[id]):['jaguatirica'],mountId:acc.mounts?.includes(acc.mountId)?acc.mountId:null,xp:Math.max(0,+acc.xp||0),kills:Math.max(0,+acc.kills||0),lastPassiveHeal:0,questId:QUESTS[acc.questId]?acc.questId:null,questProgress:Math.max(0,+acc.questProgress||0),completedQuests:Array.isArray(acc.completedQuests)?acc.completedQuests.filter(id=>QUESTS[id]):[],dailyClaims:acc.dailyClaims&&typeof acc.dailyClaims==='object'?acc.dailyClaims:{},ownedHats:Array.isArray(acc.ownedHats)?acc.ownedHats:[0,1,2,3],ownedShields:Array.isArray(acc.ownedShields)?acc.ownedShields:[1,2],ownedClasses:Array.isArray(acc.ownedClasses)?acc.ownedClasses.filter(id=>CLASSES[id]):CLASS_ORDER.slice(0,4),visitedMaps:Array.isArray(acc.visitedMaps)?acc.visitedMaps.filter(id=>BIOMES[id]):[] };
    players.set(sock.id, p);
    const s = spawnOf('overworld');
    ack({ ok: true });
    changeMap(p, 'overworld', s.x, s.y);
    log('conn', `${name} entrou (${p.role}) ip=${ip}`);
  });

  // Movimento: o cliente prediz; o servidor valida velocidade + colisão e corrige se trapacear/dessincronizar.
  sock.on('move', m => {
    const p = players.get(sock.id); if (!p || !m) return;
    if(p.doorTransition)return;
    const now = Date.now(), dt = Math.min((now - p.lastMove) / 1000, 0.5); p.lastMove = now;
    const nx = +m.x, ny = +m.y; if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
    const map = buildMap(p.map);
    const slow=p.slowUntil>Date.now()?0.62:1, nature=classSpeed(p,nx,ny);
    if (Math.hypot(nx - p.x, ny - p.y) > BASE_SPEED * nature * p.speedMult * slow * dt * 1.4 + 6 || (!p.noClip&&collides(map, nx, ny))) return sock.emit('you:correct', { x: p.x, y: p.y });
    p.x = nx; p.y = ny;
    if(p.shieldUntil&&p.shieldUntil<Date.now()&&p.shield){p.shield=0;p.sock.emit('you:update',{shield:0});}
    if(classFamily(p)==='caboclo'&&['overworld','mata'].includes(p.map)){const tx=Math.floor(nx/TILE),ty=Math.floor(ny/TILE),tile=map.ground[ty*map.w+tx];if([G.GRASS,G.GRASS2].includes(tile)&&Date.now()-p.lastPassiveHeal>3000){p.lastPassiveHeal=Date.now();heal(p,2,'heal');}}
    if (m.d in DIRS) p.dir = m.d;
    if (STATES.has(m.s)) p.state = m.s;
    const tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE);
    const w = map.warps.find(w => w.x === tx && w.y === ty);
  const enterableDoor=w&&(MAP_IDS.includes(w.to)&&['house','shop','smith','inn','stable','sanctuary'].includes(w.to)||(['house','shop','smith','inn','stable','sanctuary'].includes(p.map)&&w.to==='overworld'));
    if (w && !p.jailed && !enterableDoor) {
      if(w.to==='presente'){p.sock.emit('toast',{text:'A Ilha dos Eventos só pode ser acessada por teleporte da Staff.',kind:'warn'});return;}
      changeMap(p, w.to, w.tx * TILE + TILE / 2, w.ty * TILE + TILE / 2);
    }
  });

  sock.on('door:use',()=>{
    const p=players.get(sock.id);if(!p||p.jailed||p.doorTransition)return;
    const interiors=['house','shop','smith','inn','stable','sanctuary'],map=buildMap(p.map),doors=map.warps.filter(w=>interiors.includes(w.to)||(interiors.includes(p.map)&&w.to==='overworld')).map(w=>({w,d:Math.hypot(p.x-(w.x*TILE+TILE/2),p.y-(w.y*TILE+TILE/2))})).sort((a,b)=>a.d-b.d),near=doors[0];
    if(!near||near.d>34)return p.sock.emit('toast',{text:'Chegue até a soleira para usar a porta.',kind:'warn'});
    const {w}=near,from=p.map,doorX=w.x*TILE+TILE/2,doorY=w.y*TILE+TILE/2;
    if(near.d>52)return p.sock.emit('toast',{text:'Aproxime-se pela entrada para usar esta porta.',kind:'warn'});
    if(near.d>34){const steps=Math.ceil(near.d/8);for(let i=1;i<steps;i++){const x=p.x+(doorX-p.x)*i/steps,y=p.y+(doorY-p.y)*i/steps;if(collides(map,x,y))return p.sock.emit('toast',{text:'Aproxime-se pelo caminho livre até a porta.',kind:'warn'});}teleport(p,doorX,doorY);}
    p.doorTransition=true;
    if(interiors.includes(w.to)){const outside=nearestWalkable(map,w.x*TILE+TILE/2,(w.y+1)*TILE+TILE/2);p.interiorReturn={mapId:from,x:outside.x,y:outside.y};}
    toMap(from,'door:opening',{x:w.x*TILE+TILE/2,y:w.y*TILE+TILE/2,to:w.to},{target:p});
    setTimeout(()=>{
      if(players.get(p.id)!==p||p.map!==from){p.doorTransition=false;return;}
      if(interiors.includes(from)&&w.to==='overworld'&&p.interiorReturn){const dest=p.interiorReturn,mapId=MAP_IDS.includes(dest.mapId)&&!interiors.includes(dest.mapId)?dest.mapId:'overworld',target=buildMap(mapId),pos=nearestWalkable(target,dest.x,dest.y);p.interiorReturn=null;changeMap(p,mapId,pos.x,pos.y);}
      else changeMap(p,w.to,w.tx*TILE+TILE/2,w.ty*TILE+TILE/2);
      p.doorTransition=false;
    },230);
  });

  sock.on('attack', () => {
    const p = players.get(sock.id), now = Date.now(); if (!p || now - p.lastAtk < 400) return; p.lastAtk = now;
    toMap(p.map, 'attack', { id: p.id }, { target: p, except: p });
    if (p.map === 'house'||p.map==='jail'||p.map==='staff') return;
    const v = DIRS[p.dir];
    for (const o of players.values()) {
      if (o === p || o.map !== p.map || o.invisible) continue;
      const dx = o.x - p.x, dy = o.y - p.y, fwd = dx * v[0] + dy * v[1], side = Math.abs(dx * v[1] - dy * v[0]);
      if (fwd > 0 && fwd < 26 && side < 14) {
        if(classFamily(p)==='exu'){for(const key of Object.keys(p.cooldowns))p.cooldowns[key]=Math.max(Date.now(),p.cooldowns[key]-350);p.sock.emit('you:update',{cooldowns:p.cooldowns});}
        damage(p,o,8+gearStats(p).attack,'damage',6);
      }
    }
    for(const m of mobsByMap.get(p.map)||[]){if(!m.alive)continue;const dx=m.x-p.x,dy=m.y-p.y,fwd=dx*v[0]+dy*v[1],side=Math.abs(dx*v[1]-dy*v[0]);if(fwd>0&&fwd<42&&side<18)mobDamage(p,m,16+gearStats(p).attack);}
  });

  sock.on('chat', text => {
    const p = players.get(sock.id); if (!p || typeof text !== 'string') return;
    text = text.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 120); if (!text) return;
    const now = Date.now(); p.chatTimes = p.chatTimes.filter(t => now - t < 4000);
    if (p.chatTimes.length >= 4) return sock.emit('toast', { text: 'Devagar! Você está falando rápido demais.', kind: 'warn' });
    p.chatTimes.push(now);
    toMap(p.map, 'chat', { id: p.id, name: p.name, text }, { target: p });
    mirrorChatToDiscord(p,text);
    log('chat', `[${p.map}] ${p.name}: ${text}`);
  });
  sock.on('chat:private',({to,message}={})=>{const p=players.get(sock.id);if(!p||typeof to!=='string'||typeof message!=='string')return;const text=message.replace(/[\u0000-\u001f]/g,'').trim().slice(0,120),targetName=to.trim().replace(/^@/,'').toLowerCase();if(!text||!targetName)return;const now=Date.now();p.chatTimes=p.chatTimes.filter(t=>now-t<4000);if(p.chatTimes.length>=4)return p.sock.emit('toast',{text:'Devagar! Você está falando rápido demais.',kind:'warn'});p.chatTimes.push(now);const target=[...players.values()].find(o=>o.name.toLowerCase()===targetName);if(!target)return p.sock.emit('toast',{text:'Esse jogador não está online.',kind:'warn'});const packet={id:p.id,name:p.name,to:target.name,text,private:true};p.sock.emit('chat:private',packet);if(target!==p)target.sock.emit('chat:private',packet);log('chat',`[privado] ${p.name} → ${target.name}`);});
  sock.on('emote', e => { const p = players.get(sock.id); if (p && EMOTES.has(e)) toMap(p.map, 'emote', { id: p.id, e }, { target: p }); });
  sock.on('appearance', a => {
    const p = players.get(sock.id); if (!p) return;
    const next=normalizeAppearance(a);if(!p.ownedHats.includes(next.hat))next.hat=p.appearance.hat;if(!p.ownedShields.includes(next.shield))next.shield=p.appearance.shield;p.appearance=next;toMap(p.map, 'player:update', { id: p.id, app: p.appearance }, { target: p });savePlayer(p);
  });
  sock.on('gear:equip',id=>{const p=players.get(sock.id),item=GEAR[id];if(!p||!item||!p.ownedGear.includes(id)||p.jailed)return;p.equipment[item.slot]=id;if(item.appearance!==undefined)p.appearance=normalizeAppearance({...p.appearance,sword:item.appearance});if(item.look)p.appearance=normalizeAppearance({...p.appearance,...item.look});youUpdate(p);p.sock.emit('appearance',p.appearance);toMap(p.map,'player:update',{id:p.id,app:p.appearance,gear:p.equipment},{target:p});savePlayer(p);p.sock.emit('toast',{text:`Equipado: ${item.name}`,kind:'success'});});
  sock.on('class:select', id => {const p=players.get(sock.id);if(!p||!CLASSES[id]||p.jailed||p.classId===id)return;if(p.role!=='staff'&&p.map!=='sanctuary')return p.sock.emit('toast',{text:'A troca de arquétipo acontece no Santuário de Firmeza.',kind:'warn'});if(p.role!=='staff'&&!p.ownedClasses.includes(id))return p.sock.emit('toast',{text:'Desbloqueie esta manifestação no Mercado de Graalia.',kind:'warn'});const now=Date.now();if(now-p.lastClassChange<12000)return p.sock.emit('class:rejected',{remaining:12000-(now-p.lastClassChange)});p.lastClassChange=now;p.classId=id;p.cooldowns={};p.sock.emit('you:update',{classId:id,cooldowns:p.cooldowns});toMap(p.map,'player:update',{id:p.id,classId:id},{target:p});savePlayer(p);log('class',`${p.name} escolheu ${getClass(id).name}`);});
  sock.on('skill:cast',({key,aim}={})=>{const p=players.get(sock.id);if(p)castSkill(p,key,aim);});
  sock.on('item:use',id=>{const p=players.get(sock.id),item=ITEMS[id];if(!p||!item||!p.inventory[id])return;if(item.use==='heal'){if(p.hp>=p.maxHp)return p.sock.emit('toast',{text:'Sua vitalidade já está cheia.',kind:'warn'});p.inventory[id]--;heal(p,item.value);youUpdate(p);}else if(item.use==='trade'){p.inventory[id]--;p.gralats+=item.value;youUpdate(p);}savePlayer(p);});
  sock.on('mount:toggle',id=>{const p=players.get(sock.id);if(!p||p.jailed)return;if(p.mountId===id)p.mountId=null;else if(MOUNTS[id]&&p.mounts.includes(id))p.mountId=id;else return p.sock.emit('toast',{text:'Essa montaria ainda não foi domada.',kind:'warn'});p.sock.emit('you:update',{mountId:p.mountId});toMap(p.map,'player:update',{id:p.id,mountId:p.mountId},{target:p});});
  sock.on('mount:buy',id=>{const p=players.get(sock.id),m=MOUNTS[id];if(!p||!m||p.jailed)return;if(p.map!=='stable')return p.sock.emit('toast',{text:'Visite o Estábulo de Graalia para adquirir montarias.',kind:'warn'});if(p.mounts.includes(id))return p.sock.emit('toast',{text:'Essa montaria já está no seu estábulo.',kind:'warn'});if(p.gralats<m.price)return p.sock.emit('toast',{text:'Axé insuficiente para esta montaria.',kind:'warn'});p.gralats-=m.price;p.mounts.push(id);savePlayer(p);youUpdate(p);p.sock.emit('toast',{text:`${m.name} agora está no seu estábulo.`,kind:'success'});});
  sock.on('map:travel',id=>{const p=players.get(sock.id);if(!p||!BIOMES[id]||BIOMES[id].event||BIOMES[id].dungeon||!BIOMES[p.map]||p.jailed)return;const target=buildMap(id);const s=target.spawn;changeMap(p,id,s.x,s.y);if(p.questId&&QUESTS[p.questId]?.target==='travel'&&id!== 'overworld'){p.questProgress=1;p.sock.emit('quest:update',{questId:id,questProgress:1});}log('travel',`${p.name} viajou para ${target.name}`);savePlayer(p);});
  sock.on('map:return',()=>{const p=players.get(sock.id);if(!p||p.jailed)return;const interiors=['house','shop','smith','inn','stable','sanctuary'];if(interiors.includes(p.map)&&p.interiorReturn){const dest=p.interiorReturn,mapId=MAP_IDS.includes(dest.mapId)&&!interiors.includes(dest.mapId)?dest.mapId:'overworld',map=buildMap(mapId),pos=nearestWalkable(map,dest.x,dest.y);p.interiorReturn=null;changeMap(p,mapId,pos.x,pos.y);p.sock.emit('toast',{text:'Você saiu do interior.',kind:'success'});savePlayer(p);return;}const s=spawnOf('overworld');const safe=nearestWalkable(buildMap('overworld'),s.x,s.y);if(p.map==='overworld')teleport(p,safe.x,safe.y);else changeMap(p,'overworld',safe.x,safe.y);p.sock.emit('toast',{text:'Você voltou à Ilha Principal.',kind:'success'});savePlayer(p);});
  const questStatus=(p,q)=>{if(!q)return'none';if(p.questId===q.id)return p.questProgress>=q.count?'ready':'active';if(p.questId)return'busy';if(q.daily?(p.dailyClaims[q.id]===Math.floor(Date.now()/86400000)):(p.completedQuests||[]).includes(q.id))return'completed';return'available';};
  const sendNpcDialog=(p,npc,text='')=>{const q=npc.questId?QUESTS[npc.questId]:null,status=questStatus(p,q),t=String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let message=npc.greeting;
    if(t){if(/miss|jornada|tarefa|ajud/.test(t)){message=q?`${q.description} ${q.objective}.`:`${npc.greeting} Posso conversar sobre caminhos, equipamentos e aventuras.`;}
      else if(/quem|nome|voce|historia/.test(t))message=npc.id==='bento'?'Sou Bento, um guia boiadeiro fictício de Graalia. Caminho com firmeza, respeito e cuidado por quem cruza estas trilhas.':`Sou ${npc.name}, ${npc.title.toLowerCase()}. Gosto de ajudar quem viaja por Graalia.`;
      else if(/boiadeir|campina|classe|guia/.test(t))message=npc.id==='bento'?'A classe Boiadeiro abre caminhos com laço, investida e proteção. Complete minha trilha para receber essa manifestação de fantasia.':'Boiadeiro é uma das manifestações de fantasia de Graalia, inspirada com respeito na linha dos guias boiadeiros.';
      else if(/mont|cavalo|lobo|jaguatirica/.test(t))message='Abra o botão 🐾 Montaria na HUD para escolher um companheiro que já tenha domado. A montaria acompanha seus passos e aumenta sua velocidade.';
      else if(/obrig|valeu|grato/.test(t))message='Axé no seu caminho. Volte quando precisar de orientação.';
      else if(status==='ready')message='Você cumpriu o combinado. Fale comigo para receber sua recompensa.';
      else if(status==='active')message=`Sua jornada segue em ${Math.min(p.questProgress,q.count)}/${q.count}. Continue no seu ritmo; estarei por aqui.`;
      else message='Entendi. Posso orientar sobre missões, caminhos, montarias ou sobre a minha história. O que gostaria de saber?';}
    if(status==='active'&&!t)message=`${npc.greeting} Sua jornada “${q.name}” está em ${Math.min(p.questProgress,q.count)}/${q.count}.`;
    if(status==='ready'&&!t)message=`${npc.greeting} Você completou “${q.name}”. Volte comigo para receber a recompensa.`;
    if(status==='busy'&&q)message=`${npc.greeting} Vejo que você já está em outra jornada. Conclua-a e depois podemos seguir juntos.`;
    p.sock.emit('npc:dialog',{npcId:npc.id,name:npc.name,title:npc.title,icon:npc.icon,color:npc.color,message,quest:q?{id:q.id,name:q.name,description:q.description,objective:q.objective,count:q.count,reward:q.reward}:null,status,progress:q&&p.questId===q.id?p.questProgress:0});};
  const acceptQuest=(p,id)=>{const q=QUESTS[id],day=Math.floor(Date.now()/86400000);if(!q||p.questId)return false;if(q.daily?(p.dailyClaims[id]===day):(p.completedQuests||[]).includes(id))return false;p.questId=id;p.questProgress=0;p.sock.emit('quest:update',{questId:id,questProgress:0});savePlayer(p);p.sock.emit('toast',{text:`Jornada aceita: ${q.name}`,kind:'success'});return true;};
  const claimQuest=p=>{const q=p&&QUESTS[p.questId];if(!q||p.questProgress<q.count)return false;p.gralats+=q.reward.axe;p.xp+=q.reward.xp;if(q.reward.item)p.inventory[q.reward.item]=(p.inventory[q.reward.item]||0)+q.reward.amount;if(q.reward.classId){p.ownedClasses=[...new Set([...p.ownedClasses,q.reward.classId])];p.sock.emit('you:update',{ownedClasses:p.ownedClasses});}if(q.daily)p.dailyClaims[q.id]=Math.floor(Date.now()/86400000);else p.completedQuests.push(q.id);p.questId=null;p.questProgress=0;youUpdate(p);p.sock.emit('toast',{text:`Jornada concluída · +${q.reward.axe} Axé · +${q.reward.xp} XP${q.reward.classId?' · nova manifestação desbloqueada':''}`,kind:'success'});savePlayer(p);return true;};
  sock.on('npc:interact',id=>{const p=players.get(sock.id),npc=NPCS[id];if(!p||!npc||p.jailed||p.map!==npc.map)return;if(Math.hypot(p.x-(npc.x*TILE+8),p.y-(npc.y*TILE+8))>54)return sock.emit('toast',{text:'Chegue um pouco mais perto para conversar.',kind:'warn'});sendNpcDialog(p,npc);});
  sock.on('npc:talk',({npcId,text}={})=>{const p=players.get(sock.id),npc=NPCS[npcId];if(!p||!npc||p.jailed||p.map!==npc.map||Math.hypot(p.x-(npc.x*TILE+8),p.y-(npc.y*TILE+8))>70)return;sendNpcDialog(p,npc,String(text||'').slice(0,100));});
  sock.on('npc:quest',({npcId,action}={})=>{const p=players.get(sock.id),npc=NPCS[npcId],q=npc?.questId&&QUESTS[npc.questId];if(!p||!q||p.jailed||p.map!==npc.map||Math.hypot(p.x-(npc.x*TILE+8),p.y-(npc.y*TILE+8))>70)return;const status=questStatus(p,q);if(action==='accept'&&status==='available'){acceptQuest(p,q.id);sendNpcDialog(p,npc);return;}if(action==='claim'&&status==='ready'){claimQuest(p);sendNpcDialog(p,npc,'obrigado');return;}sendNpcDialog(p,npc);});
  sock.on('quest:accept',id=>{const p=players.get(sock.id);if(!p)return;if(!acceptQuest(p,id))return p.sock.emit('toast',{text:'Finalize a jornada atual ou volte depois para aceitar esta missão.',kind:'warn'});});
  sock.on('quest:claim',()=>{const p=players.get(sock.id);if(!claimQuest(p))p?.sock.emit('toast',{text:'A missão ainda não está concluída.',kind:'warn'});});
  sock.on('shop:buy',id=>{
    const p=players.get(sock.id),item=SHOP_CATALOG.find(x=>x.id===id);if(!p||!item||p.jailed)return;
    const requiredMap=item.kind==='gear'?'smith':'shop';if(p.role!=='staff'&&p.map!==requiredMap)return p.sock.emit('toast',{text:item.kind==='gear'?'Visite a Forja de Graalia para comprar equipamentos.':'Visite o Mercado do Vilarejo para fazer esta compra.',kind:'warn'});
    const owned=item.kind==='hat'?p.ownedHats.includes(item.appearance):item.kind==='shield'?p.ownedShields.includes(item.appearance):item.kind==='class'?p.ownedClasses.includes(item.classId):item.kind==='gear'?p.ownedGear.includes(item.gearId):false;
    if(owned)return;if(p.gralats<item.price)return p.sock.emit('toast',{text:'Axé insuficiente para esta compra.',kind:'warn'});p.gralats-=item.price;
    if(item.kind==='item')p.inventory[item.id]=(p.inventory[item.id]||0)+1;
    else if(item.kind==='gear'){p.ownedGear.push(item.gearId);}
    else if(item.kind==='hat'){p.ownedHats.push(item.appearance);p.appearance=normalizeAppearance({...p.appearance,hat:item.appearance});p.sock.emit('appearance',p.appearance);toMap(p.map,'player:update',{id:p.id,app:p.appearance},{target:p});}
    else if(item.kind==='shield'){p.ownedShields.push(item.appearance);p.appearance=normalizeAppearance({...p.appearance,shield:item.appearance});p.sock.emit('appearance',p.appearance);toMap(p.map,'player:update',{id:p.id,app:p.appearance},{target:p});}
    else if(item.kind==='class')p.ownedClasses.push(item.classId);
    youUpdate(p);savePlayer(p);p.sock.emit('toast',{text:`${item.name} adquirido no mercado.`,kind:'success'});
  });
  sock.on('shop:sell',id=>{const p=players.get(sock.id),item=ITEMS[id];if(!p||p.jailed||!item||item.use!=='trade'||(p.inventory[id]||0)<1)return;if(p.map!=='shop')return p.sock.emit('toast',{text:'Venda materiais no Mercado do Vilarejo.',kind:'warn'});p.inventory[id]--;p.gralats+=Math.max(1,item.value);youUpdate(p);savePlayer(p);p.sock.emit('toast',{text:`${item.name} vendido · +${item.value} Axé.`,kind:'success'});});
  sock.on('resource:gather',()=>{const p=players.get(sock.id),now=Date.now();if(!p||p.jailed||now-(p.lastGatherAt||0)<1200)return;const map=buildMap(p.map),tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE);let found=null;for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){if(x<0||y<0||x>=map.w||y>=map.h)continue;const object=map.objects[y*map.w+x],dist=Math.hypot((x+.5)*TILE-p.x,(y+.5)*TILE-p.y);if(dist<=43&&[O.ROCK,O.FLOWER,O.ROOTS,O.CACTUS,O.CRYSTAL].includes(object)&&(!found||dist<found.dist))found={object,dist};}if(!found)return p.sock.emit('toast',{text:'Chegue perto de uma rocha, flor, raiz ou cristal para coletar.',kind:'warn'});p.lastGatherAt=now;const itemId=found.object===O.ROCK||found.object===O.CRYSTAL?'cristal':found.object===O.FLOWER||found.object===O.ROOTS?'erva':'semente';p.inventory[itemId]=Math.min(9999,(p.inventory[itemId]||0)+1);p.xp+=2;if(p.questId&&QUESTS[p.questId]?.target==='gather'){p.questProgress=Math.min(QUESTS[p.questId].count,p.questProgress+1);p.sock.emit('quest:update',{questId:p.questId,questProgress:p.questProgress});}floatNumber(p,'+ '+ITEMS[itemId].name,'heal');p.sock.emit('toast',{text:`Recurso recolhido · ${ITEMS[itemId].name} · +2 XP`,kind:'success'});youUpdate(p);savePlayer(p);});

  // ───────────── Painel RC (somente staff) ─────────────
  const staff = fn => (...a) => { const p = players.get(sock.id); if (!p || p.role !== 'staff') return sock.emit('rc:denied'); fn(p, ...a); };
  sock.on('rc:open', staff(p => { log('rc', `${p.name} abriu o painel RC`); sock.emit('rc:granted'); }));
  sock.on('rc:sub', staff(p => { rcSubs.add(sock.id); sock.emit('rc:logs', logs); sock.emit('rc:players', rcList()); }));
  sock.on('rc:unsub', () => rcSubs.delete(sock.id));
  sock.on('rc:world:move',staff((admin,{mapId,kind,id,from,to}={})=>{
    if(mapId!==admin.map||!from||!to)return;const map=buildMap(mapId),fx=Math.trunc(+from.tx),fy=Math.trunc(+from.ty),tx=Math.trunc(+to.tx),ty=Math.trunc(+to.ty);
    if([fx,fy,tx,ty].some(n=>!Number.isInteger(n))||fx<0||fy<0||tx<0||ty<0||fx>=map.w||fy>=map.h||tx>=map.w||ty>=map.h)return;
    if(kind==='player'){const target=players.get(id),x=tx*TILE+8,y=ty*TILE+8;if(!target||target.map!==mapId||collides(map,x,y))return admin.sock.emit('toast',{text:'Escolha um tile livre para o jogador.',kind:'warn'});teleport(target,x,y);log('rc',`${admin.name} reposicionou ${target.name} para ${tx},${ty}`);return;}
    if(kind==='mob'){const mob=(mobsByMap.get(mapId)||[]).find(m=>m.id===id&&m.alive);if(!mob)return;const x=tx*TILE+8,y=ty*TILE+8;if(collides(map,x,y))return admin.sock.emit('toast',{text:'Escolha um tile livre para a criatura.',kind:'warn'});mob.x=x;mob.y=y;mob.homeX=x;mob.homeY=y;toMap(mapId,'monsters:snap',(mobsByMap.get(mapId)||[]).map(m=>({...mobPublic(m),alive:m.alive})));log('rc',`${admin.name} moveu ${mobPublic(mob).name} para ${tx},${ty}`);return;}
    if(kind==='object'){const i=fy*map.w+fx,j=ty*map.w+tx,object=map.objects[i];if(!object||map.objects[j]||map.collide[j])return admin.sock.emit('toast',{text:'Esse elemento não pode ser movido para a posição escolhida.',kind:'warn'});const warp=map.warps.find(w=>w.x===fx&&w.y===fy);persistWorldEdit(mapId,{moveObject:{from:{tx:fx,ty:fy},to:{tx,ty},object,warp}});log('rc',`${admin.name} moveu objeto para ${tx},${ty}`);return;}
    if(kind==='building'){const b=map.buildings.find(b=>b.tx===fx&&b.ty===fy);if(!b)return;const moved={...b,tx,ty,doorX:tx+Math.floor(b.w/2),doorY:ty+b.h-1};if(tx<1||ty<1||tx+b.w>=map.w-1||ty+b.h>=map.h-1)return;for(let y=ty;y<ty+b.h;y++)for(let x=tx;x<tx+b.w;x++){if(x>=fx&&x<fx+b.w&&y>=fy&&y<fy+b.h)continue;if(map.collide[y*map.w+x])return admin.sock.emit('toast',{text:'Arraste a construção para uma área livre.',kind:'warn'});}const existingWarp=map.warps.find(w=>w.x===b.doorX&&w.y===b.doorY),warp=existingWarp?{...existingWarp,x:moved.doorX,y:moved.doorY}:null;persistWorldEdit(mapId,{moveBuilding:{from:{tx:fx,ty:fy},to:{tx,ty},building:moved,warp}});log('rc',`${admin.name} moveu construção para ${tx},${ty}`);}
  }));
  sock.on('rc:world:delete',staff((admin,{mapId,kind,id,x,y}={})=>{
    if(mapId!==admin.map)return;const map=buildMap(mapId);x=Math.trunc(+x);y=Math.trunc(+y);
    if(kind==='mob'){const list=mobsByMap.get(mapId)||[],index=list.findIndex(m=>m.id===id&&m.alive);if(index<0)return admin.sock.emit('toast',{text:'Essa criatura não está mais neste mapa.',kind:'warn'});const [mob]=list.splice(index,1);toMap(mapId,'monsters:snap',list.map(m=>({...mobPublic(m),alive:m.alive})));log('rc',`${admin.name} removeu criatura ${mob.id}`);return admin.sock.emit('toast',{text:'Criatura removida.',kind:'success'});}
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=map.w||y>=map.h)return;
    if(kind==='building'){if(!map.buildings.some(b=>b.tx===x&&b.ty===y))return;persistWorldEdit(mapId,{removeBuilding:{tx:x,ty:y}});log('rc',`${admin.name} removeu construção em ${x},${y}`);return admin.sock.emit('toast',{text:'Construção removida.',kind:'success'});}
    if(kind==='object'){const i=y*map.w+x,obj=map.objects[i];if(obj===O.NONE)return admin.sock.emit('toast',{text:'Não há elemento nesse ponto.',kind:'warn'});if(obj===O.PORTAL&&map.warps.some(w=>w.x===x&&w.y===y))persistWorldEdit(mapId,{removePortal:{x,y}});else persistWorldEdit(mapId,{tx:x,ty:y,object:O.NONE});log('rc',`${admin.name} apagou elemento em ${x},${y}`);return admin.sock.emit('toast',{text:'Elemento apagado.',kind:'success'});}
  }));
  sock.on('rc:world:portal',staff((admin,{action='place',mapId=admin.map,x,y,to='presente',tx,ty,name='Portal de Evento'}={})=>{
    if(!MAP_IDS.includes(mapId))return admin.sock.emit('toast',{text:'Mapa de origem inválido.',kind:'warn'});
    const map=buildMap(mapId);x=Math.trunc(+x);y=Math.trunc(+y);
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=map.w||y>=map.h)return admin.sock.emit('toast',{text:'Escolha um tile válido para o portal.',kind:'warn'});
    if(action==='remove'){
      if(map.objects[y*map.w+x]!==O.PORTAL||!map.warps.some(w=>w.x===x&&w.y===y))return admin.sock.emit('toast',{text:'Não há um portal ativo nesse tile.',kind:'warn'});
      persistWorldEdit(mapId,{removePortal:{x,y}});log('rc',`${admin.name} removeu portal em ${mapId} ${x},${y}`);return admin.sock.emit('toast',{text:'Portal removido do mapa.',kind:'success'});
    }
    if(to==='presente')return admin.sock.emit('toast',{text:'A Ilha dos Eventos não aceita portais: use o teleporte da Staff no painel.',kind:'warn'});
    const destination=(BIOMES[to]||to==='house')?buildMap(to):null;tx=Math.trunc(+tx);ty=Math.trunc(+ty);
    if(!destination||!Number.isInteger(tx)||!Number.isInteger(ty)||tx<0||ty<0||tx>=destination.w||ty>=destination.h||collides(destination,tx*TILE+8,ty*TILE+8))return admin.sock.emit('toast',{text:'Escolha um destino e tile livre válidos.',kind:'warn'});
    const i=y*map.w+x;if(map.collide[i]||(map.objects[i]!==O.NONE&&map.objects[i]!==O.PORTAL))return admin.sock.emit('toast',{text:'O tile do portal precisa estar livre.',kind:'warn'});
    const label=String(name||'Portal de Evento').replace(/[<>]/g,'').trim().slice(0,40)||'Portal de Evento';
    persistWorldEdit(mapId,{portal:{x,y,to,tx,ty,label}});log('rc',`${admin.name} colocou portal “${label}” ${mapId} ${x},${y} → ${to} ${tx},${ty}`);admin.sock.emit('toast',{text:`${label} · destino: ${destination.name}`,kind:'success'});
  }));
  sock.on('rc:broadcast', staff((p, text) => {
    text = String(text ?? '').trim().slice(0, 200); if (!text) return;
    io.emit('broadcast', { text, from: p.name }); log('rc', `${p.name} BROADCAST: ${text}`);
  }));
  sock.on('rc:action', staff((admin, { type, targetId, value } = {}) => {
    const t = players.get(targetId);
    if (type === 'invisible') {
      admin.invisible = !admin.invisible;
      if (admin.invisible) toMap(admin.map, 'player:leave', { id: admin.id }, { except: admin }) // quem não é staff deixa de vê-lo
      else toMap(admin.map, 'player:join', pub(admin), { except: admin });
      // staff continua vendo (com transparência): reenvia estado
      for (const o of players.values()) if (o.role === 'staff' && o !== admin && o.map === admin.map) o.sock.emit('player:join', pub(admin));
      youUpdate(admin); return log('rc', `${admin.name} invisível=${admin.invisible}`);
    }
    if (!t) return sock.emit('toast', { text: 'Jogador não encontrado.', kind: 'warn' });
    const L = what => log('rc', `${admin.name} → ${what} → ${t.name}`);
    switch (type) {
      case 'kick': L('KICK'); t.sock.emit('kicked', { reason: String(value || 'Expulso por um administrador.') }); t.sock.disconnect(true); break;
      case 'ban': L(`BAN (${value || '-'})`); db.ban(t.name, String(value || '')); t.sock.emit('kicked', { reason: 'Você foi banido.' }); t.sock.disconnect(true); break;
      case 'jail': { L('JAIL'); t.jailed = true; const s = spawnOf('jail'); placeAt(t, 'jail', s.x, s.y); t.sock.emit('toast', { text: 'Você foi preso por um administrador.', kind: 'warn' }); youUpdate(t); break; }
      case 'unjail': { L('UNJAIL'); t.jailed = false; const s = spawnOf('overworld'); placeAt(t, 'overworld', s.x, s.y); youUpdate(t); break; }
      case 'staffIsland': {if(admin.role!=='staff')return;t.jailed=false;const s=spawnOf('staff');placeAt(t,'staff',s.x,s.y);youUpdate(t);L('ENVIAR À ILHA STAFF');break;}
      case 'eventIsland': {if(admin.role!=='staff')return;t.jailed=false;const s=spawnOf('presente');if(placeAt(t,'presente',s.x,s.y,true)){youUpdate(t);savePlayer(t);L('TELEPORTAR À ILHA DE EVENTOS');}break;}
      case 'return': {const s=spawnOf('overworld');t.jailed=false;placeAt(t,'overworld',s.x,s.y);youUpdate(t);L('RETORNAR À CIDADE CENTRAL');break;}
      case 'goto': L('WARP até'); placeAt(admin, t.map, t.x, t.y + 14); break;
      case 'summon': L('PUXAR'); placeAt(t, admin.map, admin.x, admin.y + 14); break;
      case 'gralats': t.gralats = Math.max(0, Math.round(t.gralats + num(value, -1e6, 1e6))); L(`GRALATS ${value}`); youUpdate(t); break;
      case 'axe:add': case 'axe:set': { const n=Number(value);if(!Number.isFinite(n))return; t.gralats=type==='axe:set'?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.trunc(n))):Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,t.gralats+Math.trunc(n)));L(`AXÉ ${type==='axe:set'?'set':'+'+n}`);youUpdate(t);savePlayer(t);break; }
      case 'item:grant': {const {id,amount:count}=value||{};if(!ITEMS[id])return;const n=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.trunc(+count||0)));t.inventory[id]=(t.inventory[id]||0)+n;L(`ITEM ${id} x${n}`);youUpdate(t);savePlayer(t);break;}
      case 'hat:grant': {const hat=Math.max(0,Math.min(LIMITS.hat-1,Math.trunc(+value||0)));t.ownedHats=[...new Set([...t.ownedHats,hat])];t.appearance=normalizeAppearance({...t.appearance,hat});L(`CHAPÉU ${hat}`);youUpdate(t);t.sock.emit('appearance',t.appearance);toMap(t.map,'player:update',{id:t.id,app:t.appearance},{target:t});savePlayer(t);break;}
      case 'shield:grant': {const shield=Math.max(0,Math.min(LIMITS.shield-1,Math.trunc(+value||0)));t.ownedShields=[...new Set([...t.ownedShields,shield])];t.appearance=normalizeAppearance({...t.appearance,shield});L(`ACESSÓRIO ${shield}`);youUpdate(t);t.sock.emit('appearance',t.appearance);toMap(t.map,'player:update',{id:t.id,app:t.appearance},{target:t});savePlayer(t);break;}
      case 'god': t.godMode=!t.godMode;L(`GOD MODE ${t.godMode}`);t.sock.emit('you:update',{godMode:t.godMode});break;
      case 'noclip': {t.noClip=!t.noClip;if(!t.noClip){const safe=nearestWalkable(buildMap(t.map),t.x,t.y);if(safe.x!==t.x||safe.y!==t.y)placeAt(t,t.map,safe.x,safe.y);}L(`NO CLIP ${t.noClip}`);t.sock.emit('you:update',{noClip:t.noClip});t.sock.emit('toast',{text:t.noClip?'No-Clip ativado: atravesse paredes e obstáculos.':'No-Clip desativado.',kind:'success'});break;}
      case 'spawnMob': {const kind=String(value?.type||value||''),cfg=MONSTERS[kind];if(!cfg)return;const map=buildMap(t.map),list=mobsByMap.get(t.map)||[],tx=num(value?.tx,0,map.w-1,Math.floor(t.x/TILE)),ty=num(value?.ty,0,map.h-1,Math.floor(t.y/TILE)),pos=nearestWalkable(map,tx*TILE+8,ty*TILE+8);const mob={id:`${t.map}-rc-${Date.now()}`,type:kind,map:t.map,x:pos.x,y:pos.y,homeX:pos.x,homeY:pos.y,hp:cfg.hp,maxHp:cfg.hp,alive:true,respawnAt:0,lastAttack:0};list.push(mob);mobsByMap.set(t.map,list);toMap(t.map,'monsters:snap',list.map(m=>({...mobPublic(m),alive:m.alive})));L(`SPAWN ${cfg.name}`);break;}
      case 'removeMob': {const id=String(value?.id||value||''),list=mobsByMap.get(t.map)||[],index=list.findIndex(m=>m.id===id&&m.alive);if(index<0)return sock.emit('toast',{text:'Escolha uma criatura ativa para remover.',kind:'warn'});const [removed]=list.splice(index,1);toMap(t.map,'monsters:snap',list.map(m=>({...mobPublic(m),alive:m.alive})));L(`REMOVEU ${MONSTERS[removed.type].name}`);break;}
      case 'moveMob': {const {id,tx,ty}=value||{},mob=(mobsByMap.get(t.map)||[]).find(m=>m.id===id&&m.alive);if(!mob)return sock.emit('toast',{text:'Escolha um monstro ativo do mapa do jogador selecionado.',kind:'warn'});const map=buildMap(t.map),x=num(tx,0,map.w-1,0)*TILE+8,y=num(ty,0,map.h-1,0)*TILE+8;if(collides(map,x,y))return sock.emit('toast',{text:'Essa posição está ocupada ou fora do caminho.',kind:'warn'});mob.x=x;mob.y=y;mob.homeX=x;mob.homeY=y;toMap(t.map,'monsters:snap',(mobsByMap.get(t.map)||[]).map(m=>({...mobPublic(m),alive:m.alive})));L(`MOVEU MONSTRO ${mob.id}`);break;}
      case 'world:object': {const objectId=Math.trunc(+value?.object),map=buildMap(t.map),tx=Math.trunc(+value?.tx),ty=Math.trunc(+value?.ty);if(![O.NONE,O.TREE,O.ROCK,O.FLOWER,O.TORCH,O.BUSH,O.CRYSTAL,O.CACTUS,O.ROOTS].includes(objectId)||!Number.isFinite(tx)||!Number.isFinite(ty)||tx<0||ty<0||tx>=map.w||ty>=map.h)return;persistWorldEdit(t.map,{tx,ty,object:objectId});L(`${objectId===O.NONE?'REMOVEU':'COLOCOU OBJETO'} ${tx},${ty}`);break;}
      case 'world:building': {const type=String(value?.type||''),size=BUILDINGS[type],map=buildMap(t.map),tx=Math.trunc(+value?.tx),ty=Math.trunc(+value?.ty);if(!size||!Number.isFinite(tx)||!Number.isFinite(ty)||tx<1||ty<1||tx+size.w>=map.w-1||ty+size.h>=map.h-1)return sock.emit('toast',{text:'Posição inválida para essa construção.',kind:'warn'});for(let y=ty;y<ty+size.h;y++)for(let x=tx;x<tx+size.w;x++)if(map.collide[y*map.w+x])return sock.emit('toast',{text:'A construção precisa de uma área livre.',kind:'warn'});const b={tx,ty,type,...size,doorX:tx+Math.floor(size.w/2),doorY:ty+size.h-1},warp={x:b.doorX,y:b.doorY,to:['home','townhall'].includes(type)?'house':type,tx:8,ty:9};persistWorldEdit(t.map,{building:b,warp});L(`CONSTRUIU ${type} em ${tx},${ty}`);break;}
      case 'world:removeBuilding': {const tx=Math.trunc(+value?.tx),ty=Math.trunc(+value?.ty),map=buildMap(t.map);if(!map.buildings.some(b=>b.tx===tx&&b.ty===ty))return sock.emit('toast',{text:'Não há construção nessa posição.',kind:'warn'});persistWorldEdit(t.map,{removeBuilding:{tx,ty}});L(`REMOVEU CONSTRUÇÃO ${tx},${ty}`);break;}
      case 'heal': t.hp = t.maxHp; L('CURAR'); youUpdate(t); break;
      case 'class': if(CLASSES[value]){t.classId=value;t.cooldowns={};t.sock.emit('you:update',{classId:value,cooldowns:{}});toMap(t.map,'player:update',{id:t.id,classId:value},{target:t});L(`CLASSE ${getClass(value).name}`);} break;
      case 'reset': t.hp=t.maxHp;t.cooldowns={};t.shield=0;t.sock.emit('you:update',{hp:t.hp,maxHp:t.maxHp,cooldowns:{},shield:0});L('RESETAR RECARGAS E CURAR');break;
      case 'speed': t.speedMult = num(value, 0.05, 1000, 1); L(`VELOCIDADE x${t.speedMult}`); youUpdate(t); break;
      case 'appearance': t.appearance = normalizeAppearance(value); L('APARÊNCIA'); toMap(t.map, 'player:update', { id: t.id, app: t.appearance }, { target: t }); break;
    }
  }));

  sock.on('disconnect', why => { const p = players.get(sock.id); if (p) removePlayer(p, why); rcSubs.delete(sock.id); });
});

// ───────────────────────── loops ─────────────────────────
const rcList = () => [...players.values()].map(p => ({ id: p.id, name: p.name, role: p.role, ping: p.ping, map: p.map, x: Math.round(p.x), y: Math.round(p.y),
  gralats: p.gralats, hp: p.hp, maxHp: p.maxHp, speed: p.speedMult, inv: p.invisible, jailed: p.jailed, noClip:!!p.noClip,godMode:!!p.godMode, app: p.appearance, ip: p.ip, classId:p.classId,inventory:{...p.inventory},mounts:[...p.mounts],mountId:p.mountId,xp:p.xp,cooldowns:{...p.cooldowns},equipment:{...p.equipment},ownedGear:[...p.ownedGear],mobs:(mobsByMap.get(p.map)||[]).filter(m=>m.alive).map(m=>({...mobPublic(m)})) }));

// IA dos guardiões: perseguem, atacam e reaparecem sem confiar no estado do cliente.
setInterval(()=>{
  const now=Date.now();
  for(const [mapId,mobs] of mobsByMap){
    const map=buildMap(mapId);
    for(const m of mobs){
      if(!m.alive){if(now>=m.respawnAt){m.alive=true;m.hp=m.maxHp;m.x=m.homeX;m.y=m.homeY;}continue;}
      const data=MONSTERS[m.type],near=[...players.values()].filter(p=>p.map===mapId&&!p.invisible&&p.hp>0).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];
      if(!near)continue;
      const dx=near.x-m.x,dy=near.y-m.y,d=Math.hypot(dx,dy)||1;
      if(d<data.aggro){
        if(d>data.range){const step=data.speed*(m.slowUntil>Date.now() ? 0.08 : 0.18),nx=m.x+dx/d*step,ny=m.y+dy/d*step;if(!collides(map,nx,ny)){m.x=nx;m.y=ny;}}
        else if(now-m.lastAttack>(data.boss?3600:1450)){m.lastAttack=now;if(data.boss){const radius=92,duration=720;toMap(mapId,'boss:telegraph',{id:m.id,x:m.x,y:m.y,radius,duration,color:data.color,name:data.name});setTimeout(()=>{if(!m.alive)return;for(const target of players.values())if(target.map===mapId&&!target.invisible&&target.hp>0&&Math.hypot(target.x-m.x,target.y-m.y)<=radius)damage({name:data.name,dir:target.dir},target,data.damage,'damage',0);},duration);}else damage({name:data.name,dir:near.dir},near,data.damage,'damage',0);}
      }else if(Math.hypot(m.homeX-m.x,m.homeY-m.y)>2){const hx=m.homeX-m.x,hy=m.homeY-m.y,hd=Math.hypot(hx,hy);m.x+=hx/hd*2;m.y+=hy/hd*2;}
    }
    toMap(mapId,'monsters:snap',mobs.map(m=>({...mobPublic(m),alive:m.alive})));
  }
},180);

// Snapshots a 15 Hz por mapa (interest management simples: só quem está no mesmo mapa e é visível)
setInterval(() => {
  const byMap = new Map();
  for (const p of players.values()) { if (!p.map) continue; (byMap.get(p.map) ?? byMap.set(p.map, []).get(p.map)).push(p); }
  for (const list of byMap.values()) for (const v of list) {
    const arr = []; for (const o of list) if (o !== v && canSee(v, o)) arr.push([o.id, +o.x.toFixed(1), +o.y.toFixed(1), o.dir, o.state]);
    v.sock.volatile.emit('snap', arr);
  }
}, 66);
setInterval(() => { if (rcSubs.size) { const l = rcList(); for (const id of rcSubs) io.to(id).emit('rc:players', l); } }, 1000);
setInterval(() => { for (const p of players.values()) { const t = Date.now(); p.sock.timeout(2500).emit('ping_s', err => { if (!err) p.ping = Date.now() - t; }); } }, 3000);
setInterval(() => { for (const p of players.values()) savePlayer(p); }, 30000);

server.listen(PORT, () => {
  console.log(`Graalia server em http://localhost:${PORT}  (staff padrão: admin / admin123)`);
  startDiscordBot(log);
});

