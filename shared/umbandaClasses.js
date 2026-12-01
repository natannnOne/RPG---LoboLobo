/** Arquétipos de fantasia inspirados com respeito em forças e imagens da Umbanda. */
export const CLASS_ORDER = ['caboclo', 'exu', 'pombaGira', 'pretoVelho'];
export const CLASSES = {
  caboclo: { id:'caboclo', name:'Guardião das Matas', archetype:'Caboclo', icon:'🏹', color:'#72d875', palette:['#72d875','#c9f28a','#397d55'], aura:'leaf', passive:'Fôlego da Mata', passiveText:'Mais velocidade nas matas e regeneração gradual.', skills:{
    Q:{name:'Flecha da Mata',tip:'Projétil veloz que causa dano e lentidão.',cooldown:1800,color:'#76e879',type:'shot',damage:18,range:210}, E:{name:'Salto do Caçador',tip:'Avanço ágil na direção escolhida.',cooldown:5000,color:'#a5ef91',type:'dash',range:92}, R:{name:'Rajada das Folhas',tip:'Leque de lâminas naturais à frente.',cooldown:6500,color:'#5fd16e',type:'cone',damage:12,range:100}, F:{name:'Chamado da Jurema',tip:'Círculo que fortalece aliados e repele inimigos.',cooldown:22000,color:'#c0f28e',type:'zone',damage:10,heal:8,range:112,duration:6000}}
  },
  exu:{id:'exu',name:'Mestre das Encruzilhadas',archetype:'Exu',icon:'🔥',color:'#f0a52e',palette:['#f0a52e','#ef493f','#542725'],aura:'ember',passive:'Olho da Encruza',passiveText:'Golpes certeiros reduzem levemente as recargas.',skills:{
    Q:{name:'Faísca da Encruza',tip:'Esfera rubro-dourada com impacto.',cooldown:1700,color:'#f6a831',type:'shot',damage:19,range:190},E:{name:'Passo da Sombra',tip:'Deslocamento curto com evasão breve.',cooldown:5400,color:'#bb7c35',type:'dash',range:112},R:{name:'Redemoinho de Brasa',tip:'Giro ígneo que atinge alvos próximos.',cooldown:7000,color:'#f06a32',type:'circle',damage:15,range:76},F:{name:'Corte da Encruzilhada',tip:'Feixe à frente que enfraquece inimigos.',cooldown:23000,color:'#ffc04d',type:'line',damage:34,range:175,duration:750}}
  },
  pombaGira:{id:'pombaGira',name:'Dama da Noite e do Mistério',archetype:'Pomba Gira',icon:'🌹',color:'#f05b82',palette:['#f05b82','#ffba6c','#842a58'],aura:'rose',passive:'Passos de Veludo',passiveText:'Mais esquiva e rastros carmesins ao se mover.',skills:{
    Q:{name:'Leque de Rosas e Brasas',tip:'Leque carmesim de curto alcance.',cooldown:1900,color:'#fa6188',type:'cone',damage:14,range:122},E:{name:'Giro Encantado',tip:'Giro que repele e remove lentidão.',cooldown:5600,color:'#ffb36e',type:'circle',damage:5,range:66},R:{name:'Miragem Carmesim',tip:'Avanço ilusório que fere no destino.',cooldown:6800,color:'#ed477a',type:'dashHit',damage:21,range:104},F:{name:'Dança das Chamas',tip:'Círculo de fogo que reduz a defesa.',cooldown:24000,color:'#ff6e78',type:'zone',damage:12,range:110,duration:5800}}
  },
  pretoVelho:{id:'pretoVelho',name:'Sábio das Águas e Curas',archetype:'Preto Velho',icon:'✨',color:'#a8dfff',palette:['#f1f5ff','#91d8f5','#9b8bd0'],aura:'moon',passive:'Paz do Cruzeiro',passiveText:'Recebe curas melhores e reduz dano ao caminhar devagar.',skills:{
    Q:{name:'Pulso de Luz',tip:'Cura aliados próximos e repele ameaças.',cooldown:5000,color:'#bcecff',type:'heal',heal:18,range:72},E:{name:'Passo Sereno',tip:'Avanço breve com escudo protetor.',cooldown:7000,color:'#d8f4ff',type:'shield',range:72,shield:24,duration:4500},R:{name:'Bruma da Calma',tip:'Névoa que desacelera inimigos.',cooldown:9500,color:'#9bbaf5',type:'zone',damage:3,range:106,duration:5200},F:{name:'Bênção da Luz',tip:'Pulso amplo que restaura aliados.',cooldown:24000,color:'#e9f7ff',type:'heal',heal:36,range:156}}
  }
};
export const DEFAULT_CLASS = 'caboclo';
export const getClass = id => CLASSES[id] || CLASSES[DEFAULT_CLASS];

