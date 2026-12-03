import Phaser from 'phaser';
import { socket } from '../net.js';
import { TILE, BASE_SPEED, G, O, buildMap, collides } from '@shared/world.js';
import { makeTextures, buildGround } from './textures.js';
import { Avatar, EMOTES } from './Avatar.js';
import { getClass } from '@shared/umbandaClasses.js';
import { GEAR, MOUNTS } from '@shared/gameContent.js';
import { makeWizardSprite } from './wizardSprite.js';
import { NPCS } from '@shared/npcs.js';

const W = 480, H = 360;
const typing = () => {const e=document.activeElement;return !!e&&(e.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.tagName)||!!e.closest?.('[data-game-text-input]'));};

export default class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    makeTextures(this);
    makeWizardSprite(this);
    this.avatars = new Map(); this.monsters=new Map(); this.me = null; this.map = null; this.world = []; this.canopies = []; this.lights = []; this.doorVisuals=new Map();this.doorPrompt=null;this.touchMode=navigator.maxTouchPoints>0||window.matchMedia('(pointer: coarse)').matches;this.speed = BASE_SPEED;
    this.lastSend = 0; this.lastSent = null; this.dustT = 0; this.classTrailT=0;
    this.touchMove={x:0,y:0};
    this.mobileMoveHandler=e=>{this.touchMove={x:Math.max(-1,Math.min(1,Number(e.detail?.x)||0)),y:Math.max(-1,Math.min(1,Number(e.detail?.y)||0))};};
    this.mobileActionHandler=e=>{
      if(!this.me)return;const action=e.detail?.action,p=this.me;
      if(['Q','E','R','F'].includes(action)){const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[p.dir]||[0,1];socket.emit('skill:cast',{key:action,aim:{x:p.x+v[0]*120,y:p.y+v[1]*120}});}
      else if(action==='attack'&&p.slashT<0){p.slash();socket.emit('attack');}
      else if(action==='interact'){
        const door=this.nearestInteractiveDoor(),nearest=Object.values(NPCS).filter(n=>n.map===this.map?.id).map(n=>({n,d:Math.hypot(p.x-(n.x*TILE+8),p.y-(n.y*TILE+8))})).sort((a,b)=>a.d-b.d)[0];
        if(door&&door.d<=34)socket.emit('door:use');else if(nearest&&nearest.d<=54)socket.emit('npc:interact',nearest.n.id);else socket.emit('resource:gather');
      }
    };
    window.addEventListener('game:mobile-move',this.mobileMoveHandler);window.addEventListener('game:mobile-action',this.mobileActionHandler);
    this.events.once('shutdown',()=>{window.removeEventListener('game:mobile-move',this.mobileMoveHandler);window.removeEventListener('game:mobile-action',this.mobileActionHandler);});

    const kb = this.input.keyboard;
    this.k = kb.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D', up2: 'UP', down2: 'DOWN', left2: 'LEFT', right2: 'RIGHT', atk: 'SPACE', atk2: 'J', push: 'C', interact:'G', q:'Q',e:'E',r:'R',f:'F' }, false);
    kb.disableGlobalCapture(); // as teclas continuam jogáveis, mas não bloqueiam inputs HTML (senha/chat).
    this.npcVisuals=[];this.editorMode=false;this.editorTool='move';this.editorDrag=null;this.editorCursor=this.add.graphics().setDepth(9900);
    this.editorModeChange=e=>{const d=e.detail;this.editorMode=typeof d==='object'?!!d.active:!!d;this.editorTool=typeof d==='object'?(d.tool||'move'):'move';if(!this.editorMode){this.editorDrag=null;this.editorCursor.clear();}};
    window.addEventListener('rc:world-edit-mode',this.editorModeChange);
    this.input.on('pointerdown',this.editorPointerDown,this);this.input.on('pointermove',this.editorPointerMove,this);this.input.on('pointerup',this.editorPointerUp,this);
    this.events.once('shutdown',()=>{window.removeEventListener('rc:world-edit-mode',this.editorModeChange);this.input.off('pointerdown',this.editorPointerDown,this);this.input.off('pointermove',this.editorPointerMove,this);this.input.off('pointerup',this.editorPointerUp,this);});

    // Partículas: folhas caindo (espaço de tela) + poeira ao correr
    this.leaves = this.add.particles(0, 0, 't_leaf', {
      x: { min: 0, max: W }, y: -8, lifespan: 9000, frequency: 700, speedX: { min: -14, max: 14 }, speedY: { min: 10, max: 24 },
      rotate: { start: 0, end: 360 }, tint: [0x6cc85c, 0xc8a838, 0xd86030], alpha: { start: 0.9, end: 0.6 },
    }).setScrollFactor(0).setDepth(8500).stop();
    this.dust = this.add.particles(0, 0, 't_dust', { emitting: false, lifespan: 420, speed: { min: 4, max: 16 }, scale: { start: 0.7, end: 0 }, alpha: { start: 0.5, end: 0 }, tint: 0xd8c8a0, gravityY: -12 }).setDepth(2500);
    // Pequenos motivos animados dão assinatura própria a cada bioma sem criar sprites por quadro.
    this.biomeMotes={
      mata:this.add.particles(0,0,'t_leaf',{x:{min:0,max:W},y:-8,frequency:820,lifespan:5200,speedX:{min:-10,max:10},speedY:{min:8,max:18},rotate:{start:-45,end:120},scale:{start:.8,end:.45},alpha:{start:.55,end:0},tint:[0x83d978,0xc3dc70]}).setScrollFactor(0).setDepth(8500).stop(),
      mangue:this.add.particles(0,0,'t_wave',{x:{min:0,max:W},y:{min:0,max:H},frequency:1250,lifespan:1500,speedY:{min:-5,max:-1},speedX:{min:-3,max:3},scale:{start:.8,end:.25},alpha:{start:.55,end:0},tint:[0x9ceaff,0x66cde4]}).setScrollFactor(0).setDepth(8500).stop(),
      sertao:this.add.particles(0,0,'t_dust',{x:{min:0,max:W},y:{min:0,max:H},frequency:1050,lifespan:2100,speedX:{min:-5,max:9},speedY:{min:-4,max:1},scale:{start:.65,end:.12},alpha:{start:.35,end:0},tint:[0xe7cb8b,0xf1dcaa]}).setScrollFactor(0).setDepth(8500).stop(),
      astral:this.add.particles(0,0,'t_star',{x:{min:0,max:W},y:{min:0,max:H},frequency:980,lifespan:2400,speedY:{min:-5,max:2},speedX:{min:-3,max:3},scale:{start:.7,end:.2},alpha:{start:.72,end:0},tint:[0xe3d5ff,0x9ee8ff]}).setScrollFactor(0).setDepth(8500).stop(),
      winter:this.add.particles(0,0,'t_spark',{x:{min:0,max:W},y:-8,frequency:170,lifespan:7200,speedX:{min:-12,max:9},speedY:{min:13,max:27},scale:{start:.8,end:.25},alpha:{start:.68,end:0},tint:[0xe9fbff,0xa8dcf2]}).setScrollFactor(0).setDepth(8500).stop(),
      embers:this.add.particles(0,0,'t_spark',{x:{min:0,max:W},y:{min:0,max:H},frequency:235,lifespan:3000,speedX:{min:-15,max:12},speedY:{min:-24,max:-4},scale:{start:.8,end:.1},alpha:{start:.82,end:0},tint:[0xffad58,0xf15d3c,0xffdb79]}).setScrollFactor(0).setDepth(8500).stop(),
    };

    // Iluminação dinâmica: retângulo escuro em tela cheia com "buracos" macios (erase) onde há luz
    this.dark = this.add.renderTexture(0, 0, W, H).setOrigin(0).setScrollFactor(0).setDepth(9000);
    this.lightImg = this.make.image({ x: 0, y: 0, key: 't_light', add: false }).setOrigin(0.5);

    // Reflexos/brilhos na água (só dentro da câmera)
    this.time.addEvent({ delay: 110, loop: true, callback: () => this.sparkle() });
    // Animação da água: alterna os dois frames do chão
    this.time.addEvent({ delay: 550, loop: true, callback: () => { if (this.ground) { this.wf = !this.wf; this.ground.setTexture(this.groundKey + (this.wf ? '_b' : '_a')); } } });

    // ── rede ──
    const on = (e, fn) => { socket.on(e, fn); this.events.once('shutdown', () => socket.off(e, fn)); };
    on('map:state', s => this.onMapState(s));
    on('player:join', p => { const a = this.avatars.get(p.id); if (a) { a.inv = p.inv; a.setAppearance(p.app); } else if (this.me && p.id !== this.me.id) this.addAvatar(p); });
    on('player:leave', ({ id }) => this.removeAvatar(id));
    on('player:update', ({ id, ...patch }) => { const a = this.avatars.get(id) ?? (this.me?.id === id ? this.me : null); if (a && patch.app) a.setAppearance(patch.app);if(a&&patch.gear)a.setGear(patch.gear); });
    on('player:update', ({id,classId}) => { const a=this.avatars.get(id) ?? (this.me?.id===id?this.me:null); if(a&&classId)a.setClass(classId); });
    on('player:update', ({id,mountId}) => { const a=this.avatars.get(id) ?? (this.me?.id===id?this.me:null); if(a&&mountId!==undefined)a.setMount(mountId); });
    on('player:tp', ({ id, x, y }) => this.avatars.get(id)?.tp(x, y));
    on('snap', arr => { const now = performance.now(); for (const [id, x, y, d, s] of arr) this.avatars.get(id)?.pushSnap(x, y, d, s, now); });
    on('chat', ({ id, text }) => (this.avatars.get(id) ?? (this.me?.id === id ? this.me : null))?.say(text));
    on('emote', ({ id, e }) => (this.avatars.get(id) ?? (this.me?.id === id ? this.me : null))?.say(EMOTES[e], 2200));
    on('attack', ({ id }) => this.avatars.get(id)?.slash());
    on('hit', ({ id, dmg }) => { const a = this.avatars.get(id) ?? (this.me?.id === id ? this.me : null); a?.floatText('-' + dmg); if (a === this.me) this.cameras.main.shake(120, 0.004); });
    on('combat:number', ({id,value,kind})=>{const a=this.avatars.get(id)??(this.me?.id===id?this.me:null);const colors={heal:'#a9f58d',shield:'#9deaff',damage:'#ff7878',critical:'#ffd45f'};a?.floatText(String(value),colors[kind]||'#fff');});
    on('skill:fx',fx=>this.renderSkill(fx));
    on('door:opening',fx=>this.openDoor(fx));
    on('boss:telegraph',fx=>this.renderBossTelegraph(fx));
    on('world:edit',edit=>this.applyWorldEdit(edit));
    on('monsters:snap',list=>this.syncMonsters(list));
    on('monster:death',({id,boss})=>{const m=this.monsters.get(id);if(m){const count=boss?54:18,puff=this.add.particles(0,0,'t_spark',{speed:{min:boss?28:18,max:boss?130:58},lifespan:boss?950:520,quantity:count,scale:{start:boss?2.5:1.5,end:0},tint:boss?0xffd785:0xffd785,blendMode:Phaser.BlendModes.ADD});puff.explode(count,m.x,m.y);this.time.delayedCall(boss?980:550,()=>puff.destroy());if(boss)this.cameras.main.shake(420,.008);m.container.destroy();this.monsters.delete(id);}});
    on('you:correct', ({ x, y }) => this.me?.tp(x, y));
    on('you:update', u => { if (u.speed) this.speedMult = u.speed;if(u.classId)this.me?.setClass(u.classId);if(u.gear)this.me?.setGear(u.gear); if(u.noClip!==undefined)this.noClip=!!u.noClip;if(u.speedBuffUntil)this.speedBuffUntil=u.speedBuffUntil;if(u.slowUntil!==undefined)this.slowUntil=u.slowUntil;if(u.mountId!==undefined)this.me?.setMount(u.mountId); });
    on('emote:local', e => this.me?.say(EMOTES[e], 2200));
  }

  // ───────────────────────── mapa ─────────────────────────
  onMapState({ mapId, you, players, monsters=[], worldEdits=[] }) {
    this.clearWorld();
    this.map = buildMap(mapId); worldEdits.forEach(edit=>this.mutateWorldMap(edit)); this.buildWorld(this.map);this.buildNPCs(mapId);
    this.me = new Avatar(this, you, true); this.speedMult=you.speed||1; this.noClip=!!you.noClip; this.speedBuffUntil=you.speedBuffUntil||0;this.slowUntil=you.slowUntil||0; this.speed=BASE_SPEED*this.speedMult;
    players.forEach(p => this.addAvatar(p));
    this.syncMonsters(monsters);
    const cam = this.cameras.main, mw = this.map.w * TILE, mh = this.map.h * TILE, bw = Math.max(mw, W), bh = Math.max(mh, H);
    cam.setBounds((mw - bw) / 2, (mh - bh) / 2, bw, bh).startFollow(this.me.container, true, 0.12, 0.12);
    cam.centerOn(you.x, you.y); cam.fadeIn(250);
    this.leaves.stop();Object.values(this.biomeMotes).forEach(emitter=>emitter.stop());
    if(this.map.id==='overworld'||['bosque_cinzento','campos_dourados'].includes(this.map.id))this.leaves.start();else if(['tundra_azul'].includes(this.map.id))this.biomeMotes.winter.start();else if(['vulcao_ambar'].includes(this.map.id))this.biomeMotes.embers.start();else if(['bosque_cinzento','brejo_sussurros','dunas_cobre','campos_dourados','serras_altas','tundra_azul','vulcao_ambar','costa_conchas','minas_eco','jardim_lume','ilhas_nuvem'].includes(this.map.id)){if(['bosque_cinzento','jardim_lume'].includes(this.map.id))this.biomeMotes.mata.start();else if(['brejo_sussurros','costa_conchas'].includes(this.map.id))this.biomeMotes.mangue.start();else if(['dunas_cobre','campos_dourados','vulcao_ambar'].includes(this.map.id))this.biomeMotes.sertao.start();else this.biomeMotes.astral.start();}else this.biomeMotes[this.map.id]?.start();
  }
  clearWorld() {
    this.autoWalkDoor=null;
    this.npcVisuals.forEach(o=>{this.tweens.killTweensOf(o);o.destroy();});this.npcVisuals=[];
    this.world.forEach(o => {this.tweens.killTweensOf(o);o.destroy();}); this.world = []; this.canopies = []; this.lights = [];this.doorVisuals.clear();this.doorPrompt=null;
    this.monsters.forEach(m=>m.container.destroy());this.monsters.clear();
    this.avatars.forEach(a => a.destroy()); this.avatars.clear(); this.me?.destroy(); this.me = null;
  }
  mutateWorldMap(edit){
    const map=this.map;if(!map)return;
    if(edit.portal){const {x,y,to,tx,ty,label}=edit.portal;if(x<0||y<0||x>=map.w||y>=map.h)return;map.objects[y*map.w+x]=O.PORTAL;map.collide[y*map.w+x]=0;map.warps=map.warps.filter(w=>w.x!==x||w.y!==y);map.warps.push({x,y,to,tx,ty,label});return;}
    if(edit.removePortal){const {x,y}=edit.removePortal;if(x<0||y<0||x>=map.w||y>=map.h)return;const i=y*map.w+x;if(map.objects[i]===O.PORTAL)map.objects[i]=O.NONE;map.collide[i]=[G.WATER,G.SKY].includes(map.ground[i])?1:0;map.warps=map.warps.filter(w=>w.x!==x||w.y!==y);return;}
    if(edit.moveObject){const {from,to,object,warp}=edit.moveObject,fi=from.ty*map.w+from.tx,ti=to.ty*map.w+to.tx;map.objects[fi]=O.NONE;map.collide[fi]=map.ground[fi]===G.WATER?1:0;map.objects[ti]=object;map.collide[ti]=(map.ground[ti]===G.WATER||[O.TREE,O.ROCK,O.TORCH,O.WALL,O.BUSH,O.CRYSTAL,O.CACTUS,O.ROOTS].includes(object))?1:0;if(warp){map.warps=map.warps.filter(w=>!(w.x===from.tx&&w.y===from.ty));map.warps.push({...warp,x:to.tx,y:to.ty});}return;}
    if(edit.moveBuilding){const {from,building,warp}=edit.moveBuilding,old=map.buildings.find(b=>b.tx===from.tx&&b.ty===from.ty);if(!old)return;map.buildings=map.buildings.filter(b=>b!==old);map.warps=map.warps.filter(w=>!(w.x===old.doorX&&w.y===old.doorY));for(let y=0;y<old.h;y++)for(let x=0;x<old.w;x++){const tx=old.tx+x,ty=old.ty+y;if(tx<0||ty<0||tx>=map.w||ty>=map.h)continue;const i=ty*map.w+tx;map.objects[i]=O.NONE;map.collide[i]=map.ground[i]===G.WATER?1:0;}map.buildings.push(building);for(let y=0;y<building.h;y++)for(let x=0;x<building.w;x++){const tx=building.tx+x,ty=building.ty+y;if(tx<0||ty<0||tx>=map.w||ty>=map.h)continue;map.objects[ty*map.w+tx]=O.NONE;map.collide[ty*map.w+tx]=(tx===building.doorX&&ty===building.doorY)?0:1;}if(warp)map.warps.push(warp);return;}
    if(edit.removeBuilding){const {tx,ty}=edit.removeBuilding,b=map.buildings.find(x=>x.tx===tx&&x.ty===ty);if(!b)return;map.buildings=map.buildings.filter(x=>x!==b);map.warps=map.warps.filter(w=>!(w.x===b.doorX&&w.y===b.doorY));for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const px=b.tx+x,py=b.ty+y;if(px<0||py<0||px>=map.w||py>=map.h)continue;const i=py*map.w+px;map.objects[i]=O.NONE;map.collide[i]=map.ground[i]===G.WATER?1:0;}return;}
    if(edit.building){const b=edit.building;if(!map.buildings.some(x=>x.tx===b.tx&&x.ty===b.ty&&x.type===b.type))map.buildings.push(b);for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const tx=b.tx+x,ty=b.ty+y;if(tx<0||ty<0||tx>=map.w||ty>=map.h)continue;map.objects[ty*map.w+tx]=O.NONE;map.collide[ty*map.w+tx]=(tx===b.doorX&&ty===b.doorY)?0:1;}if(edit.warp&&!map.warps.some(w=>w.x===edit.warp.x&&w.y===edit.warp.y))map.warps.push(edit.warp);return;}
    const {tx,ty,object}=edit;if(tx<0||ty<0||tx>=map.w||ty>=map.h)return;const i=ty*map.w+tx;map.objects[i]=object;map.collide[i]=([G.WATER,G.SKY].includes(map.ground[i])||[O.TREE,O.ROCK,O.TORCH,O.WALL,O.BUSH,O.CRYSTAL,O.CACTUS,O.ROOTS].includes(object))?1:0;
  }
  applyWorldEdit(edit){
    if(!this.map)return;this.mutateWorldMap(edit);this.world.forEach(o=>{this.tweens.killTweensOf(o);o.destroy();});this.world=[];this.canopies=[];this.lights=[];this.doorVisuals.clear();this.doorPrompt=null;this.buildWorld(this.map);
  }
  editorWorldPoint(pointer){return pointer.positionToCamera(this.cameras.main);}
  editorPointerDown(pointer){
    if(!this.editorMode||this.me?.role!=='staff'||!this.map)return;
    const p=this.editorWorldPoint(pointer),tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE);
    const mob=[...this.monsters.values()].filter(m=>Math.hypot(m.x-p.x,m.y-p.y)<25).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    if(this.editorTool==='delete'){
      const building=[...(this.map.buildings||[])].reverse().find(b=>tx>=b.tx&&tx<b.tx+b.w&&ty>=b.ty-2&&ty<b.ty+b.h);
      let found=null;for(let y=Math.max(0,ty-3);y<=Math.min(this.map.h-1,ty+2);y++)for(let x=Math.max(0,tx-2);x<=Math.min(this.map.w-1,tx+2);x++){const object=this.map.objects[y*this.map.w+x];if(!object)continue;const d=object===O.TREE?Math.hypot(p.x-(x*TILE+8),p.y-(y*TILE-14)):Math.hypot(p.x-(x*TILE+8),p.y-(y*TILE+8));if(d<=(object===O.TREE?42:18)&&(!found||d<found.d))found={x,y,d};}
      if(mob)socket.emit('rc:world:delete',{mapId:this.map.id,kind:'mob',id:mob.id});else if(building)socket.emit('rc:world:delete',{mapId:this.map.id,kind:'building',x:building.tx,y:building.ty});else if(found)socket.emit('rc:world:delete',{mapId:this.map.id,kind:'object',x:found.x,y:found.y});else if(tx>=0&&ty>=0&&tx<this.map.w&&ty<this.map.h)socket.emit('rc:world:delete',{mapId:this.map.id,kind:'object',x:tx,y:ty});
      return;
    }
    if(mob){this.editorDrag={kind:'mob',id:mob.id,from:{tx:Math.floor(mob.x/TILE),ty:Math.floor(mob.y/TILE)}};}
    else{
      const person=[...this.avatars.values(),this.me].filter(a=>a&&Math.hypot(a.x-p.x,a.y-p.y)<18).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
      if(person)this.editorDrag={kind:'player',id:person.id,from:{tx:Math.floor(person.x/TILE),ty:Math.floor(person.y/TILE)}};
      const building=[...(this.map.buildings||[])].reverse().find(b=>tx>=b.tx&&tx<b.tx+b.w&&ty>=b.ty-2&&ty<b.ty+b.h);
      if(!this.editorDrag&&building)this.editorDrag={kind:'building',from:{tx:building.tx,ty:building.ty},offset:{x:tx-building.tx,y:ty-building.ty},building};
      else if(!this.editorDrag){
        let found=null;
        for(let y=Math.max(0,ty-3);y<=Math.min(this.map.h-1,ty+2);y++)for(let x=Math.max(0,tx-2);x<=Math.min(this.map.w-1,tx+2);x++){
          const object=this.map.objects[y*this.map.w+x];if(!object)continue;
          const d=object===O.TREE?Math.hypot(p.x-(x*TILE+8),p.y-(y*TILE-14)):Math.hypot(p.x-(x*TILE+8),p.y-(y*TILE+8));
          const radius=object===O.TREE?42:18;if(d<=radius&&(!found||d<found.d))found={x,y,object,d};
        }
        if(found)this.editorDrag={kind:'object',from:{tx:found.x,ty:found.y},object:found.object};
      }
    }
    if(this.editorDrag){this.editorDrag.pointerId=pointer.id;this.editorPointerMove(pointer);}
  }
  editorPointerMove(pointer){
    if(!this.editorDrag)return;const p=this.editorWorldPoint(pointer),tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE),d=this.editorDrag;
    d.to=d.kind==='building'?{tx:tx-d.offset.x,ty:ty-d.offset.y}:{tx,ty};
    this.editorCursor.clear().lineStyle(2,0x8ef6db,.95).fillStyle(0x62dabc,.18);
    if(d.kind==='building'){const w=d.building.w*TILE,h=d.building.h*TILE;this.editorCursor.fillRect(d.to.tx*TILE,d.to.ty*TILE,w,h).strokeRect(d.to.tx*TILE,d.to.ty*TILE,w,h);}
    else this.editorCursor.fillRect(d.to.tx*TILE,d.to.ty*TILE,TILE,TILE).strokeRect(d.to.tx*TILE,d.to.ty*TILE,TILE,TILE);
  }
  editorPointerUp(pointer){
    const d=this.editorDrag;if(!d)return;const p=this.editorWorldPoint(pointer),tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE),to=d.kind==='building'?{tx:tx-d.offset.x,ty:ty-d.offset.y}:{tx,ty};
    if((to.tx!==d.from.tx||to.ty!==d.from.ty)&&to.tx>=0&&to.ty>=0&&to.tx<this.map.w&&to.ty<this.map.h)socket.emit('rc:world:move',{mapId:this.map.id,kind:d.kind,id:d.id,from:d.from,to});
    this.editorDrag=null;this.editorCursor.clear();
  }
  nearestInteractiveDoor(){
    if(!this.map||!this.me)return null;
    const interiors=['house','shop','smith','inn','stable','sanctuary'];return this.map.warps.filter(w=>interiors.includes(w.to)||(interiors.includes(this.map.id)&&w.to==='overworld')).map(w=>({w,d:Math.hypot(this.me.x-(w.x*TILE+TILE/2),this.me.y-(w.y*TILE+TILE/2))})).sort((a,b)=>a.d-b.d)[0]||null;
  }
  openDoor({x,y}){
    const tile=`${Math.floor(x/TILE)},${Math.floor(y/TILE)}`,door=this.doorVisuals.get(tile);if(!door)return;
    this.tweens.killTweensOf(door.leaf);this.tweens.killTweensOf(door.glow);
    door.glow.setAlpha(.9).setScale(.72);this.tweens.add({targets:door.leaf,angle:-68,duration:165,ease:'Cubic.Out',yoyo:true,hold:360,onComplete:()=>door.leaf.setAngle(0)});
    this.tweens.add({targets:door.glow,alpha:0,scale:.22,duration:680,ease:'Sine.Out',onComplete:()=>door.glow.setAlpha(.16).setScale(.3)});
    const burst=this.add.particles(0,0,'t_spark',{speed:{min:10,max:36},lifespan:340,quantity:10,scale:{start:.8,end:0},alpha:{start:.8,end:0},tint:door.tint,blendMode:Phaser.BlendModes.ADD});burst.explode(10,x,y-12);this.time.delayedCall(380,()=>burst.destroy());
  }
  buildWorld(map) {
    this.groundKey = buildGround(this, map);
    this.ground = this.add.image(0, 0, this.groundKey + '_a').setOrigin(0).setDepth(0); this.world.push(this.ground);
    const biomeTint={mata:0xd4ffd3,sertao:0xffe0b0,mangue:0xc7f2f4,astral:0xe2caff,bosque_cinzento:0xdce8c8,brejo_sussurros:0xc0deca,dunas_cobre:0xffd8ae,campos_dourados:0xf2e5ac,serras_altas:0xd0dce8,tundra_azul:0xc6edff,vulcao_ambar:0xf1c5ac,costa_conchas:0xffe4c8,minas_eco:0xcac4db,jardim_lume:0xe3d0f2,ilhas_nuvem:0xe1edff};
    if(biomeTint[map.id])this.ground.setTint(biomeTint[map.id]);
    const add = o => { this.world.push(o); return o; };
    for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
      const o = map.objects[ty * map.w + tx]; if (!o) continue;
      const X = tx * TILE, Y = ty * TILE, base = Y + TILE;
      switch (o) {
        case O.FOUNTAIN: {
          const basin=add(this.add.container(X+8,Y+8).setDepth(base+3));
          basin.add([this.add.ellipse(0,4,44,22,0x455565,1).setStrokeStyle(3,0xc8d7df,.9),this.add.ellipse(0,2,34,15,0x328fc0,.95).setStrokeStyle(2,0xa8e9ef,.9),this.add.rectangle(0,-5,8,15,0x91b7c2,1).setStrokeStyle(2,0xe4e2c9,.9),this.add.ellipse(0,-12,12,5,0xa4efff,.9)]);
          this.tweens.add({targets:basin.list[3],scaleX:1.35,alpha:.55,duration:700,yoyo:true,repeat:-1});this.tweens.add({targets:basin.list[1],scaleX:1.06,duration:1100,yoyo:true,repeat:-1});break;
        }
        case O.CHEST: {const box=add(this.add.container(X+8,Y+8).setDepth(base+2));box.add([this.add.ellipse(0,10,19,6,0x161915,.35),this.add.rectangle(0,3,16,10,0x8c5427,1).setStrokeStyle(2,0xe1b76c,1),this.add.rectangle(0,-2,18,5,0xd49a48,1).setStrokeStyle(2,0xffe2a1,1),this.add.rectangle(0,-2,3,6,0xffdf83,1)]);break;}
        case O.TREE: {
          const broadleaf = map.id !== 'overworld' && map.id !== 'presente' && ((tx * 3 + ty * 5) % 4 !== 0);
          add(this.add.image(X + 12, Y + 13, 't_shadow').setAlpha(0.34).setScale(broadleaf ? 1.35 : 1.8, 1.15).setDepth(1));
          if (broadleaf) {
            add(this.add.image(X + 8, Y + 24, 't_trunk').setOrigin(.5, 1).setDepth(base));
            const crown=['t_canopy','t_canopy2','t_canopy3'][Math.abs((tx*7+ty*11+(map.id==='mangue'?1:map.id==='sertao'?2:0))%3)];
            const canopy = add(this.add.image(X + 8, Y + 3, crown).setOrigin(.5, .78).setDepth(4000 + Y));
            this.canopies.push({ img: canopy, x0: X + 8 - 32, x1: X + 8 + 32, y0: Y - 38, y1: Y + 18 });
          } else {
            add(this.add.image(X + 8, Y + 24, 't_palm_trunk').setOrigin(.5, 1).setDepth(base));
            const canopy = add(this.add.image(X + 8, Y - 7, 't_palm_canopy').setOrigin(.5, .58).setDepth(4000 + Y));
            this.canopies.push({ img: canopy, x0: X + 8 - 47, x1: X + 8 + 47, y0: Y - 53, y1: Y + 20 });
          }
          break;
        }
        case O.ROCK: add(this.add.image(X + 9, Y + 13, 't_shadow').setAlpha(0.25).setScale(0.6, 0.7).setDepth(1)); add(this.add.image(X, Y, 't_rock').setOrigin(0).setDepth(base)); break;
        case O.BUSH: add(this.add.image(X + 9, Y + 13, 't_shadow').setAlpha(0.25).setScale(0.6, 0.7).setDepth(1)); add(this.add.image(X, Y, 't_bush').setOrigin(0).setDepth(base)); break;
        case O.CACTUS: add(this.add.image(X+8,Y+13,'t_shadow').setAlpha(.27).setScale(.8,.65).setDepth(1));add(this.add.image(X+8,Y-2,'t_cactus').setOrigin(.5,.1).setDepth(base));break;
        case O.ROOTS: add(this.add.image(X+8,Y+13,'t_shadow').setAlpha(.22).setScale(1,.55).setDepth(1));add(this.add.image(X+8,Y+3,'t_roots').setOrigin(.5,.2).setDepth(base));break;
        case O.FLOWER: add(this.add.image(X, Y, 't_fl' + ((tx + ty) % 3)).setOrigin(0).setDepth(1)); break;
        case O.WALL: add(this.add.image(X, Y, 't_wall').setOrigin(0).setDepth(base)); break;
        case O.DOOR: add(this.add.image(X, Y, 't_door').setOrigin(0).setDepth(2)); break;
        case O.PORTAL: {const warp=map.warps.find(w=>w.x===tx&&w.y===ty),portalTint=warp?.to==='presente'?0xffd278:warp?.to==='staff'?0xc7b4ff:0x68dfff;const glow=add(this.add.image(X+8,Y+14,'t_light').setTint(portalTint).setAlpha(.28).setScale(.85).setDepth(3));const gate=add(this.add.image(X+8,Y+1,'t_portal').setTint(portalTint).setOrigin(.5,0).setDepth(base+4));this.tweens.add({targets:[glow,gate],alpha:{from:.55,to:1},duration:1050,yoyo:true,repeat:-1});if(warp?.label)add(this.add.text(X+8,Y-4,warp.label,{fontFamily:'monospace',fontSize:'7px',fontStyle:'bold',color:'#fff1c5',stroke:'#17202a',strokeThickness:3,backgroundColor:'#17202aaa',padding:{x:3,y:1}}).setOrigin(.5,1).setDepth(base+6));break;}
        case O.CRYSTAL: {const glow=add(this.add.image(X+8,Y+8,'t_light').setTint(0xb47cff).setAlpha(.28).setScale(.42).setDepth(1));const crystal=add(this.add.image(X+8,Y+2,'t_crystal').setOrigin(.5,0).setDepth(base));this.tweens.add({targets:crystal,y:Y-1,duration:1300,yoyo:true,repeat:-1});this.lights.push({x:X+8,y:Y+8,r:42});break;}
        case O.TORCH: {
          add(this.add.image(X, Y, 't_torch').setOrigin(0).setDepth(base));
          const f = add(this.add.image(X + 8, Y + 3, 't_flame').setDepth(base + 1));
          this.tweens.add({ targets: f, scaleY: { from: 0.85, to: 1.2 }, scaleX: { from: 1, to: 0.85 }, duration: 140, yoyo: true, repeat: -1 });
          add(this.add.image(X + 8, Y + 3, 't_light').setBlendMode(Phaser.BlendModes.ADD).setTint(0xff9a40).setAlpha(0.22).setScale(0.8).setDepth(8000));
          this.lights.push({ x: X + 8, y: Y + 3, r: 56 });
          break;
        }
      }
    }
    let homeVariant=0;for(const b of map.buildings||[]){
      const homeType=b.type==='home'?['home','home2','home3'][homeVariant++%3]:b.type;
      const texture=`t_house_${homeType}`;
      const width=b.type==='townhall'?176:144,height=b.type==='townhall'?142:122;
      const x=(b.tx+b.w/2)*TILE,y=(b.ty+b.h)*TILE;
      add(this.add.ellipse(x,y-3,width*.46,13,0x14201b,.32).setDepth(y-1));
      const sprite=add(this.add.image(x,y,texture).setOrigin(.5,1).setDepth(y+8));
      // Prédios são cenográficos; a colisão e a porta continuam determinadas pelo mapa compartilhado.
      sprite.setScale(b.type==='townhall'?1.02:.84);
      if(['shop','inn','smith','stable','sanctuary'].includes(b.type)){
        const labels={shop:'MERCADO',inn:'ESTALAGEM',smith:'FERREIRO',stable:'ESTÁBULO',sanctuary:'SANTUÁRIO'};add(this.add.text(x,y-height*.56,labels[b.type],{fontFamily:'monospace',fontSize:'8px',fontStyle:'bold',color:'#fff1c5',stroke:'#38271f',strokeThickness:3}).setOrigin(.5).setDepth(y+9));
      }
    }
    // Soleiras legíveis e com luz acolhedora: o mesmo detalhe serve às fachadas e à saída interna.
    const interiors=['house','shop','smith','inn','stable','sanctuary'];for(const w of map.warps.filter(w=>interiors.includes(w.to)||(interiors.includes(map.id)&&w.to==='overworld'))){
      const x=w.x*TILE+8,y=w.y*TILE+8,key=`${w.x},${w.y}`,tint=interiors.includes(map.id)?0x9bd8df:0xffd47b,depth=y+20;
      const glow=add(this.add.ellipse(x,y+2,28,10,tint,.15).setStrokeStyle(1,tint,.48).setDepth(depth));
      const step=add(this.add.rectangle(x,y+9,24,5,0x47362a,.95).setStrokeStyle(1,0xd3ae70,.9).setDepth(depth+1));
      const frame=add(this.add.rectangle(x,y-4,17,25,0x29221f,.98).setStrokeStyle(2,0xd7b773,.95).setDepth(depth+2).setInteractive());
      frame.on('pointerdown',()=>{this.autoWalkDoor={x,y};if(Math.hypot(this.me?.x-x||0,this.me?.y-y||0)<=18){socket.emit('door:use');this.autoWalkDoor=null;}});
      add(this.add.rectangle(x,y-4,11,19,0x111820,.95).setDepth(depth+3));
      const leaf=add(this.add.rectangle(x-2,y-3,9,17,0x845536,1).setStrokeStyle(1,0xe2bd78,.9).setOrigin(0,0.5).setDepth(depth+4));
      add(this.add.rectangle(x-1,y-3,1,13,0xb88752,.85).setDepth(depth+5));
      add(this.add.circle(x+4,y-2,1.5,0xffe19a,1).setDepth(depth+6));
      const lantern=add(this.add.image(x-13,y-13,'t_flame').setTint(tint).setScale(.65).setDepth(depth+5));
      this.tweens.add({targets:glow,alpha:{from:.1,to:.28},scaleX:{from:.9,to:1.14},duration:900,yoyo:true,repeat:-1});
      this.tweens.add({targets:lantern,alpha:{from:.65,to:1},scaleY:{from:.58,to:.76},duration:260,yoyo:true,repeat:-1});
      const label=add(this.add.text(x,y-29,interiors.includes(map.id)?'SAIR':'ENTRAR',{fontFamily:'monospace',fontSize:'7px',fontStyle:'bold',color:'#fff4cf',stroke:'#1b201b',strokeThickness:3,backgroundColor:'#16211dcc',padding:{x:3,y:2}}).setOrigin(.5,1).setDepth(depth+8).setAlpha(.75));
      this.doorVisuals.set(key,{leaf,glow,tint,label,lantern});
    }
  }
  buildNPCs(mapId){
    const pixelColor=value=>Phaser.Display.Color.HexStringToColor(value).color;
    for(const npc of Object.values(NPCS).filter(n=>n.map===mapId)){
      const x=npc.x*TILE+8,y=npc.y*TILE+8,p=npc.look,g=this.add.graphics();
      const rect=(color,rx,ry,w,h)=>g.fillStyle(pixelColor(color),1).fillRect(rx,ry,w,h);
      // Pequeno retrato em blocos, com paleta e roupa próprias para cada guia.
      rect('#17231d',-7,-2,14,3);rect('#302820',-5,-5,4,5);rect('#302820',1,-5,4,5);rect(p.coat,-7,-20,14,14);rect(p.accent,-8,-19,3,11);rect(p.accent,5,-19,3,11);rect('#392b24',-6,-7,12,2);rect(p.accent,-1,-19,2,10);
      rect(p.skin,-5,-32,10,11);rect(p.skin,-7,-29,2,4);rect(p.skin,5,-29,2,4);rect(p.hair,-6,-33,12,4);rect(p.hair,-5,-26,2,4);rect(p.hair,3,-26,2,4);
      rect('#fff0d2',-3,-29,2,2);rect('#fff0d2',2,-29,2,2);rect('#292322',-2,-29,1,1);rect('#292322',3,-29,1,1);rect('#6f342d',-1,-25,3,1);
      rect(p.hat,-8,-35,16,3);rect(p.hat,-5,-39,10,5);rect(p.accent,-5,-36,10,1);rect('#ead9b3',-5,-21,10,1);
      if(npc.id==='bento'){g.lineStyle(2,pixelColor(npc.color),.95).beginPath().arc(7,-17,5,-1.3,1.3).strokePath();rect('#e5c573',7,-18,2,2);}
      if(npc.id==='ferreiro'){rect('#e78743',-2,-15,4,3);rect('#ffe29a',-1,-14,2,1);}
      const shadow=this.add.ellipse(0,-1,20,7,0x101611,.38);
      const label=this.add.text(x,y-43,npc.name,{fontFamily:'monospace',fontSize:'7px',fontStyle:'bold',color:'#fff3d0',stroke:'#172017',strokeThickness:3}).setOrigin(.5,1).setDepth(9500);
      const mark=this.add.text(x,y-51,npc.questId?'G  !':'G',{fontFamily:'monospace',fontSize:'9px',fontStyle:'bold',color:npc.questId?'#ffe278':'#e9f3e0',stroke:'#1a2019',strokeThickness:3}).setOrigin(.5,1).setDepth(9501);
      const glow=this.add.ellipse(0,-2,25,8,pixelColor(npc.color),.12).setStrokeStyle(1,pixelColor(npc.color),.45);
      const group=this.add.container(x,y,[glow,shadow,g]).setDepth(y+2);
      this.tweens.add({targets:glow,alpha:.34,scaleX:1.25,scaleY:1.18,duration:900,yoyo:true,repeat:-1});this.tweens.add({targets:mark,y:y-54,duration:580,yoyo:true,repeat:-1});
      group.setSize(32,58);group.setInteractive(new Phaser.Geom.Rectangle(-16,-52,32,58),Phaser.Geom.Rectangle.Contains);group.on('pointerdown',()=>socket.emit('npc:interact',npc.id));
      this.npcVisuals.push(group,label,mark);
    }
  }
  addAvatar(p) { if (!this.avatars.has(p.id)) this.avatars.set(p.id, new Avatar(this, p)); }
  removeAvatar(id) { this.avatars.get(id)?.destroy(); this.avatars.delete(id); }
  renderBossTelegraph(fx){
    const color=Number.parseInt(String(fx.color||'#ffbb55').replace('#',''),16),radius=Math.max(24,Math.min(130,fx.radius||92)),duration=Math.max(350,fx.duration||720),ring=this.add.ellipse(fx.x,fx.y,16,16,color,.2).setStrokeStyle(3,color,.95).setDepth(4800),mark=this.add.text(fx.x,fx.y-radius*.45,`⚠ ${fx.name||'CHEFE'}`,{fontFamily:'monospace',fontSize:'9px',fontStyle:'bold',color:'#fff2cd',stroke:'#281727',strokeThickness:4}).setOrigin(.5,1).setDepth(4801);
    this.tweens.add({targets:ring,scaleX:radius/8,scaleY:radius/8,alpha:{from:.7,to:.12},duration,ease:'Cubic.Out',onComplete:()=>ring.destroy()});this.tweens.add({targets:mark,y:mark.y-5,alpha:{from:1,to:.2},duration,yoyo:true,onComplete:()=>mark.destroy()});
  }
  renderSkill(fx) {
    const color=Phaser.Display.Color.HexStringToColor(fx.color||'#ffffff').color, g=this.add.graphics().setDepth(5000);
    const x=fx.x,y=fx.y-4,ex=fx.tx,ey=fx.ty,zone=['zone','circle','heal'].includes(fx.type);
    const telegraph=['zone','line','cone','circle','heal'].includes(fx.type);
    if(zone){
      g.fillStyle(color,fx.type==='heal'?.11:.16).fillCircle(x,y,fx.range);g.lineStyle(3,color,.78).strokeCircle(x,y,fx.range);g.lineStyle(1,0xffffff,.52).strokeCircle(x,y,fx.range*.84);
      for(let i=0;i<20;i++){const a=i*Math.PI/10,r=fx.range*(i%5===0?.91:.96),len=i%5===0?8:3;g.lineStyle(i%5===0?2:1,i%5===0?0xfff0ca:color,i%5===0?.9:.66).beginPath().moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r).lineTo(x+Math.cos(a)*(r+len),y+Math.sin(a)*(r+len)).strokePath();}
      if(fx.type==='heal'){
        g.lineStyle(3,0xf5fbff,.94);for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){g.beginPath().moveTo(x+Math.cos(a)*8,y+Math.sin(a)*8).lineTo(x+Math.cos(a)*25,y+Math.sin(a)*25).strokePath();}
        g.fillStyle(0xf5fbff,.9).fillCircle(x,y,5);g.fillStyle(color,.85).fillCircle(x,y,3);
      }else{
        g.lineStyle(2,0xffe9ac,.72).beginPath().arc(x,y,fx.range*.68,-.7,.95).strokePath();
        for(let i=0;i<8;i++){const a=i*Math.PI/4,r=fx.range*.7;g.fillStyle(i%2?color:0xffdc8a,.88).fillPoints([{x:x+Math.cos(a)*r,y:y+Math.sin(a)*r-3},{x:x+Math.cos(a)*r+3,y:y+Math.sin(a)*r},{x:x+Math.cos(a)*r,y:y+Math.sin(a)*r+3},{x:x+Math.cos(a)*r-3,y:y+Math.sin(a)*r}],true);}
      }
    }
    else if(fx.type==='line'){g.lineStyle(24,color,.13).beginPath().moveTo(x,y).lineTo(ex,ey).strokePath();g.lineStyle(3,color,.9).beginPath().moveTo(x,y).lineTo(ex,ey).strokePath();g.lineStyle(1,0xfff0c4,.9);for(let t=.12;t<.9;t+=.13){const px=x+(ex-x)*t,py=y+(ey-y)*t;g.strokeCircle(px,py,4+(t%0.3)*10);}g.fillStyle(color,.25).fillCircle(ex,ey,18);g.lineStyle(2,0xffe2a0,.9).strokeCircle(ex,ey,11);}
    else if(fx.type==='cone'){const a=Math.atan2(ey-y,ex-x),steps=fx.classId==='pombaGira'||fx.classId==='iansa'?9:7;g.lineStyle(2,color,.76);for(let i=-3;i<=3;i++){const t=a+i*.16;g.beginPath().moveTo(x,y).lineTo(x+Math.cos(t)*fx.range,y+Math.sin(t)*fx.range).strokePath();}g.fillStyle(color,.1).fillTriangle(x,y,x+Math.cos(a-.5)*fx.range,y+Math.sin(a-.5)*fx.range,x+Math.cos(a+.5)*fx.range,y+Math.sin(a+.5)*fx.range);for(let i=1;i<=steps;i++){const t=a-.42+i*.84/(steps+1),d=fx.range*(.38+(i%3)*.12),px=x+Math.cos(t)*d,py=y+Math.sin(t)*d;if(fx.classId==='caboclo'||fx.classId==='oxossi'){g.fillStyle(0xbef492,.9).fillPoints([{x:px-5,y:py},{x:px,y:py-2},{x:px+5,y:py},{x:px,y:py+2}],true);g.lineStyle(1,0x3e9950,.95).beginPath().moveTo(px-4,py).lineTo(px+4,py).strokePath();}else g.fillStyle(i%2?color:0xffd583,.9).fillCircle(px,py,2+i%2);}}
    else if(fx.type==='shot'){g.lineStyle(1,color,.28).beginPath().moveTo(x,y).lineTo(ex,ey).strokePath();g.fillStyle(color,.18).fillCircle(ex,ey,10);}
    else if(fx.type==='shield'){g.fillStyle(color,.15).fillCircle(x,y,22);g.lineStyle(3,color,.92).beginPath().arc(x,y,22,Math.PI*1.08,Math.PI*1.92).strokePath();g.lineStyle(2,0xf5fbff,.82).strokeCircle(x,y,15);g.fillStyle(color,.26).fillCircle(ex,ey,12);}
    else if(fx.type==='dash'||fx.type==='dashHit'){g.lineStyle(2,color,.45).beginPath().moveTo(x,y).lineTo(ex,ey).strokePath();g.fillStyle(color,.16).fillCircle(ex,ey,16);g.lineStyle(2,0xfff0d0,.82).strokeCircle(ex,ey,12);}
    else {g.lineStyle(3,color,.82).strokeCircle(x,y,14);g.fillStyle(color,.2).fillCircle(ex,ey,12);g.lineStyle(2,color,.9).strokeCircle(ex,ey,9);}
    g.setAlpha(telegraph ? .48 : 1);
    this.tweens.add({targets:g,alpha:0,scaleX:1.06,scaleY:1.06,duration:Math.min(1300,fx.duration||650),onComplete:()=>g.destroy()});
    const texture=({caboclo:'t_leaf',oxossi:'t_leaf',pombaGira:'t_fl1',exu:'t_flame',baiano:'t_flame',boiadeiro:'t_dust',iemanja:'t_wave',marinheiro:'t_wave',ere:'t_star',xango:'t_crystal',ogum:'t_spark',iansa:'t_spark',nana:'t_spark',oxala:'t_spark',pretoVelho:'t_spark'})[fx.classId]||'t_spark';
    const burst=this.add.particles(0,0,texture,{speed:{min:12,max:72},lifespan:fx.classId==='pretoVelho'?850:620,quantity:20,scale:{start:1.1,end:0},alpha:{start:.95,end:0},tint:color,gravityY:fx.classId==='caboclo'?18:0,blendMode:Phaser.BlendModes.ADD});
    burst.explode(20,zone?x:ex,zone?y:ey);this.time.delayedCall(950,()=>burst.destroy());
    if(fx.type==='shot'){const orb=this.add.circle(x,y-3,5,color,.98).setStrokeStyle(2,0xffffff,.9).setDepth(5200);this.tweens.add({targets:orb,x:ex,y:ey-3,duration:235,ease:'Cubic.Out',onComplete:()=>{const impact=this.add.particles(0,0,'t_spark',{speed:{min:18,max:52},lifespan:320,quantity:12,scale:{start:1,end:0},tint:color,blendMode:Phaser.BlendModes.ADD});impact.explode(12,ex,ey);this.time.delayedCall(350,()=>impact.destroy());orb.destroy();}});}
    if(['dash','dashHit','shield'].includes(fx.type)){for(let i=0;i<4;i++){const echo=this.add.image(x+(ex-x)*i/4,y+(ey-y)*i/4,'t_light').setTint(color).setAlpha(.32-i*.055).setScale(.18+i*.035).setDepth(4800);this.tweens.add({targets:echo,alpha:0,scale:0,duration:280+i*48,onComplete:()=>echo.destroy()});}}
    if(fx.type==='circle'){for(let i=0;i<4;i++){const arc=this.add.arc(x,y,fx.range*.68,25+i*85,140+i*85,false,color,.8).setStrokeStyle(i%2?3:2,i%2?0xffdc8a:color,.9).setDepth(5050+i);this.tweens.add({targets:arc,angle:110,alpha:0,duration:480+i*55,onComplete:()=>arc.destroy()});}}
  }
  syncMonsters(list){
    const alive=new Set();
    for(const mob of list){if(!mob.alive)continue;alive.add(mob.id);let view=this.monsters.get(mob.id);
      if(!view){const texture=mob.boss?`mob_boss_${mob.type}`:({loboSombrio:'mob_wolf',onca:'mob_jaguar',tatu:'mob_armadillo',saci:'mob_saci'}[mob.type]||'mob_wolf');const container=this.add.container(mob.x,mob.y).setDepth(mob.y+1);const color=Number.parseInt((mob.color||'#65d982').slice(1),16),shadow=this.add.ellipse(0,5,mob.boss?45:25,9,0x000000,.36);const aura=this.add.ellipse(0,-4,mob.boss?52:27,mob.boss?31:15,color,mob.boss?.2:.11).setStrokeStyle(mob.boss?2:1,color,.78);const sprite=this.add.image(0,-5,texture).setOrigin(.5,.65).setScale(mob.boss?1.55:1);const bar=this.add.graphics(),barY=mob.boss?-37:-22,barW=mob.boss?48:28;const label=this.add.text(0,mob.boss?-40:-25,`${mob.boss?'★ ':''}${mob.name}`,{fontFamily:'monospace',fontSize:mob.boss?'8px':'7px',fontStyle:mob.boss?'bold':'normal',color:mob.boss?'#fff0b7':'#f7e7cc',stroke:'#17202a',strokeThickness:3}).setOrigin(.5,1);container.add([shadow,aura,sprite,bar,label]);if(mob.boss)this.tweens.add({targets:aura,alpha:{from:.14,to:.32},scaleX:{from:.92,to:1.08},duration:720,yoyo:true,repeat:-1});view={container,x:mob.x,y:mob.y,targetX:mob.x,targetY:mob.y,bar,hp:mob.hp,maxHp:mob.maxHp,boss:mob.boss,barY,barW};this.monsters.set(mob.id,view);}
      view.targetX=mob.x;view.targetY=mob.y;view.hp=mob.hp;view.maxHp=mob.maxHp;
      view.bar.clear().fillStyle(0x17212a,.94).fillRoundedRect(-view.barW/2,view.barY,view.barW,4,1).fillStyle(mob.boss?0xffbe53:0xe16b63,1).fillRoundedRect(-view.barW/2,view.barY,view.barW*Math.max(0,mob.hp/mob.maxHp),4,1);
    }
    for(const [id,m] of this.monsters)if(!alive.has(id)){m.container.destroy();this.monsters.delete(id);}
  }

  sparkle() {
    if (!this.map || this.map.id !== 'overworld') return;
    const cam = this.cameras.main, m = this.map;
    for (let i = 0; i < 8; i++) {
      const tx = Math.floor((cam.scrollX + Math.random() * W) / TILE), ty = Math.floor((cam.scrollY + Math.random() * H) / TILE);
      if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h || m.ground[ty * m.w + tx] !== G.WATER) continue;
      const s = this.add.image(tx * TILE + Math.random() * 14, ty * TILE + Math.random() * 14, 't_spark').setDepth(1).setAlpha(0).setScale(0.8).setTint(this.map.id==='mangue'?0x9bf8e8:0xd5f3ff);
      this.tweens.add({ targets: s, alpha: { from: 0, to: 0.9 }, scale: 1.2, duration: 350, yoyo: true, onComplete: () => s.destroy() }); break;
    }
  }

  // ───────────────────────── loop ─────────────────────────
  update(time, delta) {
    if (!this.me || !this.map) { this.dark.setVisible(false); return; }
    const dt = delta / 1000, me = this.me, k = this.k, map = this.map, now = performance.now();
    const tx=Math.floor(me.x/TILE),ty=Math.floor(me.y/TILE),grass=me.classId==='caboclo'&&['overworld','mata'].includes(map.id)&&[G.GRASS,G.GRASS2].includes(map.ground[ty*map.w+tx]);
    const mountSpeed=MOUNTS[me.mountId]?.speed||1;
    this.speed=BASE_SPEED*this.speedMult*(grass?1.12:1)*(1+(GEAR[me.gear?.boots]?.speed||0))*(Date.now()<this.speedBuffUntil?1.16:1)*mountSpeed*(Date.now()<this.slowUntil?.62:1);

    // Entrada + movimento com predição local (deslizamento por eixo nas colisões)
    const free = !typing();
    let dx = free ? Phaser.Math.Clamp((k.right.isDown || k.right2.isDown ? 1 : 0) - (k.left.isDown || k.left2.isDown ? 1 : 0)+this.touchMove.x,-1,1) : 0;
    let dy = free ? Phaser.Math.Clamp((k.down.isDown || k.down2.isDown ? 1 : 0) - (k.up.isDown || k.up2.isDown ? 1 : 0)+this.touchMove.y,-1,1) : 0;
    if(dx||dy)this.autoWalkDoor=null;
    if(free&&this.autoWalkDoor&&!(dx||dy)){
      const vx=this.autoWalkDoor.x-me.x,vy=this.autoWalkDoor.y-me.y,distance=Math.hypot(vx,vy);
      if(distance<=15){socket.emit('door:use');this.autoWalkDoor=null;}else{dx=vx/distance;dy=vy/distance;}
    }
    if(free){
      const interact=Phaser.Input.Keyboard.JustDown(k.interact),nearDoor=this.nearestInteractiveDoor(),nearNpc=Object.values(NPCS).filter(n=>n.map===map.id).map(n=>({n,d:Math.hypot(me.x-(n.x*TILE+8),me.y-(n.y*TILE+8))})).sort((a,b)=>a.d-b.d)[0];
      if(interact&&nearDoor&&nearDoor.d<=50)socket.emit('door:use');else if(interact&&nearNpc&&nearNpc.d<=54)socket.emit('npc:interact',nearNpc.n.id);else if(interact)socket.emit('resource:gather');
      for(const key of ['Q','E','R','F'])if(Phaser.Input.Keyboard.JustDown(k[key.toLowerCase()])){const pointer=this.input.activePointer,world=pointer.positionToCamera(this.cameras.main);socket.emit('skill:cast',{key,aim:{x:world.x,y:world.y}});}
    }
    if (free && (Phaser.Input.Keyboard.JustDown(k.atk) || Phaser.Input.Keyboard.JustDown(k.atk2)) && me.slashT < 0) { me.slash(); socket.emit('attack'); }
    let moved = false;
    if (me.slashT < 0 && (dx || dy)) {
      if (dx && !dy) me.dir = dx > 0 ? 'right' : 'left'; else if (dy && !dx) me.dir = dy > 0 ? 'down' : 'up';
      else if (me.dir === 'left' || me.dir === 'right') me.dir = dx > 0 ? 'right' : 'left'; else me.dir = dy > 0 ? 'down' : 'up'; // diagonal: mantém eixo atual
      const n = Math.hypot(dx, dy), step = this.speed * dt / n;
      const nx = me.x + dx * step, ny = me.y + dy * step;
      if (this.noClip || !collides(map, nx, me.y)) { me.x = nx; moved = true; }
      if (this.noClip || !collides(map, me.x, ny)) { me.y = ny; moved = true; }
    }
    me.state = me.slashT >= 0 ? 'idle' : moved ? 'walk' : (free && k.push.isDown ? 'push' : 'idle');
    if (moved && (this.dustT -= delta) <= 0) { this.dustT = 150; this.dust.explode(2, me.x + Phaser.Math.Between(-3, 3), me.y - 1); }
    if(moved&&me.classId==='pombaGira'&&(this.classTrailT-=delta)<=0){this.classTrailT=115;const petal=this.add.image(me.x+Phaser.Math.Between(-5,5),me.y-3,'t_fl1').setTint(0xf05b82).setAlpha(.72).setDepth(me.y-2).setScale(.75);this.tweens.add({targets:petal,y:petal.y-7,angle:90,alpha:0,duration:420,onComplete:()=>petal.destroy()});}

    // Envia posição a ~15 Hz (e um heartbeat a cada 500 ms)
    if (time - this.lastSend > 66) {
      const m = { x: +me.x.toFixed(1), y: +me.y.toFixed(1), d: me.dir, s: me.state }, l = this.lastSent;
      if (!l || l.x !== m.x || l.y !== m.y || l.d !== m.d || l.s !== m.s || time - this.lastSend > 500) { socket.emit('move', m); this.lastSent = m; this.lastSend = time; }
    }

    me.update(delta, now); this.avatars.forEach(a => a.update(delta, now));
    for(const m of this.monsters.values()){m.x+=(m.targetX-m.x)*Math.min(1,dt*9);m.y+=(m.targetY-m.y)*Math.min(1,dt*9);m.container.setPosition(Math.round(m.x),Math.round(m.y)).setDepth(m.y+1);}
    for(const [key,d] of this.doorVisuals){const [dx,dy]=key.split(',').map(Number),distance=Math.hypot(me.x-(dx*TILE+8),me.y-(dy*TILE+8));d.label.setAlpha(distance<60?1:.52);if(distance<60)d.label.setText(this.touchMode?'TOQUE · '+(map.id==='house'?'SAIR':'ENTRAR'):'G · '+(map.id==='house'?'SAIR':'ENTRAR'));}
    this.updateCanopies(me, dt); this.updateLighting(me, time);
  }

  // Copas de árvore ficam semitransparentes quando o jogador passa por baixo
  updateCanopies(me, dt) {
    const px = me.x, py = me.y - 12;
    for (const c of this.canopies) {
      if (Math.abs(c.x0 + 19 - px) > 64 || Math.abs(c.y1 - py) > 64) continue;
      const under = px > c.x0 && px < c.x1 && py > c.y0 && py < c.y1 + 14;
      c.img.alpha += ((under ? 0.3 : 1) - c.img.alpha) * Math.min(1, dt * 8);
      c.img.rotation=Math.sin((this.time.now+c.y0*13)/1450)*.022;
    }
  }

  updateLighting(me, time) {
    const cam = this.cameras.main, indoor = this.map.light === 'indoor';
    const ph = ((Date.now() / 1000) % 240) / 240, night = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI);   // ciclo dia/noite de 4 min (igual p/ todos)
    const alpha = indoor ? 0.5 : 0.64 * Math.pow(night, 1.3), dusk = 1 - Math.abs(night * 2 - 1);
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(new Phaser.Display.Color(10, 18, 64), new Phaser.Display.Color(90, 30, 90), 100, dusk * 60);
    this.dark.setVisible(alpha > 0.02); if (alpha <= 0.02) return;
    this.dark.clear(); this.dark.fill(Phaser.Display.Color.GetColor(c.r, c.g, c.b), alpha);
    const fl = 1 + Math.sin(time / 90) * 0.04 + Math.sin(time / 37) * 0.02;
    const carve = (x, y, r) => { this.lightImg.setScale((r * 2 * fl) / 128); this.dark.erase(this.lightImg, Math.round(x - cam.scrollX), Math.round(y - cam.scrollY)); };
    carve(this.me.x, this.me.y - 10, indoor ? 52 : 64);
    this.avatars.forEach(a => carve(a.x, a.y - 10, 34));
    for (const l of this.lights) if (Math.abs(l.x - this.me.x) < W && Math.abs(l.y - this.me.y) < H) carve(l.x, l.y, l.r);
  }
}

