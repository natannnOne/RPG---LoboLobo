// Paper Doll: cada camada (corpo, cabeça, chapéu, escudo, espada) é uma spritesheet independente
// (4 direções × 10 frames: 0 idle | 1-4 walk | 5-7 slash | 8-9 push/pull) gerada e cacheada por combinação.
// Trocar visual em tempo real = trocar a textura de UMA camada.
import { SKINS, HAIRS, TUNICS } from '@shared/appearance.js';
import { px } from './textures.js';
import { getClass } from '@shared/umbandaClasses.js';
import { GEAR } from '@shared/gameContent.js';

export const COLS = 10, DIRS = ['down', 'left', 'right', 'up'];
const OUT = '#2a1c20', cx = 16;
const box = (c, col, x, y, w, h, o = OUT) => { px(c, o, x - 1, y - 1, w + 2, h + 2); px(c, col, x, y, w, h); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); };
export const frameName = (row, col) => 'f' + (row * COLS + col);
const info = c => c === 0 ? { k: 'idle', i: 0 } : c <= 4 ? { k: 'walk', i: c - 1 } : c <= 7 ? { k: 'slash', i: c - 5 } : { k: 'push', i: c - 8 };
const bobOf = f => (f.k === 'walk' && (f.i === 0 || f.i === 2) ? 1 : 0);

