// Geração determinística dos mapas + colisão. Cliente e servidor usam EXATAMENTE o mesmo código:
// o servidor valida o movimento e o cliente faz predição, sem enviar o tilemap pela rede.
export const TILE = 16;
export const BASE_SPEED = 80; // px/s
export const G = { GRASS: 0, GRASS2: 1, WATER: 2, SAND: 3, PATH: 4, WOOD: 5, STONE: 6, CLOUD:7, SKY:8 };
export const O = { NONE: 0, TREE: 1, ROCK: 2, FLOWER: 3, TORCH: 4, WALL: 5, DOOR: 6, BUSH: 7, PORTAL: 8, CRYSTAL: 9, CACTUS:10, ROOTS:11, FOUNTAIN:12, CHEST:13 };
const SOLID = new Set([O.TREE, O.ROCK, O.TORCH, O.WALL, O.BUSH, O.CRYSTAL, O.CACTUS, O.ROOTS]);
export const MAP_IDS = ['overworld', 'mata', 'sertao', 'mangue', 'astral', 'dungeon_ruinas', 'bosque_cinzento','brejo_sussurros','dunas_cobre','campos_dourados','serras_altas','tundra_azul','vulcao_ambar','costa_conchas','minas_eco','jardim_lume','ilhas_nuvem', 'presente', 'house', 'shop', 'smith', 'inn', 'stable', 'sanctuary', 'jail', 'staff'];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function valueNoise(seed) {
  const r = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263 + seed, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return (Math.imul(h, 1274126177) >>> 0) / 4294967296; };
  const s = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi);
    const a = r(xi, yi), b = r(xi + 1, yi), c = r(xi, yi + 1), d = r(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}
const make = (id, name, w, h, light) => ({ id, name, w, h, light, ground: new Uint8Array(w * h), objects: new Uint8Array(w * h), collide: new Uint8Array(w * h), warps: [], buildings:[], spawn: { x: 0, y: 0 } });
const center = (tx, ty) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });
function finish(m) { for (let i = 0; i < m.collide.length; i++) m.collide[i] = (m.ground[i] === G.WATER || m.ground[i]===G.SKY || SOLID.has(m.objects[i])) ? 1 : 0;for(const b of m.buildings||[])for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const tx=b.tx+x,ty=b.ty+y;if(tx<0||ty<0||tx>=m.w||ty>=m.h)continue;const door=x===b.doorX-b.tx&&y===b.h-1;m.collide[ty*m.w+tx]=door?0:1;}return m; }

