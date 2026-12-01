// Toda a arte é gerada por código (pixel art procedural) → o protótipo roda sem nenhum asset externo.
// Para usar arte real, troque makeTextures() por this.load.image/atlas e mantenha as mesmas chaves 't_*'.
import { G, mulberry, TILE } from '@shared/world.js';

const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x); return c; };
export const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const disc = (c, col, cx, cy, r) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.5)); px(c, col, cx - w, cy + y, w * 2 + 1, 1); } };
const scatter = (c, seed, cols, n, w = 16, h = 16) => { const r = mulberry(seed); for (let i = 0; i < n; i++) px(c, cols[(r() * cols.length) | 0], (r() * w) | 0, (r() * h) | 0); };

const grass = (seed, extra) => mk(16, 16, c => {
  px(c, '#397e48', 0, 0, 16, 16); scatter(c, seed, ['#347443','#438d4e','#4a9854','#306b41','#519956'], 40);
  const r = mulberry(seed + 5);for(let i=0;i<8;i++){const x=(r()*15)|0,y=(r()*15)|0;px(c,'rgba(26,61,42,.28)',x,y,1+(r()*2|0),1);}for (let i = 0; i < extra; i++) { const x = (r() * 14) | 0, y = (r() * 13) | 0; px(c, '#8bc76b', x, y, 1, 2); px(c, '#285d3a', x + 1, y + 1, 1, 1);if(i%4===0)px(c,'#c2d982',x+2,y,1,1); }
});
const water = f => mk(16, 16, c => {
  px(c, '#2864b6', 0, 0, 16, 16); scatter(c, 3+f, ['#2459a7', '#3475c5','#2c6cc8'], 22);
  const r = mulberry(11+f*31); for (let i = 0; i < 5; i++) { const x = (((r() * 12) | 0) + f * 3) % 13, y = (r() * 15) | 0; px(c, '#5a9ae8', x, y, 3, 1); px(c, '#9cd0ff', x + 1, y, 1, 1);px(c,'#b9e8ff',x+2,y+1,2,1); }
});
export const TILES = {
  g0: grass(1, 3), g1: grass(2, 6), w0: water(0), w1: water(1),
  sky: mk(16,16,c=>{px(c,'#354b75',0,0,16,16);px(c,'#3d5683',1,2,14,12);for(const [x,y]of[[2,3],[11,2],[7,8],[14,12]]){px(c,'#cbdcff',x,y,1,1);px(c,'#8eb7e8',x-1,y,3,1);}}),
  cloud: mk(16,16,c=>{px(c,'#92a9c9',0,0,16,16);px(c,'#aabed9',0,2,16,12);px(c,'#d5e5f5',1,7,14,8);px(c,'#ecf4ff',3,5,10,9);px(c,'#f8fbff',5,3,6,10);px(c,'#7f98bb',0,14,16,2);px(c,'#b8cee8',2,1,4,2);}),
  sand: mk(16, 16, c => { px(c, '#e6cf8e', 0, 0, 16, 16); scatter(c, 4, ['#d4b878', '#f2e0a8', '#c8aa6c'], 30); }),
  path: mk(16, 16, c => { px(c, '#b79a6b', 0, 0, 16, 16); scatter(c, 5, ['#a58a61','#c8ad7c','#9e835e','#d2ba8d'], 30);for(const [x,y,w]of[[2,3,3],[10,7,4],[5,12,3]]){px(c,'#8e7757',x,y,w,2);px(c,'#d8c397',x,y,w,1);px(c,'#74634d',x+1,y+2,Math.max(1,w-2),1);} }),
  wood: mk(16, 16, c => { px(c, '#a9703c', 0, 0, 16, 16); for (let y = 3; y < 16; y += 4) px(c, '#7e4f27', 0, y, 16, 1); px(c, '#7e4f27', 5, 0, 1, 3); px(c, '#7e4f27', 11, 4, 1, 3); px(c, '#7e4f27', 3, 8, 1, 3); px(c, '#7e4f27', 9, 12, 1, 3); scatter(c, 7, ['#bf8850'], 14); }),
  stone: mk(16, 16, c => { px(c, '#7e8696', 0, 0, 16, 16); px(c, '#5c6474', 0, 7, 16, 1); px(c, '#5c6474', 7, 0, 1, 8); px(c, '#5c6474', 3, 8, 1, 8); px(c, '#5c6474', 11, 8, 1, 8); scatter(c, 8, ['#98a0b2'], 12); }),
};
const OBJ = {
  house_home: mk(112, 96, c => {
    // Casa de vila em pixel art: alicerce, paredes de taipa, telhado em camadas e varanda.
    px(c,'#30251e',5,35,102,56);px(c,'#806044',10,33,92,51);px(c,'#bd9667',14,38,84,40);
    px(c,'#563921',7,28,98,13);px(c,'#8a4e31',11,20,90,15);px(c,'#b9653a',17,12,78,14);px(c,'#d68b4e',24,7,64,10);
    for(let y=25;y<39;y+=4)px(c,'#71402d',12,y,88,1);px(c,'#e4b970',16,38,80,2);
    [[25,45],[73,45]].forEach(([x,y])=>{px(c,'#46362d',x,y,16,19);px(c,'#8bd4d3',x+2,y+2,12,14);px(c,'#f2d9a0',x+7,y+2,2,14);});
    px(c,'#513421',45,57,23,29);px(c,'#9c6239',48,60,17,29);px(c,'#e4bd71',59,70,2,2);
    px(c,'#5d412b',30,78,52,5);px(c,'#392b23',27,83,58,4);px(c,'#dab875',33,77,46,2);
    for(const [x,y] of [[8,39],[98,39]]){px(c,'#392b23',x,y,5,13);px(c,'#d7a85f',x+1,y+2,3,8);px(c,'#ffdb79',x+1,y+4,3,4);}
  }),
  house_shop: mk(112,96,c=>{px(c,'#30251e',5,35,102,56);px(c,'#675247',10,33,92,51);px(c,'#baa78b',14,38,84,40);px(c,'#432b31',7,28,98,13);px(c,'#6c3448',12,17,88,17);px(c,'#9f4050',19,10,74,13);px(c,'#d76656',28,5,57,9);px(c,'#f2d5a0',32,38,48,3);px(c,'#392c2a',35,45,42,23);px(c,'#68b8b4',38,48,36,17);px(c,'#f0cb83',43,50,25,2);px(c,'#463125',47,69,20,23);px(c,'#946243',50,72,14,20);px(c,'#d7b875',61,80,2,2);for(let x=13;x<99;x+=14)px(c,'#e0bd86',x,34,2,5);}),
  house_inn: mk(112,96,c=>{px(c,'#30251e',5,35,102,56);px(c,'#7c6048',10,33,92,51);px(c,'#c1a477',14,38,84,40);px(c,'#3e2c25',7,28,98,13);px(c,'#385568',12,18,88,16);px(c,'#527d89',19,10,74,13);px(c,'#a6c1a0',28,5,57,9);px(c,'#edce8a',26,41,60,7);px(c,'#71483e',40,49,33,22);px(c,'#d6bd8c',43,52,27,15);px(c,'#503625',47,70,20,22);px(c,'#946243',50,73,14,19);px(c,'#e9ce91',61,80,2,2);px(c,'#b94f4c',49,39,14,5);}),
  house_smith: mk(112,96,c=>{px(c,'#25252a',5,35,102,56);px(c,'#554c49',10,33,92,51);px(c,'#918178',14,38,84,40);px(c,'#302d33',7,28,98,13);px(c,'#53414a',12,18,88,16);px(c,'#78545a',19,10,74,13);px(c,'#a16d58',28,5,57,9);px(c,'#343237',35,49,42,38);px(c,'#de7540',40,56,32,21);px(c,'#ffd274',46,61,18,12);px(c,'#392b26',47,72,20,20);px(c,'#80543c',50,74,14,18);px(c,'#ffd75b',62,81,2,2);px(c,'#d9d0b9',18,48,11,13);}),
  house_townhall: mk(176,120,c=>{px(c,'#242839',5,42,166,72);px(c,'#69694f',10,38,156,68);px(c,'#c0ad7b',17,45,142,52);px(c,'#47353e',4,34,168,17);px(c,'#56404a',10,25,156,16);px(c,'#725051',20,15,136,17);px(c,'#a16c55',30,7,116,13);px(c,'#d6a06a',52,2,72,8);px(c,'#edcf8c',20,44,136,4);for(const x of [28,52,112,136]){px(c,'#493c38',x,55,14,21);px(c,'#87c7c3',x+2,57,10,15);px(c,'#e9d49a',x+6,57,2,15);}px(c,'#45352e',72,71,32,43);px(c,'#875a3a',76,74,24,40);px(c,'#e7c675',94,92,3,3);px(c,'#58453b',32,93,112,6);px(c,'#d3bc82',38,91,100,2);for(let x=10;x<165;x+=16)px(c,'#d4b677',x,39,3,6);}),
  trunk: mk(16, 16, c => { px(c, '#2e1a0c', 4, 0, 8, 16); px(c, '#6a4020', 5, 0, 6, 15); px(c, '#8a5a30', 6, 0, 2, 14); px(c, '#4a2a14', 9, 2, 1, 12); px(c, '#6a4020', 3, 13, 10, 3); px(c, '#2e1a0c', 3, 15, 10, 1); }),
  canopy: mk(64, 52, c => {
    // Copa larga em camadas, com recortes pixelados, luz de borda e pequenas flores.
    disc(c,'#152f25',32,36,26);disc(c,'#173b28',15,35,16);disc(c,'#173b28',49,35,16);
    disc(c,'#245338',32,31,24);disc(c,'#28603a',14,31,15);disc(c,'#28603a',50,31,15);
    disc(c,'#367a41',26,25,18);disc(c,'#397e43',43,26,15);disc(c,'#3a8445',11,27,12);
    disc(c,'#4b984d',21,19,12);disc(c,'#51a34f',39,20,12);disc(c,'#45914b',53,27,8);
    px(c,'#1a432f',1,33,6,8);px(c,'#1a432f',57,33,6,8);px(c,'#215438',7,41,13,4);px(c,'#215438',44,41,13,4);
    scatter(c,29,['#8bce66','#72ba5b','#61ad54','#498b46','#327142'],82,58,39);
    for(const [x,y]of[[15,18],[24,13],[35,16],[45,21],[10,28],[30,26],[51,30],[21,33],[40,35]]){px(c,'#a1d877',x,y,3,1);px(c,'#78bd5d',x+1,y+1,2,2);px(c,'#285b37',x+3,y+2,2,1);}
    for(const [x,y,col]of[[13,27,'#f3d28b'],[46,18,'#e9a9bb'],[34,32,'#f1d178'],[55,29,'#e6a8b2']]){px(c,'#f5e4bd',x,y,2,2);px(c,col,x+1,y+1,2,2);px(c,'#f8df77',x+1,y+1,1,1);}
    px(c,'#b7e084',25,14,3,1);px(c,'#a6da76',41,17,2,1);px(c,'#c3e98c',18,24,2,1);px(c,'#2c673b',31,40,4,2);
  }),
  rock: mk(16, 16, c => { disc(c, '#3a3f4a', 8, 10, 7); disc(c, '#6a707c', 8, 10, 6); disc(c, '#8a909c', 7, 9, 4); px(c, '#b8bfcc', 5, 7, 2, 1); px(c, '#4a4f5a', 10, 13, 3, 1); }),
  bush: mk(16, 16, c => { disc(c, '#17481f', 8, 10, 7); disc(c, '#2a7a35', 8, 10, 6); disc(c, '#3fa048', 6, 8, 3); px(c, '#e04060', 10, 8, 2, 2); px(c, '#e04060', 5, 12, 2, 2); }),
  torch: mk(16, 16, c => { px(c, '#2a1808', 7, 5, 4, 11); px(c, '#5a3a1a', 8, 6, 2, 10); px(c, '#8a8a8a', 5, 4, 6, 2); px(c, '#3a2410', 6, 14, 4, 2); }),
  flame: mk(8, 10, c => { disc(c, '#ff6a10', 4, 6, 3); disc(c, '#ffc030', 4, 6, 2); px(c, '#fff0a0', 3, 5, 2, 3); px(c, '#ff6a10', 3, 1, 2, 2); }),
  wall: mk(16, 16, c => { px(c, '#9a5a48', 0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { px(c, '#5a3028', 0, y, 16, 1); const o = (y / 4) % 2 ? 4 : 0; px(c, '#5a3028', o, y, 1, 4); px(c, '#5a3028', o + 8, y, 1, 4); } px(c, '#c47a60', 1, 1, 15, 1); scatter(c, 12, ['#b06a54'], 10); }),
  door: mk(16, 16, c => { px(c, '#2a1810', 1, 0, 14, 16); px(c, '#8a5a2a', 2, 1, 12, 15); px(c, '#6a4420', 7, 1, 2, 15); px(c, '#f0c030', 11, 9, 2, 2); px(c, '#a87a3a', 3, 2, 3, 13); }),
  portal: mk(32, 30, c => { px(c,'#18243d',3,7,26,21);px(c,'#415779',5,5,22,24);px(c,'#8aa3bb',7,4,18,2);px(c,'#24334a',7,8,18,18);px(c,'#17223a',9,9,14,16);px(c,'#50b8db',10,12,12,12);px(c,'#9df5f0',13,9,6,15);px(c,'#fff3c1',15,11,2,4);px(c,'#7be5ec',11,18,10,4);px(c,'#e1d09a',4,25,5,3);px(c,'#e1d09a',23,25,5,3); }),
  crystal: mk(20, 28, c => { px(c,'#34235f',8,3,5,22);px(c,'#8058cb',6,8,9,14);px(c,'#bd9bff',8,5,3,16);px(c,'#f0e9ff',9,7,2,6);px(c,'#5b3c9c',5,15,3,8);px(c,'#4c357e',7,23,8,3);px(c,'#b89cff',12,11,2,7);px(c,'#e4d8ff',10,3,2,3); }),
  cactus: mk(24,30,c=>{px(c,'#25452c',9,5,7,22);px(c,'#43884b',11,4,4,22);px(c,'#79b963',12,6,2,15);px(c,'#326d3e',6,12,4,4);px(c,'#468c50',5,9,4,7);px(c,'#326d3e',15,15,4,4);px(c,'#468c50',16,12,4,7);px(c,'#f1d3a0',10,25,6,3);px(c,'#cf6c8a',11,2,4,3);for(const [x,y]of[[9,8],[17,10],[8,15],[18,18],[10,21]])px(c,'#d8e7c0',x,y,1,1);}),
  roots: mk(28,24,c=>{px(c,'#183b37',3,15,22,7);px(c,'#346b5a',5,12,18,7);px(c,'#578c68',7,9,14,7);px(c,'#77ae7a',10,8,8,4);px(c,'#2c5a50',3,18,5,4);px(c,'#2c5a50',19,17,6,5);px(c,'#b1db8b',11,9,3,2);px(c,'#d6bc73',9,14,2,1);px(c,'#d6bc73',17,16,2,1);}),
  leaf: mk(3, 2, c => px(c, '#fff', 0, 0, 3, 2)),
  dust: mk(5, 5, c => disc(c, '#fff', 2, 2, 2)),
  spark: mk(3, 3, c => { px(c, '#fff', 1, 0, 1, 3); px(c, '#fff', 0, 1, 3, 1); }),
  wave: mk(12, 6, c => { px(c,'#bcecff',1,4,3,1);px(c,'#75c9ed',3,2,3,2);px(c,'#bcecff',5,1,2,2);px(c,'#75c9ed',7,2,3,2);px(c,'#dffaff',9,4,2,1); }),
  star: mk(7, 7, c => { px(c,'#fff',3,0,1,7);px(c,'#fff',0,3,7,1);px(c,'#d6b5ff',2,2,3,3);px(c,'#fff',3,3,1,1); }),
  shadow: mk(32, 12, c => { for (let y = 0; y < 12; y++) { const dy = (y - 5.5) / 5.5, w = Math.sqrt(Math.max(0, 1 - dy * dy)) * 16; px(c, '#000', 16 - w, y, w * 2, 1); } }),
  light: mk(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }),
};
const creature = (kind, base, light, dark) => mk(32,24,c=>{
  // Silhueta animal de leitura limpa, com luz de contorno e marcas de pelagem em pixel art.
  px(c,'#182019',7,8,17,12);px(c,dark,9,6,13,13);px(c,base,10,7,11,11);px(c,light,12,7,5,4);
  px(c,dark,19,4,8,9);px(c,base,20,5,6,7);px(c,light,22,5,3,3);
  px(c,dark,21,2,3,4);px(c,dark,26,2,3,4);px(c,'#f4d9a6',24,8,4,2);
  px(c,'#111720',23,6,1,1);px(c,'#f8f5d9',25,6,1,1);
  px(c,dark,10,17,3,5);px(c,dark,18,16,3,6);px(c,base,10,20,3,1);px(c,base,18,21,3,1);
  px(c,dark,4,10,6,2);px(c,light,5,9,4,1);px(c,'#fff',23,6,1,1);
  if(kind==='onca'){for(const [x,y] of [[13,10],[17,12],[12,15],[18,9],[15,16]])px(c,'#3b2619',x,y,2,2);px(c,'#fff0cf',22,9,5,1);}
  if(kind==='lobo'){px(c,'#d6e1ef',11,9,5,1);px(c,'#d6e1ef',15,13,4,1);px(c,'#8b9bb1',27,7,2,2);}
  if(kind==='tatu'){px(c,'#6c5f4b',11,8,9,8);for(let x=12;x<20;x+=2)px(c,'#c0a57e',x,9,1,6);px(c,'#d8c49d',9,11,2,4);}
  if(kind==='saci'){px(c,'#713da1',10,8,12,9);px(c,'#d49cff',12,7,8,2);px(c,'#85e7ff',22,6,2,2);px(c,'#9c65ca',9,17,14,2);}
});
const bossSprite=(body,shine,shadow,mark)=>mk(48,40,c=>{
  px(c,'#111625',8,12,31,22);px(c,shadow,10,10,27,22);px(c,body,12,9,23,20);px(c,shine,15,8,15,8);px(c,body,28,7,13,13);px(c,shine,31,6,7,7);px(c,shadow,31,3,4,7);px(c,shadow,38,3,4,7);px(c,'#fff3b7',35,12,2,2);px(c,'#f2535e',39,12,2,2);px(c,'#1d1a26',34,17,9,2);
  px(c,mark,5,11,8,5);px(c,mark,4,7,3,7);px(c,mark,11,5,4,7);px(c,shine,17,13,4,4);px(c,mark,24,13,3,3);px(c,mark,29,16,4,5);
  px(c,shadow,14,27,5,10);px(c,shadow,29,27,5,10);px(c,shine,12,35,8,2);px(c,shine,28,35,8,2);px(c,mark,18,21,7,4);px(c,'#fff2d2',20,21,3,2);
});
const creatures={wolf:creature('lobo','#b3c0d3','#e6efff','#64738a'),jaguar:creature('onca','#d99b4e','#ffd77d','#86532d'),armadillo:creature('tatu','#9b927f','#d3c5a5','#574e42'),saci:creature('saci','#76509c','#e0b9ff','#422953'),capivara:mk(32,24,c=>{px(c,'#473a31',6,9,19,10);px(c,'#9a7656',8,7,16,10);px(c,'#c49b70',11,7,10,5);px(c,'#5b4638',23,7,6,7);px(c,'#6e5038',25,5,4,4);px(c,'#241e1b',27,9,2,2);px(c,'#211b1a',24,8,1,1);px(c,'#473a31',10,17,3,5);px(c,'#473a31',21,17,3,5);px(c,'#e2c194',14,10,3,2);}),
  boss_loboRei:bossSprite('#a5b8d3','#fff1b0','#536179','#dc9a59'),boss_guardiaoRaizes:bossSprite('#5d9b56','#d9f49a','#35563c','#8fe2a0'),boss_serpenteSol:bossSprite('#d47a3f','#ffe28a','#713e32','#ffb94f'),boss_leviataMare:bossSprite('#438aa6','#b5f6f4','#2b4d72','#6bdef1'),boss_sentinelaAstral:bossSprite('#8262b8','#efe0ff','#45336c','#d0a1ff')};