function body(c, d, f, a) {
  const tun = TUNICS[a.tunic], skin = SKINS[a.skin], pants = '#3a4a8a', bob = bobOf(f), fb = d === 'left' || d === 'right';
  const lift = s => (f.k === 'walk' && ((s === 0 && f.i === 0) || (s === 1 && f.i === 2)) ? 2 : 0);
  [[fb ? cx - 3 : cx - 4, 0], [fb ? cx : cx + 1, 1]].forEach(([lx, s]) => { const l = lift(s); box(c, pants, lx, 23 - l, 3, 6); px(c, '#4a2a18', lx, 27 - l, 3, 2); });
  const tx = fb ? cx - 4 : cx - 5, tw = fb ? 8 : 10;
  box(c, tun, tx, 13 + bob, tw, 9); px(c, '#5a3a1c', tx, 20 + bob, tw, 2); px(c, shade(tun, 1.25), tx + 1, 14 + bob, tw - 2, 1);
  const sw = f.k === 'walk' ? (f.i === 0 ? 1 : f.i === 2 ? -1 : 0) : 0;
  if (f.k === 'push') {
    if (d === 'down') [cx - 7, cx + 4].forEach(x => { box(c, tun, x, 15, 3, 8); px(c, skin, x, 23, 3, 2); });
    else if (d === 'up') [cx - 7, cx + 4].forEach(x => { box(c, tun, x, 7, 3, 8); px(c, skin, x, 5, 3, 2); });
    else { const l = d === 'left'; box(c, tun, l ? cx - 11 : cx + 3, 16, 8, 3); px(c, skin, l ? cx - 13 : cx + 11, 16, 3, 3); }
  } else if (fb) { box(c, tun, cx - 1, 14 + bob + sw, 3, 6); px(c, skin, cx - 1, 20 + bob + sw, 3, 2); }
  else { box(c, tun, cx - 8, 14 + bob + sw, 3, 6); px(c, skin, cx - 8, 20 + bob + sw, 3, 2); box(c, tun, cx + 5, 14 + bob - sw, 3, 6); px(c, skin, cx + 5, 20 + bob - sw, 3, 2); }
}
function head(c, d, f, a) {
  const skin = SKINS[a.skin], hair = HAIRS[a.hair], y = 3 + bobOf(f), eye = '#1a1a28';
  box(c, skin, cx - 5, y, 10, 10);
  if (d === 'down') { px(c, hair, cx - 5, y, 10, 3); px(c, hair, cx - 5, y + 3, 2, 3); px(c, hair, cx + 3, y + 3, 2, 3); px(c, hair, cx - 1, y + 3, 3, 1); px(c, eye, cx - 3, y + 6, 2, 2); px(c, eye, cx + 1, y + 6, 2, 2); px(c, shade(skin, .8), cx - 1, y + 8, 2, 1); }
  else if (d === 'up') px(c, hair, cx - 5, y, 10, 10);
  else if (d === 'left') { px(c, hair, cx - 5, y, 10, 3); px(c, hair, cx, y + 3, 5, 6); px(c, hair, cx - 5, y + 3, 1, 2); px(c, eye, cx - 3, y + 6, 2, 2); }
  else { px(c, hair, cx - 5, y, 10, 3); px(c, hair, cx - 5, y + 3, 5, 6); px(c, hair, cx + 4, y + 3, 1, 2); px(c, eye, cx + 1, y + 6, 2, 2); }
  px(c, shade(hair, 1.4), cx - 3, y + 1, 4, 1);
}
function hat(c, d, f, a) {
  const y = 3 + bobOf(f);
  if (a.hat === 1) { box(c, '#c83a3a', cx - 6, y - 2, 12, 5); px(c, '#e86a6a', cx - 4, y - 1, 4, 1); if (d === 'down') px(c, '#9a2a2a', cx - 6, y + 3, 12, 1); }
  if (a.hat === 2) {
    box(c, '#4a2a98', cx - 8, y, 16, 2);
    for (let i = 0; i < 6; i++) { px(c, OUT, cx - 6 + i, y - 2 - i * 2, 12 - 2 * i, 2); px(c, '#6a4ac8', cx - 5 + i, y - 2 - i * 2, 10 - 2 * i, 2); }
    px(c, '#ffe060', cx - 1, y - 6, 2, 2);
  }
  if (a.hat === 3) { box(c, '#f0c030', cx - 5, y - 2, 10, 4); box(c, '#f0c030', cx - 5, y - 4, 2, 2); box(c, '#f0c030', cx - 1, y - 5, 2, 3); box(c, '#f0c030', cx + 3, y - 4, 2, 2); px(c, '#e03050', cx - 1, y - 1, 2, 2); }
  if (a.hat === 4) { box(c,'#202c55',cx-6,y-2,12,5);px(c,'#6e88d8',cx-5,y-3,10,2);px(c,'#15203f',cx-4,y-6,8,4);px(c,'#263b70',cx-3,y-8,6,3);px(c,'#e7c76f',cx-1,y-10,2,2);if(d==='down')px(c,'#f4e8bd',cx-1,y+1,2,1); }
  if (a.hat === 5) { box(c,'#e8e4d8',cx-6,y-2,12,5);px(c,'#aeb9cc',cx-5,y-1,10,2);px(c,'#d7b65d',cx-5,y-5,2,4);px(c,'#f5df8e',cx-3,y-7,2,5);px(c,'#d7b65d',cx-1,y-6,2,4);px(c,'#fff0b5',cx+1,y-8,2,6);px(c,'#d7b65d',cx+3,y-6,2,4);px(c,'#b94b68',cx-1,y,2,2); }
  if (a.hat === 6) { box(c,'#76502c',cx-7,y-1,14,3);box(c,'#a9773f',cx-5,y-5,10,5);px(c,'#d2a75e',cx-4,y-4,8,1);px(c,'#3f7672',cx-5,y-1,10,2);if(d==='left'||d==='right')px(c,'#e6c980',cx+(d==='left'?-5:3),y-1,2,1); }
}
const HAND = { down: [cx + 6, 21], left: [cx - 5, 21], right: [cx + 5, 21], up: [cx - 6, 21] }, ANG = { down: 90, left: 180, right: 0, up: 270 };
function sword(c, d, f, a) {
  if (f.k === 'push') return;
  const [hx, hy0] = HAND[d], hy = hy0 + bobOf(f), blade = ['#b88a52','#d8e0f0','#f6cf40','#66c878','#f2e2a0','#6fd2eb','#b994ed','#fff1a5'][a.sword]||'#d8e0f0', hi = ['#d8b078','#ffffff','#fff2a0','#d6f59c','#fff9d7','#dffaff','#f0dcff','#fff9c9'][a.sword]||'#ffffff';
  const slash = f.k === 'slash', ang = slash ? ANG[d] + [-80, 0, 80][f.i] : 90 + (d === 'left' ? -10 : d === 'right' ? 10 : 0), len = slash ? 12 : 8;
  const r = ang * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), horiz = Math.abs(co) > Math.abs(si), pts = [];
  for (let t = -2; t <= len; t++) pts.push([Math.round(hx + co * t), Math.round(hy + si * t), t]);
  pts.forEach(([x, y]) => px(c, OUT, x - 1, y - 1, 3, 3));
  pts.forEach(([x, y, t]) => { const col = t < 0 ? '#6a4020' : t <= 1 ? '#f0c030' : t === len ? hi : blade; px(c, col, x, y); px(c, col, x + (horiz ? 0 : 1), y + (horiz ? 1 : 0)); });
}
function shield(c, d, f, a) {
  if (!a.shield) return;
  const col = a.shield === 1 ? '#b07a3a' : a.shield===3?'#3f9ca0':a.shield===4?'#e8e4d8':'#a8b4cc', rim = a.shield === 1 ? '#6a4420' : a.shield===3?'#245b70':a.shield===4?'#c5a954':'#5a6684', fb = d === 'left' || d === 'right';
  const [sx, sy] = { down: [cx - 10, 15], up: [cx + 5, 15], left: [cx - 2, 15], right: [cx - 2, 15] }[d], w = fb ? 4 : 5, y = sy + bobOf(f);
  box(c, col, sx, y, w, 8, rim); px(c, shade(col, 1.3), sx, y, 1, 6); px(c, '#f0c030', sx + (w >> 1), y + 3, 1, 2);
  if(a.shield===3){px(c,'#a7eff0',sx+1,y+1,w-2,1);px(c,'#d7b65d',sx+1,y+5,w-2,1);}if(a.shield===4){px(c,'#fff4c8',sx+1,y+1,w-2,1);px(c,'#b94b68',sx+(w>>1),y+2,1,3);}
}
function classRobe(c,d,f,a){
  const cls=getClass(a.classId),themes={oxala:['#eef4ff','#d4b85e','#8897b5'],ogum:['#426dcc','#d5ba76','#273d77'],oxossi:['#3d985d','#c8db8b','#25583c'],iansa:['#d45555','#f4b568','#762f48'],xango:['#a64b46','#e6b966','#452f3e'],iemanja:['#4b9fc9','#e6e3d3','#285c83'],nana:['#8067b4','#d6c2e6','#493d72'],marinheiro:['#eff4ec','#5ba4c5','#536b80'],baiano:['#dca743','#e86848','#75453a'],boiadeiro:['#9a7046','#dfc17f','#513d33'],ere:['#de8cb9','#8bd5e8','#784d8f']},[col,accent,dark]=themes[a.classId]||[cls.color,cls.palette?.[1]||'#fff0c2',shade(cls.color,.56)],bob=bobOf(f),fb=d==='left'||d==='right';
  const x=fb?cx-5:cx-6,w=fb?10:12,y=14+bob;
  box(c,dark,x-1,y+1,w+2,9);px(c,col,x,y,w,7);px(c,accent,x,y+2,w,1);
  // Faixa e emblema variam por família e deixam a troca de arquétipo legível em tamanho pequeno.
  px(c,dark,x+1,y+7,w-2,2);px(c,accent,cx-1,y+4,3,2);
  if(cls.family==='pretoVelho'||a.classId==='pretoVelho'){px(c,'#fff',cx-1,y+3,2,1);px(c,accent,cx-2,y+5,4,1);}
  else if(cls.family==='caboclo'||a.classId==='caboclo'){px(c,accent,cx-1,y+3,1,3);px(c,accent,cx-3,y+4,5,1);}
  else if(cls.family==='pombaGira'||a.classId==='pombaGira'){px(c,accent,cx,y+3,2,2);px(c,'#fff0c2',cx-2,y+4,2,1);}
  else {px(c,accent,cx-1,y+3,3,1);px(c,accent,cx,y+2,1,4);}
  if(!fb){px(c,dark,x-1,y+2,2,4);px(c,dark,x+w-1,y+2,2,4);}
  if(a.classId==='ogum'||a.classId==='xango'){px(c,accent,x+1,y+5,2,2);px(c,accent,x+w-3,y+5,2,2);px(c,'#d5dbea',cx-2,y+1,4,2);}
  if(a.classId==='oxossi'){px(c,'#b6df73',x+1,y+1,2,3);px(c,'#b6df73',x+w-3,y+1,2,3);px(c,'#f5d786',cx-1,y+6,3,1);}
  if(a.classId==='iansa'||a.classId==='baiano'){px(c,'#f3d38c',x+1,y+1,2,4);px(c,'#f3d38c',x+3,y+3,2,2);px(c,'#f3d38c',x+5,y+5,2,2);}
  if(a.classId==='iemanja'||a.classId==='marinheiro'){for(let n=0;n<3;n++)px(c,'#f5f2e5',x+2+n*3,y+5+(n%2),1,1);px(c,'#dff8ff',x+1,y+1,w-2,1);}
  if(a.classId==='nana'){px(c,'#d7c5ed',x+1,y+1,2,5);px(c,'#d7c5ed',x+w-3,y+1,2,5);px(c,'#e9d9fa',cx-1,y+6,3,1);}
  if(a.classId==='ere'){px(c,'#8bd9e9',x+1,y+1,2,2);px(c,'#f8da79',x+w-3,y+1,2,2);px(c,'#a9e88e',cx-1,y+6,3,1);}
}
function classRegalia(c,d,f,a){
  const cls=getClass(a.classId),themes={oxala:['#e9efff','#d4b85e'],ogum:['#5689e8','#e5d18f'],oxossi:['#48b873','#c8e982'],iansa:['#ed785d','#f7d08a'],xango:['#bf7852','#f4d27c'],iemanja:['#77c9ef','#f5f2e5'],nana:['#a98bd5','#e5d3f3']},[col,hi]=themes[a.classId]||[cls.color,cls.palette?.[1]||'#fff0c2'],y=3+bobOf(f);
  if(['oxala','pretoVelho','iemanja','nana','marinheiro'].includes(a.classId)){
    px(c,'#342d39',cx-6,y-2,12,4);px(c,col,cx-5,y-2,10,3);px(c,hi,cx-4,y-2,8,1);
    if(d==='down'){px(c,col,cx-6,y+1,3,2);px(c,col,cx+3,y+1,3,2);}
  }else if(['pombaGira','iansa','baiano','ere'].includes(a.classId)){
    px(c,'#342737',cx-6,y-2,12,3);px(c,col,cx-5,y-2,10,2);px(c,hi,cx-2,y-3,4,2);
    if(a.classId==='pombaGira'){px(c,'#cf345c',cx-1,y-5,2,3);px(c,'#f5b8c8',cx,y-6,2,2);}
    if(a.classId==='iansa'){px(c,hi,cx-7,y-4,2,4);px(c,hi,cx+5,y-4,2,4);}
    if(a.classId==='ere'){px(c,'#f3a6d2',cx-8,y-1,3,1);px(c,'#8ddfff',cx+5,y-1,3,1);}
  }else{
    px(c,'#292c36',cx-6,y-2,12,3);px(c,col,cx-5,y-2,10,2);px(c,hi,cx-3,y-2,6,1);
    if(a.classId==='oxossi'){px(c,'#527c43',cx-8,y-5,3,5);px(c,'#82c85b',cx-7,y-6,2,3);}
    if(a.classId==='ogum'||a.classId==='xango'){px(c,hi,cx-1,y-5,2,3);px(c,hi,cx-4,y-3,8,1);}
    if(a.classId==='boiadeiro'){px(c,'#8d6235',cx-8,y-1,16,2);px(c,hi,cx-2,y,4,1);}
  }
}
function amulet(c,d,f,a){const g=GEAR[a.gear?.amulet];if(!g)return;const color=g.id==='amuleto_luz'?'#fff0a0':'#95e49a',y=18+bobOf(f);px(c,'#292832',cx-2,y,4,4);px(c,color,cx-1,y+1,2,2);px(c,'#fff8d1',cx,y+1,1,1);}
const DRAW = { body, robe:classRobe, head, amulet, regalia:classRegalia, hat, shield, sword };
export const LAYERS = ['body', 'robe', 'head', 'amulet', 'regalia', 'hat', 'shield', 'sword'];
export function layerKey(k, a) {
  switch (k) {
    case 'body': return `pd_body_${a.skin}_${a.tunic}`; case 'head': return `pd_head_${a.skin}_${a.hair}`;
    case 'robe': return `pd_robe_${a.classId||'caboclo'}`;
    case 'regalia': return `pd_regalia_${a.classId||'caboclo'}`;
    case 'amulet': return a.gear?.amulet?`pd_amulet_${a.gear.amulet}`:null;
    case 'hat': return a.hat ? `pd_hat_${a.hat}` : null; case 'shield': return a.shield ? `pd_shield_${a.shield}` : null;
    case 'sword': return `pd_sword_${a.sword}`;
  }
}
export function ensureLayer(scene, kind, a) {
  const key = layerKey(kind, a); if (!key || scene.textures.exists(key)) return key;
  const cv = document.createElement('canvas'); cv.width = COLS * 32; cv.height = 128; const c = cv.getContext('2d');
  for (let r = 0; r < 4; r++) for (let col = 0; col < COLS; col++) { c.save(); c.translate(col * 32, r * 32); c.beginPath(); c.rect(0, 0, 32, 32); c.clip(); DRAW[kind](c, DIRS[r], info(col), a); c.restore(); }
  const tex = scene.textures.addCanvas(key, cv);
  for (let i = 0; i < COLS * 4; i++) tex.add('f' + i, 0, (i % COLS) * 32, Math.floor(i / COLS) * 32, 32, 32);
  return key;
}