// Manifestações autorais de fantasia com mecânicas equilibradas herdadas dos quatro arquétipos.
// A inspiração trata Orixás e linhas de guias com dignidade; não representa práticas rituais.
const MANIFESTATIONS = [
  ['oxala','Oxalá','Orixá · Luz, paz e criação','🤍','#e9efff','pretoVelho','Sabedoria Serena',['Pulso da Paz','Passo da Luz','Raio Sereno','Bênção Maior']],
  ['ogum','Ogum','Orixá · Caminhos, aço e coragem','⚔️','#5689e8','exu','Firmeza dos Caminhos',['Corte Abre-Caminhos','Investida do Guerreiro','Escudo de Aço','Fúria de Ogum']],
  ['oxossi','Oxóssi','Orixá · Matas e fartura','🏹','#48b873','caboclo','Precisão da Mata',['Flecha da Mata','Salto do Caçador','Chuva de Folhas','Chamado da Floresta']],
  ['iansa','Iansã / Oyá','Orixá · Ventos e tempestades','🌪️','#ed785d','pombaGira','Passos do Vendaval',['Rajada de Vento','Passo do Raio','Vendaval Cortante','Tempestade de Oyá']],
  ['xango','Xangô','Orixá · Justiça e pedreiras','⚡','#bf7852','exu','Equilíbrio da Justiça',['Martelo da Justiça','Tremor da Pedreira','Barreira de Pedra','Julgamento do Trovão']],
  ['iemanja','Iemanjá','Orixá · Marés e acolhimento','🌊','#77c9ef','pretoVelho','Acolhimento das Marés',['Onda do Mar','Correnteza Suave','Bolha das Águas','Maré de Iemanjá']],
  ['nana','Nanã','Orixá · Sabedoria ancestral','🌙','#a98bd5','pretoVelho','Paciência Ancestral',['Toque Ancestral','Névoa da Paciência','Terra Fértil','Sabedoria de Nanã']],
  ['marinheiro','Marinheiros','Guia · Equilíbrio das ondas','⚓','#70c9d1','pretoVelho','Equilíbrio das Ondas',['Onda de Proa','Passo da Maré','Bruma Salina','Maré Serena']],
  ['baiano','Baianos','Guia · Ginga e alegria','☀️','#e6ad4a','pombaGira','Ginga Valente',['Poeira Dourada','Esquiva da Ginga','Roda Vibrante','Festa do Sertão']],
  ['boiadeiro','Boiadeiros','Guia · Firmeza e campina','🐂','#b98754','caboclo','Firmeza da Campina',['Laço do Horizonte','Investida da Campina','Roda de Boiadeiro','Brado Protetor']],
  ['ere','Erês / Crianças','Guia · Leveza e alegria','🪁','#f3a6d2','caboclo','Leveza Brincante',['Brilho de Alegria','Salto Ligeiro','Chuva de Estrelas','Roda de Luz']],
];
// Variações reais de alcance, formato e função. Os tipos são resolvidos pelo servidor,
// para que cada manifestação tenha leitura própria sem confiar na simulação do cliente.
const VARIANTS={
  oxala:['heal','shield','line','heal'],ogum:['line','dashHit','shield','circle'],oxossi:['shot','dash','cone','zone'],
  iansa:['shot','dash','circle','zone'],xango:['line','dashHit','shield','line'],iemanja:['cone','shield','zone','heal'],
  nana:['shot','dash','zone','heal'],marinheiro:['cone','dash','zone','heal'],baiano:['shot','dashHit','circle','zone'],
  boiadeiro:['shot','dash','cone','circle'],ere:['shot','dash','cone','heal']
};
for(const [id,name,archetype,icon,color,base,passive,skillNames] of MANIFESTATIONS){
  const template=CLASSES[base];
  const types=VARIANTS[id];
  CLASSES[id]={...template,id,name,archetype,family:base,icon,color,palette:[color,'#fff0c2','#55456f'],aura:base==='caboclo'?'leaf':base==='pretoVelho'?'moon':base==='pombaGira'?'rose':'ember',passive,passiveText:`Afinidade de fantasia com ${archetype.toLowerCase()}, equilibrada pela mecânica de ${template.name}.`,skills:Object.fromEntries(Object.entries(template.skills).map(([key,skill],i)=>{const type=types[i];return[key,{...skill,name:skillNames[i],color,type,damage:['shot','dashHit','cone','circle','zone','line'].includes(type)?(skill.damage||14):skill.damage,heal:type==='heal'?(skill.heal||20):skill.heal,shield:type==='shield'?(skill.shield||20):skill.shield}]}))};
  CLASS_ORDER.push(id);
}