const flowerTex = ['#f4f4ff', '#f06080', '#f0d040'].map((col, k) => mk(16, 16, c => { const r = mulberry(40 + k); for (let i = 0; i < 4; i++) { const x = 1 + ((r() * 12) | 0), y = 3 + ((r() * 9) | 0); px(c, '#2f7f2f', x, y + 2, 1, 2); px(c, col, x - 1, y, 3, 2); px(c, '#f0a020', x, y, 1, 1); } }));

export function makeTextures(scene) {
  const add = (k, c) => { if (!scene.textures.exists(k)) scene.textures.addCanvas(k, c); };
  Object.entries(OBJ).forEach(([k, c]) => add('t_' + k, c));
  Object.entries(TILES).forEach(([k, c]) => add('t_' + k, c));
  flowerTex.forEach((c, i) => add('t_fl' + i, c));
  Object.entries(creatures).forEach(([key,canvas])=>add('mob_'+key,canvas));
}

/** Compõe o chão inteiro em 2 canvases (2 frames da água) → 1 imagem gigante, sem custo por tile em runtime. */
export function buildGround(scene, map) {
  const key = 'gnd_' + map.id;
  if (!scene.textures.exists(key + '_a')) {
    const names = { [G.GRASS]: 'g0', [G.GRASS2]: 'g1', [G.SAND]: 'sand', [G.PATH]: 'path', [G.WOOD]: 'wood', [G.STONE]: 'stone', [G.CLOUD]:'cloud', [G.SKY]:'sky' };
    ['a', 'b'].forEach((f, fi) => {
      const c = document.createElement('canvas'); c.width = map.w * TILE; c.height = map.h * TILE; const x = c.getContext('2d');
      const isW = (tx, ty) => tx >= 0 && ty >= 0 && tx < map.w && ty < map.h && map.ground[ty * map.w + tx] === G.WATER;
      for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
        const g = map.ground[ty * map.w + tx], X = tx * TILE, Y = ty * TILE;
        if (g === G.WATER) {
          x.drawImage(TILES['w' + fi], X, Y);
          x.fillStyle = '#c4e8ff';                                       // espuma na margem
          if (!isW(tx, ty - 1)) x.fillRect(X, Y, 16, 1); if (!isW(tx, ty + 1)) x.fillRect(X, Y + 15, 16, 1);
          if (!isW(tx - 1, ty)) x.fillRect(X, Y, 1, 16); if (!isW(tx + 1, ty)) x.fillRect(X + 15, Y, 1, 16);
        } else {
          x.drawImage(TILES[names[g]], X, Y);
          x.fillStyle = 'rgba(0,0,0,.18)'; if (isW(tx, ty - 1)) x.fillRect(X, Y, 16, 2);   // sombra da margem
          const detail=mulberry(tx*92821+ty*68917+g*71);
          if(g===G.GRASS||g===G.GRASS2){for(let n=0;n<7;n++){const px=X+2+Math.floor(detail()*12),py=Y+2+Math.floor(detail()*12);x.fillStyle=detail()>.56?'rgba(177,242,119,.62)':'rgba(24,74,39,.55)';x.fillRect(px,py,1,1+Math.floor(detail()*2));if(detail()>.83){x.fillStyle='rgba(248,224,154,.9)';x.fillRect(px+1,py,1,1);}if(n===5&&detail()>.72){x.fillStyle='rgba(225,123,146,.82)';x.fillRect(px,py+1,1,1);}}}
          if(g===G.SAND){for(let n=0;n<5;n++){const px=X+2+Math.floor(detail()*12),py=Y+2+Math.floor(detail()*12);x.fillStyle=detail()>.45?'rgba(255,244,196,.68)':'rgba(141,110,63,.38)';x.fillRect(px,py,1+Math.floor(detail()*2),1);}}
          if(g===G.STONE&&detail()>.32){const px=X+2+Math.floor(detail()*10),py=Y+2+Math.floor(detail()*11);x.fillStyle='rgba(208,194,240,.58)';x.fillRect(px,py,2+Math.floor(detail()*2),1);x.fillStyle='rgba(51,43,75,.42)';x.fillRect(px+1,py+1,2,1);}
          if(g===G.CLOUD&&detail()>.7){x.fillStyle='rgba(255,255,255,.75)';x.fillRect(X+2+Math.floor(detail()*11),Y+2+Math.floor(detail()*10),2,1);}
        }
      }
      scene.textures.addCanvas(key + '_' + f, c);
    });
  }
  return key;
}

