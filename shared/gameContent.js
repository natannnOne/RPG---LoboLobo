export const BIOMES = {
  overworld:{id:'overworld',name:'Planície de Graalia',subtitle:'Campos, lagoas e estradas antigas',icon:'🏡',color:'#87d66b',level:1,pvp:true},
  mata:{id:'mata',name:'Matas Verdes · Vila dos Guardiões',subtitle:'Copas antigas, pontes e trilhas luminosas',icon:'🌿',color:'#62d581',level:2,pvp:true},
  sertao:{id:'sertao',name:'Castelo da Pedra · Sertão Dourado',subtitle:'Pedreiras, muralhas e ruínas de pedra',icon:'☀️',color:'#e4ad56',level:3,pvp:true},
  mangue:{id:'mangue',name:'Águas Claras · Porto das Marés',subtitle:'Cais, farol e raízes encantadas',icon:'🌙',color:'#6bc4c1',level:4,pvp:true},
  astral:{id:'astral',name:'Reino da Luz · Aruanda',subtitle:'Jardins luminosos e observatórios',icon:'✦',color:'#ba8bff',level:5,pvp:true},
  dungeon_ruinas:{id:'dungeon_ruinas',name:'Ruínas do Sol Partido',subtitle:'Dungeon do Sertão · entrada pelo portal nas Pedras Douradas',icon:'⛏️',color:'#e4a45a',level:6,dungeon:true,pvp:true},
  bosque_cinzento:{id:'bosque_cinzento',name:'Bosque de Brumafria',subtitle:'Bosque temperado, lagos rasos e ruínas cobertas de musgo',icon:'🍂',color:'#a7c777',level:2,pvp:true},
  brejo_sussurros:{id:'brejo_sussurros',name:'Brejo dos Sussurros',subtitle:'Passarelas de madeira, água escura e luzes errantes',icon:'🪷',color:'#6dbea0',level:3,pvp:true},
  dunas_cobre:{id:'dunas_cobre',name:'Dunas de Cobre',subtitle:'Mar de areia, cânions e oásis escondidos',icon:'🏜️',color:'#e6a75c',level:4,pvp:true},
  campos_dourados:{id:'campos_dourados',name:'Campos do Horizonte',subtitle:'Savana aberta entre acácias, pedras e rios',icon:'🌾',color:'#d7bd67',level:3,pvp:true},
  serras_altas:{id:'serras_altas',name:'Serras do Trovão',subtitle:'Passos rochosos, pontes suspensas e vento forte',icon:'⛰️',color:'#a9bdd0',level:5,pvp:true},
  tundra_azul:{id:'tundra_azul',name:'Tundra das Lanternas',subtitle:'Neve azulada, pinheiros e cavernas de gelo',icon:'❄️',color:'#9bd7ed',level:6,pvp:true},
  vulcao_ambar:{id:'vulcao_ambar',name:'Caldeira Âmbar',subtitle:'Basalto quente, cinza vulcânica e rios de lava',icon:'🌋',color:'#f18b55',level:7,pvp:true},
  costa_conchas:{id:'costa_conchas',name:'Costa das Conchas',subtitle:'Praias, arrecifes, coqueirais e enseadas tranquilas',icon:'🐚',color:'#6fc6d2',level:2,pvp:true},
  minas_eco:{id:'minas_eco',name:'Minas do Eco',subtitle:'Galerias antigas, cristais e veios de minério',icon:'🪨',color:'#aa9fc8',level:5,dungeon:true,pvp:true},
  jardim_lume:{id:'jardim_lume',name:'Jardim do Lume',subtitle:'Floresta encantada de cogumelos e flores luminosas',icon:'🍄',color:'#bb94e8',level:6,pvp:true},
  ilhas_nuvem:{id:'ilhas_nuvem',name:'Arquipélago das Nuvens',subtitle:'Ilhas suspensas, pontes de pedra e jardins celestes',icon:'☁️',color:'#bad8ff',level:7,pvp:true},
  presente:{id:'presente',name:'Ilha dos Presentes · Evento',subtitle:'Uma ilha secreta com praça, cristais e lembranças de Graalia',icon:'🎁',color:'#ffc86b',level:1,event:true,pvp:false}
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
  ,corujaBruma:{id:'corujaBruma',name:'Coruja da Bruma',icon:'🦉',color:'#c9d6a7',hp:68,damage:9,speed:25,aggro:140,range:22,xp:28,drop:'erva',biomes:['bosque_cinzento','jardim_lume']}
  ,lodoBrejo:{id:'lodoBrejo',name:'Lodo Errante',icon:'🟢',color:'#8ac69c',hp:82,damage:10,speed:18,aggro:130,range:20,xp:31,drop:'erva',biomes:['brejo_sussurros']}
  ,raposaCobre:{id:'raposaCobre',name:'Raposa das Dunas',icon:'🦊',color:'#e6a25f',hp:74,damage:11,speed:36,aggro:175,range:23,xp:34,drop:'carne',biomes:['dunas_cobre','campos_dourados']}
  ,grifoSerra:{id:'grifoSerra',name:'Grifo das Serras',icon:'🦅',color:'#bdc7d0',hp:110,damage:15,speed:32,aggro:185,range:27,xp:52,drop:'cristal',biomes:['serras_altas','ilhas_nuvem']}
  ,linceGelo:{id:'linceGelo',name:'Lince da Geada',icon:'🐈',color:'#bce9f7',hp:105,damage:14,speed:35,aggro:180,range:24,xp:48,drop:'carne',biomes:['tundra_azul']}
  ,salamandraCinza:{id:'salamandraCinza',name:'Salamandra de Cinza',icon:'🦎',color:'#f08e62',hp:125,damage:16,speed:27,aggro:165,range:23,xp:57,drop:'cristal',biomes:['vulcao_ambar','minas_eco']}
  ,caranguejoConcha:{id:'caranguejoConcha',name:'Caranguejo de Concha',icon:'🦀',color:'#efa277',hp:94,damage:12,speed:20,aggro:130,range:21,xp:36,drop:'cristal',biomes:['costa_conchas']}
  ,cervoLume:{id:'cervoLume',name:'Cervo do Lume',icon:'🦌',color:'#d8c0ef',hp:130,damage:17,speed:33,aggro:190,range:25,xp:62,drop:'semente',biomes:['jardim_lume']}
  ,ancestralBosque:{id:'ancestralBosque',name:'Ancião de Brumafria',icon:'🌳',color:'#bdd889',hp:1900,damage:32,speed:24,aggro:260,range:40,xp:560,drop:'semente',boss:true,biomes:['bosque_cinzento']}
  ,rainhaBrejo:{id:'rainhaBrejo',name:'Rainha das Águas Paradas',icon:'🪷',color:'#9be0bf',hp:2100,damage:35,speed:22,aggro:265,range:42,xp:610,drop:'cristal',boss:true,biomes:['brejo_sussurros']}
  ,colossoDuna:{id:'colossoDuna',name:'Colosso de Cobre',icon:'🦂',color:'#e4a66c',hp:2300,damage:37,speed:25,aggro:275,range:43,xp:660,drop:'cristal',boss:true,biomes:['dunas_cobre']}
  ,touroHorizonte:{id:'touroHorizonte',name:'Touro do Horizonte',icon:'🐂',color:'#dfc16f',hp:2250,damage:36,speed:30,aggro:270,range:42,xp:640,drop:'carne',boss:true,biomes:['campos_dourados']}
  ,serpeTrovão:{id:'serpeTrovão',name:'Serpe do Trovão',icon:'🐉',color:'#adc9db',hp:2500,damage:40,speed:26,aggro:280,range:45,xp:700,drop:'cristal',boss:true,biomes:['serras_altas']}
  ,ursoAzul:{id:'ursoAzul',name:'Urso das Lanternas',icon:'🐻‍❄️',color:'#c8eff8',hp:2600,damage:41,speed:25,aggro:280,range:43,xp:730,drop:'carne',boss:true,biomes:['tundra_azul']}
  ,dragoCaldeira:{id:'dragoCaldeira',name:'Drago da Caldeira',icon:'🐲',color:'#ff9d64',hp:2850,damage:44,speed:28,aggro:290,range:46,xp:780,drop:'cristal',boss:true,biomes:['vulcao_ambar']}
  ,leviataConchas:{id:'leviataConchas',name:'Leviatã das Conchas',icon:'🐋',color:'#91dbe1',hp:2200,damage:36,speed:23,aggro:270,range:42,xp:640,drop:'erva',boss:true,biomes:['costa_conchas']}
  ,guardiaoMinas:{id:'guardiaoMinas',name:'Guardião das Minas do Eco',icon:'🗿',color:'#c8bddd',hp:2450,damage:39,speed:21,aggro:275,range:43,xp:690,drop:'cristal',boss:true,biomes:['minas_eco']}
  ,maeLume:{id:'maeLume',name:'Mãe das Flores de Luz',icon:'🌺',color:'#e2c0f5',hp:2600,damage:40,speed:27,aggro:280,range:43,xp:740,drop:'semente',boss:true,biomes:['jardim_lume']}
  ,reiNuvens:{id:'reiNuvens',name:'Rei do Arquipélago',icon:'🦅',color:'#d2e5ff',hp:2900,damage:45,speed:31,aggro:295,range:47,xp:800,drop:'cristal',boss:true,biomes:['ilhas_nuvem']}
};

