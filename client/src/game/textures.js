// Toda a arte é gerada por código (pixel art procedural) → o protótipo roda sem nenhum asset externo.
// Para usar arte real, troque makeTextures() por this.load.image/atlas e mantenha as mesmas chaves 't_*'.
import { G, mulberry, TILE } from '@shared/world.js';

const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x); return c; };
export const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const disc = (c, col, cx, cy, r) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.5)); px(c, col, cx - w, cy + y, w * 2 + 1, 1); } };
const scatter = (c, seed, cols, n, w = 16, h = 16) => { const r = mulberry(seed); for (let i = 0; i < n; i++) px(c, cols[(r() * cols.length) | 0], (r() * w) | 0, (r() * h) | 0); };

const grass = (seed, extra) => mk(16, 16, c => {
  px(c, '#347942', 0, 0, 16, 16);scatter(c,seed,['#286b39','#397e43','#438d4b','#4e9850','#2f733e','#58a052'],42);
  const r=mulberry(seed+5);
  // Tufts are curved blades and small clover spots, breaking up the checker-like floor.
  for(let i=0;i<5+extra;i++){
    const x=2+r()*12,y=2+r()*12,lean=(r()-.5)*3;
    c.lineCap='round';c.lineWidth=.8;c.strokeStyle=i%2?'#83bd59':'#a3d878';c.beginPath();c.moveTo(x,y+2);c.quadraticCurveTo(x+lean,y,x+lean*1.3,y-2-r()*2);c.stroke();
    if(i%3===0){c.fillStyle='rgba(18,66,39,.42)';c.beginPath();c.ellipse(x+2,y+2,2.2,1.1,-.3,0,Math.PI*2);c.fill();c.fillStyle='#d6cf80';c.beginPath();c.arc(x+2,y+1,1,0,Math.PI*2);c.fill();}
  }
});
const water = f => mk(16, 16, c => {
  px(c, '#2864b6', 0, 0, 16, 16); scatter(c, 3+f, ['#2459a7', '#3475c5','#2c6cc8'], 22);
  const r = mulberry(11+f*31); for (let i = 0; i < 5; i++) { const x = (((r() * 12) | 0) + f * 3) % 13, y = (r() * 15) | 0; px(c, '#5a9ae8', x, y, 3, 1); px(c, '#9cd0ff', x + 1, y, 1, 1);px(c,'#b9e8ff',x+2,y+1,2,1); }
});
export const TILES = {
  // Variações usadas por célula evitam o padrão repetido de tabuleiro em áreas grandes.
  g0: grass(1, 3), g1: grass(2, 6), g2: grass(31, 5), g3: grass(47, 8), w0: water(0), w1: water(1),
  sky: mk(16,16,c=>{px(c,'#354b75',0,0,16,16);px(c,'#3d5683',1,2,14,12);for(const [x,y]of[[2,3],[11,2],[7,8],[14,12]]){px(c,'#cbdcff',x,y,1,1);px(c,'#8eb7e8',x-1,y,3,1);}}),
  cloud: mk(16,16,c=>{px(c,'#92a9c9',0,0,16,16);px(c,'#aabed9',0,2,16,12);px(c,'#d5e5f5',1,7,14,8);px(c,'#ecf4ff',3,5,10,9);px(c,'#f8fbff',5,3,6,10);px(c,'#7f98bb',0,14,16,2);px(c,'#b8cee8',2,1,4,2);}),
  sand: mk(16, 16, c => { px(c, '#d6bd83', 0, 0, 16, 16); scatter(c, 4, ['#c9ad70', '#ead69c', '#bda16c','#f1dfaa'], 34);px(c,'#f5e6b9',2,3,5,1);px(c,'#ad9160',9,11,4,1);px(c,'#8c7956',0,15,16,1); }),
  path: stonePath(7), path2: stonePath(21), path3: stonePath(39),
  wood: mk(16, 16, c => { px(c, '#a9703c', 0, 0, 16, 16); for (let y = 3; y < 16; y += 4) px(c, '#7e4f27', 0, y, 16, 1); px(c, '#7e4f27', 5, 0, 1, 3); px(c, '#7e4f27', 11, 4, 1, 3); px(c, '#7e4f27', 3, 8, 1, 3); px(c, '#7e4f27', 9, 12, 1, 3); scatter(c, 7, ['#bf8850'], 14); }),
  stone: mk(16, 16, c => { px(c, '#59647a', 0, 0, 16, 16);px(c,'#817f8c',1,1,14,14);px(c,'#a8a0a0',2,2,12,11);for(const [x,y]of[[1,6],[8,2],[7,9],[12,6]])px(c,'#645e70',x,y,2,2);px(c,'#d2c2b1',2,2,4,1);px(c,'#c7b8a6',9,9,4,1);px(c,'#454d62',0,15,16,1); }),
};