// Cidade com uma área explorável maior; o centro e as saídas permanecem alinhados à praça.
const CX = 64, CY = 64, SIZE=160, DOOR = { x: 64, y: 53 };
function addTownBuilding(m,tx,ty,type,w=6,h=5){const doorX=tx+Math.floor(w/2),doorY=ty+h-1;m.buildings.push({tx,ty,type,w,h,doorX,doorY});for(let y=ty;y<ty+h;y++)for(let x=tx;x<tx+w;x++){const i=y*m.w+x;m.objects[i]=O.NONE;m.ground[i]=G.PATH;}m.warps.push({x:doorX,y:doorY,to:['home','townhall'].includes(type)?'house':type,tx:7,ty:8});}
function overworld() {
  const m = make('overworld', 'Cidade Central LokoLobo', SIZE, SIZE, 'day');
  const rnd = mulberry(1337), n1 = valueNoise(7), n2 = valueNoise(99);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    let n = 0.6 * n1(x / 14, y / 14) + 0.3 * n1(x / 6, y / 6) + 0.1 * n1(x / 3, y / 3);
    const d = Math.min(x, y, SIZE-1-x, SIZE-1-y); if (d < 5) n -= (5 - d) * 0.1;
    const dc = Math.hypot(x - CX, y - CY); if (dc < 22) n = Math.max(n, 0.6);
    let g = n < 0.36 ? G.WATER : n < 0.40 ? G.SAND : (rnd() < 0.3 ? G.GRASS2 : G.GRASS);
    if (g !== G.WATER && (Math.abs(x - CX) <= 1 || Math.abs(y - CY) <= 1)) g = G.PATH;
    m.ground[i] = g;
    if (g === G.GRASS || g === G.GRASS2) {
      let p = n2(x / 9, y / 9) > 0.55 ? 0.32 : 0.04; if (dc < 13) p = 0.01;
      const r = rnd();
      m.objects[i] = r < p ? O.TREE : r < p + 0.012 ? O.ROCK : r < p + 0.062 ? O.FLOWER : r < p + 0.082 ? O.BUSH : O.NONE;
    }
  }
  for(let y=10;y<SIZE-10;y++)for(const x of [CX-1,CX,CX+1])m.ground[y*SIZE+x]=G.PATH;
  for(let x=10;x<SIZE-10;x++)for(const y of [CY-1,CY,CY+1])m.ground[y*SIZE+x]=G.PATH;
  for(let y=CY-9;y<=CY+9;y++)for(let x=CX-12;x<=CX+12;x++){const i=y*SIZE+x;m.ground[i]=G.PATH;m.objects[i]=O.NONE;}
  for(const [to,x,y] of [['mata',CX-12,CY],['sertao',CX+12,CY],['mangue',CX,CY+13],['astral',CX,CY-13]]){m.objects[y*SIZE+x]=O.PORTAL;m.warps.push({x,y,to,tx:48,ty:47});}
  addTownBuilding(m,59,47,'townhall',10,6);
  addTownBuilding(m,45,53,'shop',6,5);addTownBuilding(m,77,53,'inn',6,5);
  addTownBuilding(m,45,72,'home',6,5);addTownBuilding(m,77,72,'home',6,5);
  addTownBuilding(m,58,81,'smith',7,5);addTownBuilding(m,28,60,'home',6,5);addTownBuilding(m,98,60,'home',6,5);
  addTownBuilding(m,48,39,'sanctuary',8,5);addTownBuilding(m,91,80,'stable',7,5);
  addTownBuilding(m,26,78,'home',6,5);addTownBuilding(m,100,78,'home',6,5);
  // Ruas secundárias costuram praça, lojas e serviços com curvas suaves em vez de becos isolados.
  const road=(x0,y0,x1,y1,width=1)=>{
    const steps=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));
    for(let s=0;s<=steps;s++){
      const t=steps?s/steps:0,x=Math.round(x0+(x1-x0)*t),y=Math.round(y0+(y1-y0)*t);
      for(let oy=-width;oy<=width;oy++)for(let ox=-width;ox<=width;ox++){
        const tx=x+ox,ty=y+oy;if(tx<2||ty<2||tx>=SIZE-2||ty>=SIZE-2)continue;
        const building=m.buildings.find(b=>tx>=b.tx&&tx<b.tx+b.w&&ty>=b.ty&&ty<b.ty+b.h);
        if(building&&!(tx===building.doorX&&ty===building.doorY))continue;
        const i=ty*SIZE+tx;if(m.ground[i]===G.WATER)continue;m.ground[i]=G.PATH;m.objects[i]=O.NONE;
      }
    }
  };
  // Ramais de duas células preservam um caminho confortável e legível junto às entradas.
  road(52,44,52,55,0);road(48,58,48,63,0);road(80,58,80,63,0);
  road(48,64,48,77,0);road(80,64,80,77,0);road(61,65,61,86,0);
  road(94,65,94,85,0);road(58,65,64,65,0);road(80,65,94,65,0);
  // Fileiras de palmeiras com intervalos irregulares formam uma moldura verde ao redor da cidade.
  const placePalm=(x,y)=>{const i=y*m.w+x;if(x>2&&y>2&&x<m.w-3&&y<m.h-3&&(m.ground[i]===G.GRASS||m.ground[i]===G.GRASS2)&&!m.buildings.some(b=>x>=b.tx-1&&x<b.tx+b.w+1&&y>=b.ty-1&&y<b.ty+b.h))m.objects[i]=O.TREE;};
  for(let y=CY-23;y<=CY+25;y+=3){placePalm(CX-25+(y%2),y);placePalm(CX+24-(y%2),y);}
  for(let x=CX-24;x<=CX+24;x+=3){placePalm(x,CY-24+(x%2));placePalm(x,CY+25-(x%2));}
  // Pequenos canteiros floridos costuram as bordas das ruas sem bloquear a passagem.
  const garden=mulberry(90210);for(let y=CY-13;y<=CY+15;y++)for(let x=CX-21;x<=CX+21;x++){
    const i=y*m.w+x,nearStreet=Math.abs(x-CX)<=3||Math.abs(y-CY)<=3,nearBuilding=m.buildings.some(b=>x>=b.tx-1&&x<b.tx+b.w+1&&y>=b.ty-1&&y<b.ty+b.h);
    if(!nearStreet&&!nearBuilding&&m.objects[i]===O.NONE&&(m.ground[i]===G.GRASS||m.ground[i]===G.GRASS2)&&garden()<.075)m.objects[i]=O.FLOWER;
  }
  for(let y=CY-2;y<=CY+2;y++)for(let x=CX-2;x<=CX+2;x++)m.objects[y*SIZE+x]=O.NONE;
  m.objects[CY*SIZE+CX]=O.FOUNTAIN;
  for(const [x,y] of [[CX-9,CY-8],[CX+9,CY-8],[CX-9,CY+8],[CX+9,CY+8]])m.objects[y*SIZE+x]=O.TORCH;
  m.spawn = center(CX, CY + 6);
  return finish(m);
}
function room(id, name, w, h, floor) {
  const m = make(id, name, w, h, 'indoor'); m.ground.fill(floor);
  for (let x = 0; x < w; x++) { m.objects[x] = O.WALL; m.objects[(h - 1) * w + x] = O.WALL; }
  for (let y = 0; y < h; y++) { m.objects[y * w] = O.WALL; m.objects[y * w + w - 1] = O.WALL; }
  return m;
}
function house() {
  const m = room('house', 'Casa do Vilarejo', 14, 10, G.WOOD);
  m.objects[9 * 14 + 7] = O.DOOR; m.objects[14 + 2] = O.TORCH; m.objects[14 + 11] = O.TORCH;
  m.warps.push({ x: 7, y: 9, to: 'overworld', tx: DOOR.x, ty: DOOR.y + 1 });
  m.spawn = center(7, 8); return finish(m);
}
function interior(id,name,floor,feature){const m=room(id,name,16,12,floor);m.objects[11*16+8]=O.DOOR;m.objects[16+2]=O.TORCH;m.objects[16+13]=O.TORCH;for(let x=5;x<=11;x+=3)m.objects[3*16+x]=feature;m.warps.push({x:8,y:11,to:'overworld',tx:64,ty:53,label:'Sair'});m.spawn=center(8,9);return finish(m);}
function jail() {
  const m = room('jail', 'Prisão', 10, 8, G.STONE);
  m.objects[10 + 1] = O.TORCH; m.objects[10 + 8] = O.TORCH; m.spawn = center(5, 4); return finish(m);
}
function staffIsland() {
  const m=make('staff','Santuário Staff · Nuvens de Graalia',34,26,'night');m.ground.fill(G.SKY);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const d=((x-17)/14)**2+((y-13)/10.5)**2;if(d<.88)m.ground[y*m.w+x]=G.CLOUD;if(d<.62)m.ground[y*m.w+x]=G.STONE;if(d<.22&&Math.abs(x-17)<2)m.ground[y*m.w+x]=G.PATH;}
  for(const [x,y,o] of [[11,8,O.CRYSTAL],[23,8,O.CRYSTAL],[11,17,O.CRYSTAL],[23,17,O.CRYSTAL],[15,7,O.TORCH],[19,7,O.TORCH],[15,18,O.TORCH],[19,18,O.TORCH],[16,10,O.FLOWER],[18,10,O.FLOWER],[17,12,O.FOUNTAIN],[17,21,O.PORTAL]])m.objects[y*m.w+x]=o;
  m.warps.push({x:17,y:21,to:'overworld',tx:CX,ty:CY+6,label:'Descer para Graalia'});
  m.spawn=center(17,15);return finish(m);
}
function giftIsland() {
  const m=make('presente','Ilha dos Presentes · Evento de Graalia',64,64,'day'),rand=mulberry(20261128);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
    const i=y*m.w+x,dx=(x-32)/27,dy=(y-32)/25,d=dx*dx+dy*dy;
    m.ground[i]=d>1?G.WATER:d>.76?G.SAND:(d<.04||Math.abs(x-32)<2||Math.abs(y-34)<2)?G.PATH:G.GRASS2;
    if(d<.7&&m.ground[i]===G.GRASS2){const r=rand();m.objects[i]=r<.075?O.TREE:r<.10?O.FLOWER:r<.112?O.CRYSTAL:O.NONE;}
  }
  // Praça de chegada com portal de retorno, luzes e caminho até o presente central.
  m.objects[49*m.w+32]=O.PORTAL;m.warps.push({x:32,y:49,to:'overworld',tx:CX,ty:CY+6});
  for(const [x,y,o] of [[27,29,O.CRYSTAL],[36,29,O.CRYSTAL],[27,38,O.TORCH],[36,38,O.TORCH],[30,32,O.FLOWER],[34,32,O.FLOWER],[32,34,O.FOUNTAIN],[24,33,O.TREE],[40,33,O.TREE],[28,44,O.TREE],[37,44,O.TREE]])m.objects[y*m.w+x]=o;
  m.spawn=center(32,40);return finish(m);
}
const REGION={
  mata:{name:'Matas Verdes · Vila dos Guardiões',floor:G.GRASS,accent:G.GRASS2,water:0.06,trees:0.3,light:'day',seed:617},
  sertao:{name:'Castelo da Pedra · Sertão Dourado',floor:G.SAND,accent:G.PATH,water:0.035,trees:0.015,light:'day',seed:931},
  mangue:{name:'Águas Claras · Porto das Marés',floor:G.GRASS2,accent:G.SAND,water:0.19,trees:0.12,light:'night',seed:1281},
  astral:{name:'Reino da Luz · Aruanda',floor:G.STONE,accent:G.PATH,water:0.02,trees:0.03,light:'night',seed:1847},
  dungeon_ruinas:{name:'Ruínas do Sol Partido',floor:G.STONE,accent:G.PATH,water:0,trees:0,light:'night',seed:2671},
  bosque_cinzento:{name:'Bosque de Brumafria',floor:G.GRASS,accent:G.PATH,water:.14,trees:.22,light:'day',seed:3187},
  brejo_sussurros:{name:'Brejo dos Sussurros',floor:G.GRASS2,accent:G.WOOD,water:.32,trees:.1,light:'night',seed:4199},
  dunas_cobre:{name:'Dunas de Cobre',floor:G.SAND,accent:G.STONE,water:.025,trees:.008,light:'day',seed:5279},
  campos_dourados:{name:'Campos do Horizonte',floor:G.GRASS2,accent:G.SAND,water:.1,trees:.045,light:'day',seed:6311},
  serras_altas:{name:'Serras do Trovão',floor:G.STONE,accent:G.PATH,water:.12,trees:.055,light:'day',seed:7451},
  tundra_azul:{name:'Tundra das Lanternas',floor:G.CLOUD,accent:G.STONE,water:.19,trees:.045,light:'night',seed:8537},
  vulcao_ambar:{name:'Caldeira Âmbar',floor:G.STONE,accent:G.SAND,water:.025,trees:.01,light:'night',seed:9623},
  costa_conchas:{name:'Costa das Conchas',floor:G.SAND,accent:G.GRASS,water:.29,trees:.055,light:'day',seed:10729},
  minas_eco:{name:'Minas do Eco',floor:G.STONE,accent:G.PATH,water:.015,trees:.015,light:'night',seed:11827},
  jardim_lume:{name:'Jardim do Lume',floor:G.GRASS,accent:G.STONE,water:.08,trees:.09,light:'night',seed:12917},
  ilhas_nuvem:{name:'Arquipélago das Nuvens',floor:G.CLOUD,accent:G.PATH,water:.17,trees:.04,light:'day',seed:13999}
};
function region(id){
  const cfg=REGION[id],dungeon=['dungeon_ruinas','minas_eco'].includes(id),m=make(id,cfg.name,dungeon?96:128,dungeon?96:128,cfg.light),rand=mulberry(cfg.seed),noise=valueNoise(cfg.seed),cx=Math.floor(m.w/2),cy=Math.floor(m.h/2);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
    const i=y*m.w+x,n=noise(x/12,y/12),dist=Math.hypot(x-cx,y-cy); let ground=cfg.floor;
    if(dungeon){ground=(x<3||y<3||x>=m.w-3||y>=m.h-3)?G.STONE:(Math.abs(x-cx)<3||Math.abs(y-cy)<3)?G.PATH:G.STONE;}
    else if(id==='sertao'){if(n<0.18)ground=G.SAND;}
    else if(id==='mangue'){if(n<cfg.water)ground=G.WATER;else if(n<cfg.water+0.06)ground=G.SAND;}
    else if(id==='mata'){if(n<cfg.water)ground=G.WATER;else if(n>0.82)ground=G.GRASS2;}
    else if(id==='astral'&&n>0.75)ground=G.STONE;
    else if(id==='bosque_cinzento'){if(n<cfg.water)ground=G.WATER;else if(n>.77)ground=G.GRASS2;}
    else if(id==='brejo_sussurros'){if(n<cfg.water)ground=G.WATER;else if(n<cfg.water+.08)ground=G.WOOD;else if(n>.82)ground=G.GRASS;}
    else if(id==='dunas_cobre'){if(n<.2)ground=G.SAND;else if(n>.88)ground=G.STONE;}
    else if(id==='campos_dourados'){if(n<cfg.water)ground=G.WATER;else if(n>.82)ground=G.SAND;}
    else if(id==='serras_altas'){if(n<cfg.water)ground=G.WATER;else if(n>.68)ground=G.PATH;}
    else if(id==='tundra_azul'){if(n<cfg.water)ground=G.WATER;else if(n>.82)ground=G.SKY;}
    else if(id==='vulcao_ambar'){if(n<.14)ground=G.SAND;else if(n>.78)ground=G.PATH;}
    else if(id==='costa_conchas'){if(n<cfg.water)ground=G.WATER;else if(n>.76)ground=G.GRASS;}
    else if(id==='minas_eco'){if(n>.65)ground=G.PATH;}
    else if(id==='jardim_lume'){if(n<cfg.water)ground=G.WATER;else if(n>.77)ground=G.STONE;}
    else if(id==='ilhas_nuvem'){if(n<.17&&dist>18)ground=G.SKY;else if(n>.76)ground=G.PATH;}
    if(dist<5)ground=id==='sertao'?G.PATH:(id==='astral'?G.STONE:G.GRASS);
    if(x<2||y<2||x>=m.w-2||y>=m.h-2)ground=['sertao','dunas_cobre','costa_conchas'].includes(id)?G.SAND:id==='ilhas_nuvem'?G.SKY:G.STONE;
    m.ground[i]=ground;
    if(dist>6&&ground!==G.WATER&&ground!==G.SKY){const r=rand();if(['astral','jardim_lume'].includes(id))m.objects[i]=r<cfg.trees?O.CRYSTAL:r<cfg.trees+0.035?O.ROCK:O.FLOWER;else if(dungeon)m.objects[i]=(r<.035&&ground===G.STONE)?O.ROCK:O.NONE;else if(['sertao','dunas_cobre','vulcao_ambar'].includes(id))m.objects[i]=r<0.025?O.CACTUS:r<0.07?O.ROCK:r<0.085?O.FLOWER:O.NONE;else if(['mangue','brejo_sussurros','costa_conchas'].includes(id))m.objects[i]=r<0.08?O.ROOTS:r<0.14?O.TREE:r<0.19?O.BUSH:r<0.23?O.FLOWER:O.NONE;else m.objects[i]=r<cfg.trees?O.TREE:r<cfg.trees+0.025?O.ROCK:r<cfg.trees+0.045?O.BUSH:r<cfg.trees+0.075?O.FLOWER:O.NONE;}
  }
  // Praça de entrada e portal de retorno sempre desimpedidos.
  for(let y=cy-6;y<=cy+7;y++)for(let x=cx-6;x<=cx+7;x++){const i=y*m.w+x;m.objects[i]=O.NONE;if(['mangue','costa_conchas'].includes(id))m.ground[i]=G.SAND;else if(id==='sertao'||id==='dunas_cobre'||id==='minas_eco')m.ground[i]=G.PATH;else if(id==='ilhas_nuvem')m.ground[i]=G.CLOUD;else if(id==='tundra_azul')m.ground[i]=G.CLOUD;}
  // Trilha contínua e sinuosa atravessa os biomas; a variação respeita a praça e o portal.
  if(!dungeon){
    const phase=cfg.seed*.013;
    for(let y=3;y<m.h-3;y++){
      const bend=cx+7*Math.sin(y/13+phase)+3*Math.sin(y/5.7+phase*.6);
      const width=0.72+0.12*Math.sin(y/8+phase);
      for(let x=Math.max(3,Math.floor(bend-width-1));x<=Math.min(m.w-4,Math.ceil(bend+width+1));x++){
        if(Math.abs(x-bend)>width)continue;
        const i=y*m.w+x;if(m.ground[i]===G.WATER)m.ground[i]=G.WOOD;else m.ground[i]=G.PATH;m.objects[i]=O.NONE;
      }
    }
  }
  const px=cx,py=cy-5;m.objects[py*m.w+px]=O.PORTAL;
  if(id==='dungeon_ruinas')m.warps.push({x:px,y:py,to:'sertao',tx:48,ty:43,label:'Voltar ao Sertão'});else if(id==='minas_eco')m.warps.push({x:px,y:py,to:'serras_altas',tx:64,ty:75,label:'Voltar às Serras'});else if(id==='sertao'){m.warps.push({x:px,y:py,to:'overworld',tx:CX,ty:CY+13});m.objects[(py-2)*m.w+px]=O.PORTAL;m.warps.push({x:px,y:py-2,to:'dungeon_ruinas',tx:cx,ty:cy+20,label:'Ruínas do Sol Partido'});}else if(id==='serras_altas'){m.objects[(py-2)*m.w+px]=O.PORTAL;m.warps.push({x:px,y:py-2,to:'minas_eco',tx:cx,ty:cy+20,label:'Minas do Eco'});}else m.warps.push({x:px,y:py,to:'overworld',tx:CX,ty:CY+13,label:'Voltar à Cidade Central'});
  for(const [x,y] of [[cx-4,cy-4],[cx+4,cy-4],[cx-4,cy+4],[cx+4,cy+4]])m.objects[y*m.w+x]=O.TORCH;
  // Spawn limpo em todos os seeds: nenhum arbusto/água pode prender a entrada do mapa.
  const spawnTileX=cx,spawnTileY=cy+20;
  for(let y=spawnTileY-2;y<=spawnTileY+2;y++)for(let x=spawnTileX-2;x<=spawnTileX+2;x++){
    if(x<1||y<1||x>=m.w-1||y>=m.h-1)continue;
    const i=y*m.w+x;m.objects[i]=O.NONE;
    if([G.WATER,G.SKY].includes(m.ground[i]))m.ground[i]=id==='sertao'||id==='dunas_cobre'?G.SAND:id==='ilhas_nuvem'||id==='tundra_azul'?G.CLOUD:G.GRASS;
  }
  m.spawn=center(spawnTileX,spawnTileY);return finish(m);
}
const cache = {};
export const buildMap = id => (cache[id] ??= ({ overworld, house, jail, shop:()=>interior('shop','Mercado do Vilarejo',G.WOOD,O.CHEST),smith:()=>interior('smith','Forja de Graalia',G.STONE,O.TORCH),inn:()=>interior('inn','Pousada do Cruzeiro',G.WOOD,O.FOUNTAIN),stable:()=>interior('stable','Estábulo das Montarias',G.GRASS2,O.TREE),sanctuary:()=>interior('sanctuary','Santuário de Firmeza',G.STONE,O.CRYSTAL),staff:staffIsland, presente:giftIsland, mata:()=>region('mata'),sertao:()=>region('sertao'),mangue:()=>region('mangue'),astral:()=>region('astral'),dungeon_ruinas:()=>region('dungeon_ruinas'),bosque_cinzento:()=>region('bosque_cinzento'),brejo_sussurros:()=>region('brejo_sussurros'),dunas_cobre:()=>region('dunas_cobre'),campos_dourados:()=>region('campos_dourados'),serras_altas:()=>region('serras_altas'),tundra_azul:()=>region('tundra_azul'),vulcao_ambar:()=>region('vulcao_ambar'),costa_conchas:()=>region('costa_conchas'),minas_eco:()=>region('minas_eco'),jardim_lume:()=>region('jardim_lume'),ilhas_nuvem:()=>region('ilhas_nuvem') })[id]?.());
export const tileBlocked = (m, tx, ty) => tx < 0 || ty < 0 || tx >= m.w || ty >= m.h || m.collide[ty * m.w + tx] === 1;
// Hitbox dos pés (10x4 px). (x, y) = centro dos pés do personagem.
export function collides(m, x, y) {
  return [[-5, -4], [5, -4], [-5, 0], [5, 0]].some(([ox, oy]) => tileBlocked(m, Math.floor((x + ox) / TILE), Math.floor((y + oy) / TILE)));
}

