export const BIOMES = {
  overworld:{id:'overworld',name:'Planície de Graalia',subtitle:'Campos, lagoas e estradas antigas',icon:'🏡',color:'#87d66b',level:1},
  mata:{id:'mata',name:'Matas Verdes · Vila dos Guardiões',subtitle:'Copas antigas, pontes e trilhas luminosas',icon:'🌿',color:'#62d581',level:2},
  sertao:{id:'sertao',name:'Castelo da Pedra · Sertão Dourado',subtitle:'Pedreiras, muralhas e ruínas de pedra',icon:'☀️',color:'#e4ad56',level:3},
  mangue:{id:'mangue',name:'Águas Claras · Porto das Marés',subtitle:'Cais, farol e raízes encantadas',icon:'🌙',color:'#6bc4c1',level:4},
  astral:{id:'astral',name:'Reino da Luz · Aruanda',subtitle:'Jardins luminosos e observatórios',icon:'✦',color:'#ba8bff',level:5},
  dungeon_ruinas:{id:'dungeon_ruinas',name:'Ruínas do Sol Partido',subtitle:'Dungeon do Sertão · entrada pelo portal nas Pedras Douradas',icon:'⛏️',color:'#e4a45a',level:6,dungeon:true},
  presente:{id:'presente',name:'Ilha dos Presentes · Evento',subtitle:'Uma ilha secreta com praça, cristais e lembranças de Graalia',icon:'🎁',color:'#ffc86b',level:1,event:true}
};
export const ITEM_ORDER=['pocao','erva','cristal','semente','carne','presente_evento'];
export const ITEMS={
  pocao:{id:'pocao',name:'Poção de cura',icon:'🧪',rarity:'comum',description:'Recupera 35 pontos de vitalidade.',use:'heal',value:35},
  erva:{id:'erva',name:'Erva medicinal',icon:'🌿',rarity:'comum',description:'Um preparado leve que restaura 18 pontos.',use:'heal',value:18},
  cristal:{id:'cristal',name:'Fragmento astral',icon:'💎',rarity:'raro',description:'Cristal usado nas trocas do vilarejo.',use:'trade',value:8},
  semente:{id:'semente',name:'Semente antiga',icon:'🌱',rarity:'incomum',description:'Semente viva, querida pelos guardiões da mata.',use:'trade',value:3},
  carne:{id:'carne',name:'Carne assada',icon:'🍖',rarity:'incomum',description:'Refeição farta. Recupera 25 pontos.',use:'heal',value:25},
  presente_evento:{id:'presente_evento',name:'Lembrança da Ilha',icon:'🎁',rarity:'raro',description:'Presente de boas-vindas entregue uma vez ao descobrir a Ilha dos Presentes.',use:'trade',value:125}
};
export const GEAR={
  espada_madeira:{id:'espada_madeira',name:'Espada de Madeira',icon:'🪵',category:'Armas',slot:'weapon',price:0,attack:0,appearance:0,description:'Uma arma simples para iniciar a jornada.'},
  espada_aco:{id:'espada_aco',name:'Espada de Aço',icon:'⚔️',category:'Armas',slot:'weapon',price:230,attack:3,appearance:1,description:'Lâmina confiável, equilibrada para combate.'},
  espada_ouro:{id:'espada_ouro',name:'Espada Dourada',icon:'✨',category:'Armas',slot:'weapon',price:490,attack:5,appearance:2,description:'Aço polido com guarda dourada.'},
  lamina_jurema:{id:'lamina_jurema',name:'Lâmina da Jurema',icon:'🌿',category:'Armas',slot:'weapon',price:680,attack:6,appearance:3,description:'Fio esmeralda entalhado com folhas antigas.'},
  sabre_aurora:{id:'sabre_aurora',name:'Sabre da Aurora',icon:'🌅',category:'Armas',slot:'weapon',price:920,attack:8,appearance:4,description:'Uma lâmina clara que brilha ao amanhecer.'},
  espada_mare:{id:'espada_mare',name:'Espada das Marés',icon:'🌊',category:'Armas',slot:'weapon',price:1100,attack:9,appearance:5,description:'O fio azul pulsa como água sob a lua.'},
  lamina_estelar:{id:'lamina_estelar',name:'Lâmina Estelar',icon:'🌟',category:'Armas',slot:'weapon',price:1450,attack:11,appearance:6,description:'Fragmentos astrais percorrem o metal.'},
  espada_aruanda:{id:'espada_aruanda',name:'Espada de Aruanda',icon:'🗡️',category:'Armas',slot:'weapon',price:1900,attack:14,appearance:7,description:'Relíquia luminosa forjada para grandes jornadas.'},
  tunica_viajante:{id:'tunica_viajante',name:'Túnica do Viajante',icon:'🧥',category:'Armaduras',slot:'armor',price:0,defense:0,look:{tunic:0},description:'Túnica leve para a primeira trilha.'},
  colete_couro:{id:'colete_couro',name:'Colete de Couro',icon:'🦺',category:'Armaduras',slot:'armor',price:210,defense:1,look:{tunic:7},description:'Proteção flexível para explorar as matas.'},
  couraca_ferro:{id:'couraca_ferro',name:'Couraça de Ferro',icon:'🛡️',category:'Armaduras',slot:'armor',price:620,defense:3,look:{tunic:6},description:'Reduz o impacto de golpes em combate.'},
  manto_luar:{id:'manto_luar',name:'Manto do Luar',icon:'🌙',category:'Armaduras',slot:'armor',price:780,defense:2,look:{tunic:4},description:'Tecido arcano reforçado com fios prateados.'},
  botas_couro:{id:'botas_couro',name:'Botas de Couro',icon:'🥾',category:'Calçados',slot:'boots',price:0,speed:0,description:'Botas firmes para a estrada.'},
  botas_leves:{id:'botas_leves',name:'Botas Leves',icon:'👟',category:'Calçados',slot:'boots',price:320,speed:.045,description:'Aumentam um pouco a velocidade de movimento.'},
  botas_vento:{id:'botas_vento',name:'Botas do Vento',icon:'💨',category:'Calçados',slot:'boots',price:850,speed:.08,description:'Passos rápidos, com um rastro de vento.'},
  amuleto_mata:{id:'amuleto_mata',name:'Amuleto da Mata',icon:'🍃',category:'Amuletos',slot:'amulet',price:390,defense:1,description:'Um pequeno amuleto protetor.'},
  amuleto_luz:{id:'amuleto_luz',name:'Amuleto de Luz',icon:'🔆',category:'Amuletos',slot:'amulet',price:900,attack:2,defense:1,description:'Equilibra firmeza e poder de ataque.'}
};
export const MOUNTS={
  jaguatirica:{id:'jaguatirica',name:'Jaguatirica da Mata',icon:'🐆',color:'#d68d52',speed:1.62,stamina:82,handling:94,price:0,terrain:'Mata',description:'Ágil entre as árvores, com ótima resposta nas curvas.'},
  lobo:{id:'lobo',name:'Lobo de Graalia',icon:'🐺',color:'#b8c7de',speed:1.78,stamina:76,handling:82,price:620,terrain:'Campos e estradas',description:'Companheiro veloz, ideal para percorrer longas estradas.'},
  capivara:{id:'capivara',name:'Capivara do Mangue',icon:'🦫',color:'#bd966d',speed:1.5,stamina:98,handling:72,price:480,terrain:'Mangue e margens',description:'Firme e resistente, atravessa com tranquilidade as rotas alagadas.'}
};
export const MONSTERS={
  loboSombrio:{id:'loboSombrio',name:'Lobo da Neblina',icon:'🐺',color:'#b9c7df',hp:48,damage:7,speed:28,aggro:145,range:22,xp:12,drop:'carne',biomes:['overworld','mata']},
  onca:{id:'onca',name:'Onça das Folhas',icon:'🐆',color:'#e6aa53',hp:72,damage:10,speed:34,aggro:170,range:24,xp:22,drop:'semente',biomes:['mata','mangue']},
  tatu:{id:'tatu',name:'Tatu de Pedra',icon:'🛡️',color:'#a9a39a',hp:95,damage:6,speed:18,aggro:110,range:20,xp:18,drop:'erva',biomes:['sertao']},
  saci:{id:'saci',name:'Saci da Bruma',icon:'🌀',color:'#d49cff',hp:58,damage:9,speed:31,aggro:150,range:22,xp:26,drop:'cristal',biomes:['astral','mangue']},
  loboRei:{id:'loboRei',name:'Lobo-Rei de Graalia',icon:'🐺',color:'#ffd57a',hp:900,damage:25,speed:36,aggro:260,range:38,xp:260,drop:'presente_evento',boss:true,biomes:['overworld']},
  guardiaoRaizes:{id:'guardiaoRaizes',name:'Guardião das Raízes Antigas',icon:'🌳',color:'#8ff0a0',hp:1200,damage:28,speed:24,aggro:280,range:42,xp:340,drop:'semente',boss:true,biomes:['mata']},
  serpenteSol:{id:'serpenteSol',name:'Serpente do Sol Partido',icon:'🐉',color:'#ffb45f',hp:1450,damage:32,speed:30,aggro:290,range:44,xp:390,drop:'cristal',boss:true,biomes:['sertao']},
  leviataMare:{id:'leviataMare',name:'Leviatã das Marés',icon:'🐋',color:'#80e8f2',hp:1600,damage:30,speed:26,aggro:300,range:46,xp:420,drop:'erva',boss:true,biomes:['mangue']},
  sentinelaAstral:{id:'sentinelaAstral',name:'Sentinela Astral',icon:'🌌',color:'#d1a5ff',hp:1750,damage:34,speed:32,aggro:310,range:48,xp:480,drop:'presente_evento',boss:true,biomes:['astral']},
  sombraRuinas:{id:'sombraRuinas',name:'Sentinela das Ruínas',icon:'🗿',color:'#dca96b',hp:82,damage:12,speed:22,aggro:125,range:24,xp:36,drop:'cristal',biomes:['dungeon_ruinas']},
  guardiaoRuinas:{id:'guardiaoRuinas',name:'Guardião do Sol Partido',icon:'☀️',color:'#ffd07a',hp:2400,damage:38,speed:22,aggro:240,range:40,xp:650,drop:'cristal',boss:true,biomes:['dungeon_ruinas']}
};

