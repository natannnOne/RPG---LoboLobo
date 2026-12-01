/** NPCs autorais de Graalia. A figura do Boiadeiro é um guia fictício tratado com respeito. */
export const NPCS = {
  bento:{id:'bento',name:'Boiadeiro Bento',title:'Guia da Campina',map:'overworld',x:64,y:73,questId:'trilha_boiadeiro',icon:'🐂',color:'#d8a65a',look:{skin:'#b9784e',coat:'#70452f',hat:'#51382b',accent:'#e4bf73',hair:'#30251f'},greeting:'Saravá, viajante. Sou Bento, guia boiadeiro desta campina. Posso orientar sua jornada com firmeza e cuidado.'},
  luma:{id:'luma',name:'Luma',title:'Cartógrafa dos Reinos',map:'overworld',x:70,y:69,questId:'novos_caminhos',icon:'🧭',color:'#78d6e8',look:{skin:'#d89870',coat:'#356b75',hat:'#e9c76e',accent:'#a9f0df',hair:'#523748'},greeting:'Olá! Mapeio trilhas e portais. Se quiser, posso indicar um reino seguro para conhecer.'},
  ferreiro:{id:'ferreiro',name:'Mestre Aço',title:'Ferreiro da Cidade',map:'overworld',x:58,y:58,questId:null,icon:'⚒️',color:'#f0a16b',look:{skin:'#d09367',coat:'#52505a',hat:'#433944',accent:'#efa447',hair:'#342b2c'},greeting:'Bem-vindo à forja. Cuide bem do seu equipamento antes de seguir viagem; cada região traz seus próprios desafios.'},
  jurema:{id:'jurema',name:'Mestra Jurema',title:'Guardiã das Matas',map:'mata',x:52,y:48,questId:'eco_da_mata',icon:'🌿',color:'#7fe08e',look:{skin:'#9a6047',coat:'#316b48',hat:'#25513a',accent:'#a8da72',hair:'#272d25'},greeting:'A mata floresce quando caminhamos com atenção. Posso pedir sua ajuda para proteger as trilhas.'},
  dandara:{id:'dandara',name:'Dandara',title:'Herborista',map:'mata',x:44,y:48,questId:'ervas_ancestrais',icon:'🌱',color:'#b7e27b',look:{skin:'#764b3d',coat:'#875340',hat:'#e4c27a',accent:'#90c970',hair:'#292423'},greeting:'Olá, viajante. Colher com cuidado mantém a mata viva. Tenho uma pequena tarefa de coleta.'},
  iara:{id:'iara',name:'Iara',title:'Faroleira do Porto',map:'mangue',x:50,y:48,questId:'porto_seguro',icon:'🌊',color:'#77d9ea',look:{skin:'#c7866b',coat:'#39718c',hat:'#356078',accent:'#b6edee',hair:'#38304a'},greeting:'Boas-vindas ao Porto das Marés. Posso precisar de ajuda para manter as rotas tranquilas.'},
  guardiao:{id:'guardiao',name:'Guardião das Pedras',title:'Sentinela do Sertão',map:'sertao',x:50,y:48,questId:'pedras_memoria',icon:'⛰️',color:'#e6b36f',look:{skin:'#97644a',coat:'#795139',hat:'#4e3b2d',accent:'#d7b678',hair:'#342b25'},greeting:'A pedra guarda a memória dos caminhos. Aceita um desafio para provar sua coragem e paciência?'},
};

export const NPC_ORDER=Object.keys(NPCS);

