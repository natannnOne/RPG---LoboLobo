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
const soft = (c, color, x, y, w, h, r = 3, outline = OUT, line = 1) => {
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();if(outline){c.lineWidth=line;c.strokeStyle=outline;c.stroke();}
};
const oval = (c,color,x,y,w,h,outline=null,line=1) => {c.beginPath();c.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(outline){c.lineWidth=line;c.strokeStyle=outline;c.stroke();}};
const shape = (c,color,points,outline=OUT,line=1) => {c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fillStyle=color;c.fill();if(outline){c.lineWidth=line;c.strokeStyle=outline;c.stroke();}};
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); };
export const frameName = (row, col) => 'f' + (row * COLS + col);
const info = c => c === 0 ? { k: 'idle', i: 0 } : c <= 4 ? { k: 'walk', i: c - 1 } : c <= 7 ? { k: 'slash', i: c - 5 } : { k: 'push', i: c - 8 };
const bobOf = f => (f.k === 'walk' && (f.i === 0 || f.i === 2) ? 1 : 0);

function body(c, d, f, a) {
  const tun = TUNICS[a.tunic], skin = SKINS[a.skin], pants = '#3a4a8a', bob = bobOf(f), fb = d === 'left' || d === 'right';
  const lift = s => (f.k === 'walk' && ((s === 0 && f.i === 0) || (s === 1 && f.i === 2)) ? 2 : 0);
  [[fb ? cx - 3 : cx - 4, 0], [fb ? cx : cx + 1, 1]].forEach(([lx, s]) => { const l = lift(s); soft(c,shade(pants,.72),lx,22-l,4,7,2);soft(c,pants,lx,22-l,3,6,2);soft(c,'#4a2a18',lx-1,27-l,5,2,1);px(c,'#b3c6ec',lx,23-l,1,2); });
  const tx = fb ? cx - 4 : cx - 5, tw = fb ? 9 : 11, top=13+bob;
  // Túnica com bainha curva, ombros arredondados e faixa sombreada: silhueta menos rígida.
  c.beginPath();c.moveTo(tx+2,top+1);c.quadraticCurveTo(cx,top-1,tx+tw-2,top+1);c.lineTo(tx+tw,top+7);c.quadraticCurveTo(cx,top+12,tx,top+7);c.closePath();c.fillStyle=shade(tun,.68);c.strokeStyle=OUT;c.lineWidth=1.25;c.fill();c.stroke();
  c.beginPath();c.moveTo(tx+1,top+2);c.quadraticCurveTo(cx,top,tx+tw-1,top+2);c.lineTo(tx+tw-1,top+7);c.quadraticCurveTo(cx,top+10,tx+1,top+7);c.closePath();c.fillStyle=tun;c.fill();
  c.strokeStyle=shade(tun,1.3);c.lineWidth=.8;c.beginPath();c.moveTo(tx+2,top+3);c.quadraticCurveTo(cx,top+1,tx+tw-2,top+3);c.stroke();
  soft(c,'#5a3a1c',tx+1,top+7,tw-2,2,1,'#342319',.7);soft(c,'#d6b36e',cx-2,top+7,4,1,1,null);
  const sw = f.k === 'walk' ? (f.i === 0 ? 1 : f.i === 2 ? -1 : 0) : 0;
  if (f.k === 'push') {
    if (d === 'down') [-7,4].forEach(x=>{soft(c,shade(tun,.65),cx+x,14,4,9,2);soft(c,tun,cx+x,14,3,7,2);oval(c,skin,cx+x+1.5,23,4,3);});
    else if (d === 'up') [-7,4].forEach(x=>{soft(c,tun,cx+x,7,4,9,2);oval(c,skin,cx+x+1.5,6,4,3);});
    else {const l=d==='left';soft(c,tun,l?cx-11:cx+3,15,8,4,2);oval(c,skin,l?cx-12:cx+12,17,4,4);}
  } else if (fb) {soft(c,shade(tun,.68),cx-2,14+bob+sw,5,7,2);soft(c,tun,cx-1,14+bob+sw,4,6,2);oval(c,skin,cx,21+bob+sw,4,3,shade(skin,.72),.6);}
  else {for(const [x,s]of[[cx-8,0],[cx+5,1]]){const l=lift(s);soft(c,shade(tun,.62),x,14+bob+(s? -sw:sw),4,8,2);soft(c,tun,x+1,14+bob+(s? -sw:sw),3,6,2);oval(c,skin,x+2.5,21+bob+(s? -sw:sw),4,3,shade(skin,.72),.6);}}
  // Broche e pequenos bordados de fio dourado.
  oval(c,'#4c3426',cx,top+5,4,4);oval(c,'#f1ce79',cx,top+5,3,3);oval(c,'#fff2bd',cx-.4,top+4.4,1,1);px(c,'#e9cd88',tx+2,top+7,1,2);px(c,'#d9bd79',tx+tw-3,top+7,1,2);
}
function head(c, d, f, a) {
  const skin = SKINS[a.skin], hair = HAIRS[a.hair], y = 3 + bobOf(f), eye = '#1a1a28';
  oval(c,shade(skin,.62),cx,y+5,13,13);oval(c,skin,cx,y+4.4,11,11,OUT,1);oval(c,shade(skin,1.12),cx-1,y+2.5,6,3,null);
  oval(c,skin,cx-5.4,y+5,3.3,4,shade(skin,.75),.6);oval(c,skin,cx+5.4,y+5,3.3,4,shade(skin,.75),.6);
  if(d==='up'){
    c.beginPath();c.moveTo(cx-6,y+3);c.quadraticCurveTo(cx-6,y-2,cx,y-1);c.quadraticCurveTo(cx+7,y-1,cx+6,y+4);c.lineTo(cx+5,y+9);c.quadraticCurveTo(cx,y+12,cx-5,y+9);c.closePath();c.fillStyle=hair;c.strokeStyle=OUT;c.lineWidth=1;c.fill();c.stroke();
    oval(c,shade(hair,1.35),cx-2,y+2,4,2);return;
  }
  oval(c,'#e29b87',cx-3.5,y+7,2,1.2,null);oval(c,'#e29b87',cx+3.5,y+7,2,1.2,null);
  if(d==='down'){
    oval(c,'#fff4da',cx-2.7,y+5.6,3,3.4,null);oval(c,'#fff4da',cx+2.7,y+5.6,3,3.4,null);oval(c,eye,cx-2.5,y+5.8,1.8,2.8,null);oval(c,eye,cx+2.5,y+5.8,1.8,2.8,null);px(c,'#fff',cx-2.8,y+5.8,1,1);px(c,'#fff',cx+2.2,y+5.8,1,1);px(c,shade(skin,.72),cx-1,y+9,2,1);
  }else{const side=d==='left'?-1:1;oval(c,'#fff2db',cx+side*2.8,y+5.8,2.7,3.2,null);oval(c,eye,cx+side*2.8,y+6,1.6,2.6,null);px(c,'#fff',cx+side*2.4,y+5.7,1,1);}
  // Mechas em curva preservam a leitura do penteado em todas as direções.
  c.beginPath();c.moveTo(cx-6,y+4);c.quadraticCurveTo(cx-7,y-2,cx-1,y-1);c.quadraticCurveTo(cx+6,y-2,cx+6,y+3);c.lineTo(cx+5,y+1);c.quadraticCurveTo(cx+1,y+3,cx-1,y+1);c.quadraticCurveTo(cx-4,y+4,cx-6,y+4);c.closePath();c.fillStyle=hair;c.strokeStyle=OUT;c.lineWidth=1;c.fill();c.stroke();
  if(d==='down'){c.beginPath();c.moveTo(cx-5,y+2);c.quadraticCurveTo(cx-7,y+5,cx-5,y+10);c.lineTo(cx-3,y+9);c.lineTo(cx-3,y+4);c.closePath();c.fillStyle=hair;c.fill();c.beginPath();c.moveTo(cx+5,y+2);c.quadraticCurveTo(cx+7,y+5,cx+5,y+10);c.lineTo(cx+3,y+9);c.lineTo(cx+3,y+4);c.closePath();c.fillStyle=hair;c.fill();}
  c.strokeStyle=shade(hair,1.4);c.lineWidth=.8;c.beginPath();c.moveTo(cx-3,y+1);c.quadraticCurveTo(cx-1,y+.3,cx+1,y+1);c.stroke();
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
  c.beginPath();c.moveTo(x+2,y+1);c.quadraticCurveTo(cx,y-1,x+w-2,y+1);c.quadraticCurveTo(x+w+1,y+2,x+w,y+6);c.quadraticCurveTo(cx+w/2,y+11,cx,y+10);c.quadraticCurveTo(x-w/2,y+11,x,y+6);c.quadraticCurveTo(x-1,y+2,x+2,y+1);c.fillStyle=dark;c.strokeStyle=OUT;c.lineWidth=1.2;c.fill();c.stroke();
  c.beginPath();c.moveTo(x+2,y+2);c.quadraticCurveTo(cx,y,x+w-2,y+2);c.quadraticCurveTo(x+w-1,y+4,x+w-2,y+6);c.quadraticCurveTo(cx,y+9,x+2,y+6);c.quadraticCurveTo(x+1,y+4,x+2,y+2);c.fillStyle=col;c.fill();
  c.strokeStyle=shade(col,1.3);c.lineWidth=.8;c.beginPath();c.moveTo(x+2,y+3);c.quadraticCurveTo(cx,y+1,x+w-2,y+3);c.stroke();
  c.strokeStyle=accent;c.lineWidth=.9;c.beginPath();c.moveTo(x+1,y+7);c.quadraticCurveTo(cx,y+10,x+w-1,y+7);c.stroke();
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
  const brim=()=>{oval(c,'#342737',cx,y,15,4);oval(c,col,cx,y-1,13,3);c.beginPath();c.moveTo(cx-5,y-2);c.quadraticCurveTo(cx-5,y-8,cx,y-8);c.quadraticCurveTo(cx+6,y-8,cx+5,y-2);c.quadraticCurveTo(cx,y+1,cx-5,y-2);c.fillStyle=col;c.strokeStyle=OUT;c.lineWidth=1;c.fill();c.stroke();c.strokeStyle=hi;c.lineWidth=.8;c.beginPath();c.moveTo(cx-4,y-2);c.quadraticCurveTo(cx,y-5,cx+4,y-2);c.stroke();};
  if(['oxala','pretoVelho','iemanja','nana','marinheiro'].includes(a.classId)){
    oval(c,'#342d39',cx,y,13,6);oval(c,col,cx,y-1,11,5);c.strokeStyle=hi;c.lineWidth=.8;c.beginPath();c.moveTo(cx-4,y-2);c.quadraticCurveTo(cx,y+1,cx+4,y-2);c.stroke();
    if(d==='down'){oval(c,col,cx-5,y+1,4,3);oval(c,col,cx+5,y+1,4,3);}
  }else if(['pombaGira','iansa','baiano','ere'].includes(a.classId)){
    brim();
    if(a.classId==='pombaGira'){c.beginPath();c.moveTo(cx,y-5);c.quadraticCurveTo(cx-4,y-9,cx-1,y-11);c.quadraticCurveTo(cx+1,y-13,cx+2,y-10);c.quadraticCurveTo(cx+5,y-7,cx+1,y-5);c.fillStyle='#cf345c';c.strokeStyle=OUT;c.lineWidth=.8;c.fill();c.stroke();oval(c,'#f5b8c8',cx+1,y-9,2,2);}
    if(a.classId==='iansa'){oval(c,hi,cx-7,y-2,3,6);oval(c,hi,cx+7,y-2,3,6);}
    if(a.classId==='ere'){oval(c,'#f3a6d2',cx-8,y,3,2);oval(c,'#8ddfff',cx+8,y,3,2);}
  }else{
    brim();
    if(a.classId==='oxossi'){c.beginPath();c.moveTo(cx-7,y-2);c.quadraticCurveTo(cx-10,y-9,cx-6,y-10);c.quadraticCurveTo(cx-2,y-7,cx-3,y-2);c.fillStyle='#527c43';c.strokeStyle=OUT;c.lineWidth=.8;c.fill();c.stroke();c.beginPath();c.moveTo(cx-6,y-3);c.quadraticCurveTo(cx-5,y-8,cx-4,y-8);c.strokeStyle='#c8e982';c.stroke();}
    if(a.classId==='ogum'||a.classId==='xango'){c.beginPath();c.moveTo(cx-1,y-4);c.lineTo(cx,y-10);c.lineTo(cx+2,y-4);c.closePath();c.fillStyle=hi;c.strokeStyle=OUT;c.lineWidth=.7;c.fill();c.stroke();}
    if(a.classId==='boiadeiro'){c.strokeStyle='#8d6235';c.lineWidth=2;c.beginPath();c.ellipse(cx,y-1,8,2.2,0,Math.PI,Math.PI*2);c.stroke();c.strokeStyle=hi;c.lineWidth=.8;c.beginPath();c.ellipse(cx,y-1,6,1.2,0,Math.PI,Math.PI*2);c.stroke();}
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
  // Desenha em resolução dupla e reduz de forma nítida na cena: contorno de cabelo,
  // rosto e roupa fica menos serrilhado sem abandonar o pixel art.
  const frame=96,cv = document.createElement('canvas'); cv.width = COLS * frame; cv.height = 4 * frame; const c = cv.getContext('2d');
  for (let r = 0; r < 4; r++) for (let col = 0; col < COLS; col++) { c.save(); c.translate(col * frame, r * frame); c.scale(2,2); c.translate(8,10); c.beginPath(); c.rect(-8,-10,48,48); c.clip(); DRAW[kind](c, DIRS[r], info(col), a); c.restore(); }
  const tex = scene.textures.addCanvas(key, cv);
  for (let i = 0; i < COLS * 4; i++) tex.add('f' + i, 0, (i % COLS) * frame, Math.floor(i / COLS) * frame, frame, frame);
  return key;
}