function stonePath(seed) { return mk(16,16,c=>{
  px(c,'#587a50',0,0,16,16);px(c,'#76916a',0,1,16,14);
  const r=mulberry(seed), stones=[];
  // Lajotas de formatos e alinhamentos diferentes, com junta escura e face iluminada.
  for(let y=-1;y<16;y+=5){let x=-2+((y/5|0)%2)*2;while(x<16){const w=4+Math.floor(r()*3),h=3+Math.floor(r()*2),sx=x+Math.floor(r()*2),sy=y+Math.floor(r()*2);stones.push([sx,sy,w,h]);x+=w+1;}}
  stones.forEach(([x,y,w,h],i)=>{const col=['#bdb394','#c9bea0','#b3aa91','#d0c4a2','#c0b79d','#aa9f86','#d1c6a5'][Math.floor(r()*7)];c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,(i%2?-.08:.05),0,Math.PI*2);c.fillStyle='#706d5c';c.fill();c.beginPath();c.ellipse(x+w/2,y+h/2-.55,w/2-.45,h/2-.45,(i%2?-.08:.05),0,Math.PI*2);c.fillStyle=col;c.fill();c.beginPath();c.ellipse(x+w*.43,y+h*.29,w*.28,h*.15,0,Math.PI,Math.PI*2);c.fillStyle='rgba(244,235,202,.55)';c.fill();});
  // Musgo fino nas beiradas dá uma transição mais natural entre rua e vegetação.
  c.fillStyle='#8da46d';c.beginPath();c.ellipse(0,8,1.4,3,0,0,Math.PI*2);c.ellipse(15,5,1.6,2,0,0,Math.PI*2);c.fill();
}); }
function dirtTrack(seed,mask,biome){return mk(16,16,c=>{
  const r=mulberry(seed),palette=biome==='sertao'?['#b8975f','#c5a66f','#ad8b55','#d3b67d','#997849']:biome==='mangue'?['#8f795b','#a58c67','#806e52','#b39a72','#746447']:['#8b7049','#9c8052','#806643','#b08f5b','#735b3e'];
  const ground=biome==='sertao'?'#d6bd83':biome==='astral'?'#59647a':'#347942';c.fillStyle=ground;c.fillRect(0,0,16,16);
  const ends=[];if(mask&1)ends.push([8,0]);if(mask&2)ends.push([16,8]);if(mask&4)ends.push([8,16]);if(mask&8)ends.push([0,8]);
  c.beginPath();c.arc(8,8,5.8,0,Math.PI*2);c.fillStyle='#604b36';c.fill();c.lineCap='square';c.lineWidth=11;c.strokeStyle='#604b36';c.beginPath();for(const [x,y]of ends){c.moveTo(8,8);c.lineTo(x,y);}c.stroke();
  c.beginPath();c.arc(8,8,5.1,0,Math.PI*2);c.fillStyle=palette[1];c.fill();c.lineWidth=9;c.strokeStyle=palette[1];c.beginPath();for(const [x,y]of ends){c.moveTo(8,8);c.lineTo(x,y);}c.stroke();
  const distance=(px,py,[x,y])=>{const dx=x-8,dy=y-8,t=Math.max(0,Math.min(1,((px-8)*dx+(py-8)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-(8+dx*t),py-(8+dy*t));};
  for(let i=0;i<15;i++){const x=2+Math.floor(r()*12),y=2+Math.floor(r()*12),inside=ends.length?ends.some(e=>distance(x,y,e)<4.5):Math.hypot(x-8,y-8)<4.5;if(inside){c.fillStyle=palette[Math.floor(r()*palette.length)];c.fillRect(x,y,1+Math.floor(r()*2),1);}}
  c.fillStyle='rgba(74,56,39,.52)';for(const [x,y]of ends){if(x===16)c.fillRect(14,2,2,1);if(x===0)c.fillRect(0,13,2,1);if(y===0)c.fillRect(2,0,1,2);if(y===16)c.fillRect(13,14,1,2);}
});}
const houseTexture=(kind)=>mk(160,132,c=>{
  const palettes={home:{roof:'#32794b',light:'#76b75b',shade:'#194b37',wall:'#c9a879',dark:'#604a37',trim:'#e6ce9d',door:'#75462f'},home2:{roof:'#7b4a45',light:'#bd7455',shade:'#4c3035',wall:'#d2b890',dark:'#594235',trim:'#f0d19a',door:'#75462f'},home3:{roof:'#74653a',light:'#b09a51',shade:'#393b32',wall:'#c9b18a',dark:'#514331',trim:'#e8d69b',door:'#69462f'},shop:{roof:'#b64942',light:'#ed8060',shade:'#702f3b',wall:'#ddc89c',dark:'#57433b',trim:'#f6dc9e',door:'#684331'},inn:{roof:'#386c91',light:'#75abc1',shade:'#26425d',wall:'#d5bd91',dark:'#544639',trim:'#f4dda3',door:'#704b38'},smith:{roof:'#5b4b50',light:'#a56e58',shade:'#342c36',wall:'#958d7d',dark:'#403638',trim:'#f0bf65',door:'#49352e'},townhall:{roof:'#526a9c',light:'#92a9ce',shade:'#293b65',wall:'#dbc594',dark:'#594832',trim:'#ffe4a7',door:'#65442e'},stable:{roof:'#526742',light:'#9db667',shade:'#344434',wall:'#c6ad7d',dark:'#554431',trim:'#e9cf8b',door:'#68462e'},sanctuary:{roof:'#567ea4',light:'#c8e1ed',shade:'#354d7a',wall:'#e8ddc2',dark:'#6b5a53',trim:'#fff1cb',door:'#66517a'}};
  const p=palettes[kind]||palettes.home,poly=(pts,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fill();c.strokeStyle='#342b28';c.lineWidth=4;c.stroke();};
  // Silhueta com sombra, alicerce e paredes em perspectiva top-down.
  poly([[13,42],[35,21],[128,21],[149,42],[149,111],[138,123],[22,123],[13,111]],'#2a2526');
  poly([[19,47],[39,34],[123,34],[143,47],[143,109],[133,117],[29,117],[19,109]],p.wall);
  // Tábuas/fiadas de taipa, beiral iluminado e janelas fundas.
  for(let y=54;y<108;y+=9){px(c,p.dark,25,y,110,2);px(c,p.trim,27,y+2,104,1);}
  px(c,p.trim,20,45,120,4);px(c,p.dark,18,50,124,3);px(c,p.light,23,48,114,1);
  for(const x of [31,113]){px(c,'#3b342f',x-3,67,24,22);px(c,'#77afb2',x,70,18,16);px(c,'#c4e2ce',x+1,70,7,15);px(c,p.trim,x+8,70,2,16);px(c,'#392f2c',x-3,67,24,2);px(c,'#4c3c32',x-3,86,24,3);}
  // Telhado grande, em camadas, com telhas desenhadas e bordas claras.
  poly([[5,50],[34,8],[126,8],[155,50],[138,74],[23,74]],p.shade);
  poly([[10,47],[37,13],[123,13],[150,47],[135,66],[25,66]],p.roof);
  poly([[37,13],[123,13],[145,43],[18,43]],p.light);
  px(c,p.trim,35,10,91,4);px(c,p.shade,8,46,144,7);px(c,p.trim,12,46,136,2);
  for(let row=0;row<4;row++){
    const yy=19+row*7, inset=row*4;
    for(let xx=25+inset;xx<136-inset;xx+=15){px(c,p.shade,xx,yy,13,5);px(c,p.light,xx+1,yy,11,2);px(c,p.roof,xx+5,yy+2,7,3);}
  }
  // Faixa central de cumeeira e emblema próprio para cada prédio.
  px(c,p.shade,73,14,14,28);px(c,p.light,76,15,8,25);px(c,p.trim,75,15,2,27);
  if(kind==='shop'){px(c,'#f3d47f',58,37,44,7);px(c,'#7a3337',64,38,32,4);px(c,'#fff1c4',76,38,9,3);}
  if(kind==='inn'){px(c,'#d7e6d1',64,35,32,10);px(c,'#8d3e4a',74,37,12,6);px(c,'#f2d994',78,36,4,8);}
  if(kind==='smith'){px(c,'#3e3437',59,40,42,12);px(c,'#f5a449',68,42,24,8);px(c,'#ffe69c',76,42,10,5);}
  if(kind==='townhall'){px(c,'#e6d9b4',65,34,30,10);px(c,'#c5a856',77,34,5,10);px(c,'#fff0c8',70,38,18,2);}
  if(kind==='stable'){px(c,'#514333',48,43,64,13);px(c,'#d6c08f',52,46,56,7);for(let x=53;x<110;x+=18){px(c,'#714a2e',x,47,2,17);px(c,'#e5c98d',x+2,47,1,15);}px(c,'#4b3d30',62,38,36,8);px(c,'#b68a46',72,38,16,7);px(c,'#46362e',78,38,4,6);}
  if(kind==='sanctuary'){px(c,'#e8e2d1',55,34,50,13);px(c,'#829cbd',62,30,36,5);px(c,'#d8ecf5',69,23,22,10);px(c,'#fff5d6',76,19,8,14);px(c,'#c5b47e',79,21,2,9);px(c,'#fffdf0',55,41,5,5);px(c,'#fffdf0',100,41,5,5);}
  if(kind==='home2')px(c,'#efd29a',71,37,18,3);
  if(kind==='home3'){px(c,'#fff0bd',75,34,10,7);px(c,'#8b5941',78,35,4,5);}
  // Entrada frontal emoldurada, degraus e lanternas quentes.
  px(c,'#392d29',65,80,31,38);px(c,p.trim,68,81,25,34);px(c,p.dark,71,83,19,32);px(c,p.door,73,85,15,32);px(c,'#3b2c29',79,87,2,29);px(c,'#f5d17d',84,101,3,3);
  px(c,'#584335',54,112,52,5);px(c,p.trim,59,110,42,2);px(c,'#382d2a',50,117,60,4);px(c,'#b99867',57,116,46,1);
  for(const x of [20,132]){px(c,'#48332b',x,77,8,19);px(c,'#d29b53',x+1,79,6,14);px(c,'#ffe292',x+2,83,4,8);px(c,'#fff4c3',x+3,84,2,4);}
  // Pequenos vasos e marcas de desgaste dão escala de vila habitada.
  for(const x of [8,144]){px(c,'#544133',x,100,8,9);px(c,'#845337',x+1,101,6,7);px(c,'#4e8a4b',x+2,96,2,5);px(c,'#69a953',x+4,94,3,6);}
});
const OBJ = {
  house_home: houseTexture('home'),
  house_shop: houseTexture('shop'),
  house_inn: houseTexture('inn'),
  house_smith: houseTexture('smith'),
  house_townhall: houseTexture('townhall'),
  house_stable: houseTexture('stable'),
  house_sanctuary: houseTexture('sanctuary'),
  house_home2: houseTexture('home2'),
  house_home3: houseTexture('home3'),
  /*
  house_home_legacy: mk(112, 96, c => {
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
  house_townhall_legacy: mk(176,120,c=>{px(c,'#242839',5,42,166,72);px(c,'#69694f',10,38,156,68);px(c,'#c0ad7b',17,45,142,52);px(c,'#47353e',4,34,168,17);px(c,'#56404a',10,25,156,16);px(c,'#725051',20,15,136,17);px(c,'#a16c55',30,7,116,13);px(c,'#d6a06a',52,2,72,8);px(c,'#edcf8c',20,44,136,4);for(const x of [28,52,112,136]){px(c,'#493c38',x,55,14,21);px(c,'#87c7c3',x+2,57,10,15);px(c,'#e9d49a',x+6,57,2,15);}px(c,'#45352e',72,71,32,43);px(c,'#875a3a',76,74,24,40);px(c,'#e7c675',94,92,3,3);px(c,'#58453b',32,93,112,6);px(c,'#d3bc82',38,91,100,2);for(let x=10;x<165;x+=16)px(c,'#d4b677',x,39,3,6);}),
  */
  palm_trunk: mk(28,64,c=>{
    px(c,'#291b13',9,1,11,61);px(c,'#644027',11,2,7,58);px(c,'#8d6037',12,3,3,51);px(c,'#b37e45',14,3,2,48);px(c,'#4e321f',19,8,2,48);
    for(let y=11;y<59;y+=8){px(c,'#d2a15c',9,y,13,2);px(c,'#38251a',10,y+2,11,1);}
    px(c,'#4b2d1c',4,55,19,7);px(c,'#76502d',7,53,14,5);
  }),
  palm_canopy: mk(104,88,c=>{
    // Copa de palmeira tropical: folíolos em leque, contorno escuro e nervura de luz.
    const leaf=(x1,y1,x2,y2,curve,color,hi)=>{
      c.lineCap='round';c.lineJoin='round';c.strokeStyle='#193d2d';c.lineWidth=15;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(curve,y1-15,x2,y2);c.stroke();
      c.strokeStyle=color;c.lineWidth=11;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(curve,y1-15,x2,y2);c.stroke();
      c.strokeStyle=hi;c.lineWidth=2;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(curve,y1-15,x2,y2);c.stroke();
      for(let t=.24;t<.86;t+=.12){const xx=x1+(x2-x1)*t,yy=y1+(y2-y1)*t,span=9+Math.sin(t*Math.PI)*5;c.fillStyle='#245239';c.fillRect(xx-span/2,yy-span/2,span,2);c.fillRect(xx-span/2,yy+span/2,span,2);c.fillStyle='#a4d96e';c.fillRect(xx-span/2,yy-span/2,span-2,1);}
    };
    c.fillStyle='rgba(10,30,23,.3)';c.beginPath();c.ellipse(52,49,43,29,0,0,Math.PI*2);c.fill();
    for(const [x,y,ex,ey,bend,col,hi] of [[52,46,52,-3,45,'#347a45','#89c866'],[52,46,92,8,88,'#3e884a','#a1d271'],[52,46,103,39,98,'#367c45','#87c764'],[52,46,80,77,83,'#286d40','#72b95b'],[52,46,52,84,58,'#347945','#8acb65'],[52,46,20,78,18,'#2c703f','#7fc361'],[52,46,2,52,5,'#387e45','#91cb67'],[52,46,8,15,13,'#418a4b','#add979']])leaf(x,y,ex,ey,bend,col,hi);
    c.fillStyle='#55381f';c.fillRect(48,38,8,20);c.fillStyle='#9a6b38';c.fillRect(50,39,3,15);c.fillStyle='#d8b26b';c.fillRect(45,39,14,3);
    for(const [x,y]of[[35,34],[68,39],[46,55],[61,30],[28,46],[75,53]]){px(c,'#d7c875',x,y,3,2);px(c,'#79964a',x+1,y+2,2,2);}
  }),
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
const leafVariant=(source,mode)=>{const c=mk(source.width,source.height,out=>{out.drawImage(source,0,0);const image=out.getImageData(0,0,source.width,source.height),data=image.data;for(let i=0;i<data.length;i+=4){const r=data[i],g=data[i+1],b=data[i+2];if(g>r*1.12&&g>b*1.1){data[i]=Math.min(255,Math.round(r*(mode==='cool'?.76:1.08)));data[i+1]=Math.min(255,Math.round(g*(mode==='cool'?1.02:1.12)));data[i+2]=Math.min(255,Math.round(b*(mode==='cool'?1.18:.82)));}}out.putImageData(image,0,0);});return c;};
OBJ.canopy2=leafVariant(OBJ.canopy,'cool');
OBJ.canopy3=leafVariant(OBJ.canopy,'sunlit');
const creature = (kind, base, light, dark) => mk(32,24,c=>{
  // Silhueta animal curvada, patas em movimento, focinho e luz de pelo em pixel art.
  const stroke=(pts,col,width)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.bezierCurveTo(...pts[i]);c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();};
  if(kind==='saci'){
    c.fillStyle='rgba(16,18,30,.4)';c.beginPath();c.ellipse(16,22,10,2,0,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(10,19);c.quadraticCurveTo(7,17,9,13);c.quadraticCurveTo(10,8,15,8);c.quadraticCurveTo(22,7,24,12);c.quadraticCurveTo(26,17,22,20);c.quadraticCurveTo(16,22,10,19);c.fillStyle='#713da1';c.strokeStyle='#38233b';c.lineWidth=1;c.fill();c.stroke();
    c.beginPath();c.moveTo(9,10);c.quadraticCurveTo(5,2,15,4);c.quadraticCurveTo(24,3,24,9);c.quadraticCurveTo(18,7,9,10);c.fillStyle='#c93f4f';c.strokeStyle='#38233b';c.lineWidth=1;c.fill();c.stroke();
    stroke([[22,16],[27,14,30,18,28,20]],'#85e7ff',2);px(c,'#fff',18,11,2,2);px(c,'#161520',19,12,1,2);px(c,'#f3d4a1',13,16,4,2);return;
  }
  c.fillStyle='rgba(12,17,20,.35)';c.beginPath();c.ellipse(16,21,13,2.4,0,0,Math.PI*2);c.fill();
  // Cauda e quatro membros articulados, sem patas em forma de quadrado.
  stroke([[9,14],[6,14,4,12,3,9]],dark,3);stroke([[9,13],[6,13,5,11,4,10]],light,1);
  stroke([[11,16],[10,19,9,20,9,22]],dark,2.4);stroke([[19,16],[20,19,21,20,21,22]],dark,2.4);
  c.beginPath();c.moveTo(7,13);c.quadraticCurveTo(7,8,12,7);c.quadraticCurveTo(16,4,20,7);c.quadraticCurveTo(26,6,27,11);c.quadraticCurveTo(30,16,24,18);c.quadraticCurveTo(19,21,13,19);c.quadraticCurveTo(7,18,7,13);c.fillStyle=base;c.strokeStyle='#211c20';c.lineWidth=1;c.fill();c.stroke();
  c.beginPath();c.ellipse(15,10,6,3.3,-.08,0,Math.PI*2);c.fillStyle=light;c.fill();
  c.beginPath();c.ellipse(23,9,4.3,4.2,.2,0,Math.PI*2);c.fillStyle=base;c.strokeStyle='#211c20';c.lineWidth=1;c.fill();c.stroke();
  c.beginPath();c.moveTo(21,7);c.quadraticCurveTo(19,1,23,4);c.quadraticCurveTo(26,4,25,7);c.fillStyle=dark;c.strokeStyle='#211c20';c.lineWidth=1;c.fill();c.stroke();
  c.beginPath();c.moveTo(25,6);c.quadraticCurveTo(27,1,29,5);c.lineTo(28,9);c.fillStyle=dark;c.stroke();
  c.beginPath();c.moveTo(24,11);c.quadraticCurveTo(28,10,30,12);c.quadraticCurveTo(30,15,26,15);c.quadraticCurveTo(23,15,22,13);c.fillStyle=light;c.strokeStyle='#211c20';c.lineWidth=.8;c.fill();c.stroke();
  c.beginPath();c.ellipse(28,12,1,0.7,0,0,Math.PI*2);c.fillStyle='#251c24';c.fill();
  c.beginPath();c.ellipse(24,9,1.3,1.5,0,0,Math.PI*2);c.fillStyle='#fff2cc';c.fill();px(c,'#181821',24,9,1,2);px(c,'#fff',24,8,1,1);
  stroke([[11,9],[13,7,16,7,19,8]],shadeForCreature(light,.75),1);
  stroke([[13,14],[15,15,17,14,19,13]],light,.8);
  if(kind==='onca'){
    for(const [x,y] of [[12,10],[16,9],[19,12],[14,15],[20,16],[10,14]]){c.beginPath();c.arc(x,y,1.1,0,Math.PI*2);c.fillStyle='#3b2619';c.fill();c.beginPath();c.arc(x-.25,y-.2,.38,0,Math.PI*2);c.fillStyle='#f4c773';c.fill();}
    c.beginPath();c.ellipse(15,11,4,2.5,0,0,Math.PI*2);c.strokeStyle='#73452b';c.lineWidth=.7;c.stroke();
  }
  if(kind==='lobo'){stroke([[11,9],[13,8,16,8,19,9]],'#eef4ff',1);stroke([[13,14],[15,15,18,14,19,14]],'#d6e1ef',1);}
  if(kind==='tatu'){
    c.beginPath();c.ellipse(15,10.5,6,4.5,-.06,Math.PI,Math.PI*2);c.fillStyle='#776a56';c.fill();c.strokeStyle='#392f28';c.lineWidth=1;c.stroke();
    for(let x=11;x<20;x+=2){c.beginPath();c.moveTo(x,7);c.quadraticCurveTo(x-1,10,x,14);c.strokeStyle='#c7b28e';c.lineWidth=.8;c.stroke();}
    stroke([[9,13],[10,10,12,9,14,8]],'#e0d0ad',.7);
  }
});
const shadeForCreature=(hex,k)=>'#'+[1,3,5].map((_,i)=>Math.round(parseInt(hex.slice(1).match(/.{2}/g)[i],16)*k).toString(16).padStart(2,'0')).join('');
const bossSprite=(body,shine,shadow,mark)=>mk(48,40,c=>{
  px(c,'#111625',8,12,31,22);px(c,shadow,10,10,27,22);px(c,body,12,9,23,20);px(c,shine,15,8,15,8);px(c,body,28,7,13,13);px(c,shine,31,6,7,7);px(c,shadow,31,3,4,7);px(c,shadow,38,3,4,7);px(c,'#fff3b7',35,12,2,2);px(c,'#f2535e',39,12,2,2);px(c,'#1d1a26',34,17,9,2);
  px(c,mark,5,11,8,5);px(c,mark,4,7,3,7);px(c,mark,11,5,4,7);px(c,shine,17,13,4,4);px(c,mark,24,13,3,3);px(c,mark,29,16,4,5);
  px(c,shadow,14,27,5,10);px(c,shadow,29,27,5,10);px(c,shine,12,35,8,2);px(c,shine,28,35,8,2);px(c,mark,18,21,7,4);px(c,'#fff2d2',20,21,3,2);
});
const capybara=mk(32,24,c=>{
  c.fillStyle='rgba(14,17,16,.34)';c.beginPath();c.ellipse(16,21,13,2.5,0,0,Math.PI*2);c.fill();
  c.beginPath();c.moveTo(5,14);c.quadraticCurveTo(6,7,13,7);c.quadraticCurveTo(18,5,23,9);c.quadraticCurveTo(29,8,29,14);c.quadraticCurveTo(29,19,22,19);c.lineTo(10,19);c.quadraticCurveTo(5,18,5,14);c.fillStyle='#9a7656';c.strokeStyle='#473a31';c.lineWidth=1;c.fill();c.stroke();
  c.beginPath();c.ellipse(14,9,7,3,-.2,0,Math.PI*2);c.fillStyle='#c49b70';c.fill();c.beginPath();c.ellipse(24,11,5,4,0,0,Math.PI*2);c.fillStyle='#9a7656';c.strokeStyle='#473a31';c.stroke();c.fill();
  c.beginPath();c.ellipse(28,14,2.7,1.7,0,0,Math.PI*2);c.fillStyle='#c49b70';c.fill();c.beginPath();c.arc(30,13.5,1,0,Math.PI*2);c.fillStyle='#2b211d';c.fill();
  c.beginPath();c.ellipse(26,7,1.5,1.2,0,0,Math.PI*2);c.fillStyle='#5b4638';c.fill();px(c,'#fff2d7',24,10,1,1);px(c,'#251c1b',25,10,1,1);
  for(const [x,y]of[[10,17],[20,17]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-1,y+3,x,y+5);c.lineTo(x+3,y+5);c.quadraticCurveTo(x+4,y+2,x+3,y);c.strokeStyle='#473a31';c.lineWidth=1.6;c.lineCap='round';c.stroke();}
  c.strokeStyle='#d8b58c';c.lineWidth=.8;c.beginPath();c.moveTo(10,12);c.quadraticCurveTo(14,8,18,10);c.stroke();
});
const creatures={wolf:creature('lobo','#b3c0d3','#e6efff','#64738a'),jaguar:creature('onca','#d99b4e','#ffd77d','#86532d'),armadillo:creature('tatu','#9b927f','#d3c5a5','#574e42'),saci:creature('saci','#76509c','#e0b9ff','#422953'),capivara:capybara,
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
    const names = { [G.GRASS]: ['g0','g2'], [G.GRASS2]: ['g1','g3'], [G.SAND]: 'sand', [G.PATH]: ['path','path2','path3'], [G.WOOD]: 'wood', [G.STONE]: 'stone', [G.CLOUD]:'cloud', [G.SKY]:'sky' };
    const naturalPath=['mata','sertao','mangue','astral','bosque_cinzento','brejo_sussurros','dunas_cobre','campos_dourados','serras_altas','tundra_azul','vulcao_ambar','costa_conchas','minas_eco','jardim_lume','ilhas_nuvem'].includes(map.id),pathTiles=new Map();
    const pathMask=(tx,ty)=>((ty>0&&map.ground[(ty-1)*map.w+tx]===G.PATH?1:0)|(tx+1<map.w&&map.ground[ty*map.w+tx+1]===G.PATH?2:0)|(ty+1<map.h&&map.ground[(ty+1)*map.w+tx]===G.PATH?4:0)|(tx>0&&map.ground[ty*map.w+tx-1]===G.PATH?8:0));
    const naturalRoad=(tx,ty)=>{const mask=pathMask(tx,ty),id=`${tx},${ty}`;if(!pathTiles.has(id))pathTiles.set(id,dirtTrack((tx*73856093^ty*19349663^map.id.length*83492791)>>>0,mask,map.id));return pathTiles.get(id);};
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
          if(g===G.PATH&&naturalPath)x.drawImage(naturalRoad(tx,ty),X,Y);
          else {const options=names[g],variant=Array.isArray(options)?options[((Math.imul(tx+11,73856093)^Math.imul(ty+17,19349663))>>>0)%options.length]:options;x.drawImage(TILES[variant], X, Y);}
          x.fillStyle = 'rgba(0,0,0,.18)'; if (isW(tx, ty - 1)) x.fillRect(X, Y, 16, 2);   // sombra da margem
          const detail=mulberry(tx*92821+ty*68917+g*71);
          if(g===G.GRASS||g===G.GRASS2){for(let n=0;n<4;n++){const px=X+2+Math.floor(detail()*12),py=Y+3+Math.floor(detail()*11),lean=(detail()-.5)*2.5;x.lineCap='round';x.lineWidth=.7;x.strokeStyle=detail()>.48?'rgba(177,226,119,.72)':'rgba(24,74,39,.65)';x.beginPath();x.moveTo(px,py+2);x.quadraticCurveTo(px+lean,py,px+lean,py-1-detail()*2);x.stroke();if(n===2&&detail()>.78){x.fillStyle='rgba(239,195,125,.9)';x.beginPath();x.ellipse(px+2,py,1.2,.7,-.3,0,Math.PI*2);x.fill();}}}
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

