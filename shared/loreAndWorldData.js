import { GEAR } from './gameContent.js';
/** Conteúdo de mundo: fantasia autoral inspirada com reverência em natureza, axé e tradições. */
export const CHRONICLE = {
  title: 'Crônicas do Axé e do Lobo',
  chapters: [
    { title: 'A primeira luz', text: 'Antes das estradas, o Axé já pulsava entre céu, terra e água: força de vida, criação e movimento. Onde seu sopro tocava, nasciam rios, matas e caminhos. As tradições que inspiram este mundo são tratadas com respeito; os reinos e personagens são fantasia autoral, não representação de ritos.' },
    { title: 'Os reinos em harmonia', text: 'A Cidade Central LokoLobo cresceu ao redor de uma fonte antiga. Ao norte, Aruanda ergueu torres de luz; a Mata da Jurema protege trilhas vivas; o Porto das Marés acolhe navegantes; as Pedreiras guardam a memória da terra; e a Encruzilhada conecta todas as jornadas.' },
    { title: 'Guardiões e desequilíbrio', text: 'Forças da natureza e guias sábios inspiram arquétipos que aconselham os viajantes. Uma névoa de egoísmo tenta apagar os marcos de Axé. Cada missão de cuidado, descoberta e coragem restaura um pouco da harmonia — sem transformar a fé viva em caricatura ou fantasia de culto.' },
  ],
};
export const REALMS = [
  { id:'overworld', name:'Cidade Central LokoLobo', icon:'🏘️', color:'#f2c66d', description:'Praça da fonte, estátua do Lobo, mural de jornadas e mercado.' },
  { id:'astral', name:'Reino da Luz · Aruanda', icon:'✨', color:'#e8e5ff', description:'Jardins luminosos e observatórios de sabedoria.' },
  { id:'mata', name:'Matas Verdes · Vila dos Guardiões', icon:'🌿', color:'#64d77c', description:'Pontes de madeira, árvores antigas e oficina de ervas.' },
  { id:'mangue', name:'Águas Claras · Porto das Marés', icon:'🌊', color:'#72d4dd', description:'Cais, farol e canais de raízes acolhedoras.' },
  { id:'sertao', name:'Castelo da Pedra · Sertão Dourado', icon:'⛰️', color:'#e5ad68', description:'Pedreiras, muralhas e arena de desafios.' },
  { id:'encruzilhada', name:'Encruzilhada dos Reinos', icon:'🧭', color:'#e6a465', description:'Mercado e caminhos que ligam as regiões.' },
];
export const QUESTS = {
  eco_da_mata:{ id:'eco_da_mata', name:'Ecos da Mata', giver:'Mestra Jurema', description:'Derrote guardiões da névoa para devolver vitalidade às trilhas.', objective:'Derrote 3 monstros', target:'kill', count:3, daily:true, reward:{axe:90,xp:45,item:'semente',amount:2}, realm:'mata' },
  porto_seguro:{ id:'porto_seguro', name:'Um Porto Seguro', giver:'Faroleira Iara', description:'Ajude a proteger os viajantes do Porto das Marés.', objective:'Derrote 2 monstros', target:'kill', count:2, daily:true, reward:{axe:75,xp:35,item:'erva',amount:2}, realm:'mangue' },
  pedras_memoria:{ id:'pedras_memoria', name:'Memória das Pedras', giver:'Guardião do Castelo', description:'Explore o Sertão Dourado e vença seus desafios.', objective:'Derrote 4 monstros', target:'kill', count:4, reward:{axe:140,xp:70,item:'cristal',amount:1}, realm:'sertao' },
  ervas_ancestrais:{id:'ervas_ancestrais',name:'Colheita Consciente',giver:'Herborista Dandara',description:'Recolha recursos naturais espalhados com cuidado pelas regiões.',objective:'Recolha 3 recursos',target:'gather',count:3,daily:true,reward:{axe:85,xp:40,item:'erva',amount:2},realm:'mata'},
  novos_caminhos:{ id:'novos_caminhos', name:'Novos Caminhos', giver:'Cartógrafa Luma', description:'Visite um reino além da Cidade Central.', objective:'Viaje para outro reino', target:'travel', count:1, reward:{axe:50,xp:25,item:'pocao',amount:1}, realm:'overworld' },
  trilha_boiadeiro:{id:'trilha_boiadeiro',name:'Trilha da Campina',giver:'Boiadeiro Bento',description:'Recolha recursos nas trilhas e ajude a manter os caminhos seguros para todos.',objective:'Recolha 3 recursos',target:'gather',count:3,reward:{axe:110,xp:55,item:'semente',amount:2,classId:'boiadeiro'},realm:'overworld'},
};
export const QUEST_ORDER=Object.keys(QUESTS);
export const SHOP_CATALOG = [
  { id:'pocao', name:'Poção de cura', icon:'🧪', category:'Suprimentos', price:25, kind:'item' },
  { id:'erva', name:'Erva medicinal', icon:'🌿', category:'Suprimentos', price:14, kind:'item' },
  { id:'cristal', name:'Fragmento astral', icon:'💎', category:'Materiais', price:55, kind:'item' },
  { id:'semente', name:'Semente antiga', icon:'🌱', category:'Materiais', price:20, kind:'item' },
  { id:'hat_mago', name:'Chapéu das Estrelas', icon:'🧙', category:'Chapéus', price:180, kind:'hat', appearance:4 },
  { id:'hat_coroa', name:'Coroa de Aruanda', icon:'👑', category:'Chapéus', price:450, kind:'hat', appearance:5 },
  { id:'hat_bone', name:'Boné do Viajante', icon:'🧢', category:'Chapéus', price:90, kind:'hat', appearance:6 },
  { id:'shield_mare',name:'Broquel das Marés',icon:'🛡️',category:'Acessórios',price:220,kind:'shield',appearance:3 },
  { id:'shield_aruanda',name:'Escudo de Aruanda',icon:'✨',category:'Acessórios',price:360,kind:'shield',appearance:4 },
];
for(const item of Object.values(GEAR))if(item.price>0)SHOP_CATALOG.push({id:`gear_${item.id}`,name:item.name,icon:item.icon,category:item.category,price:item.price,kind:'gear',gearId:item.id,description:item.description});
export const MANIFESTATIONS = [
  { id:'oxala',name:'Oxalá',line:'Orixá · Luz, paz e criação',color:'#e9efff',element:'luz serena',classId:'pretoVelho' },
  { id:'ogum',name:'Ogum',line:'Orixá · Caminhos, aço e coragem',color:'#5689e8',element:'faíscas de aço',classId:'exu' },
  { id:'oxossi',name:'Oxóssi',line:'Orixá · Matas e fartura',color:'#48b873',element:'folhas e floresta',classId:'caboclo' },
  { id:'iansa',name:'Iansã / Oyá',line:'Orixá · Ventos e tempestades',color:'#ed785d',element:'vento e raios',classId:'pombaGira' },
  { id:'xango',name:'Xangô',line:'Orixá · Justiça e pedreiras',color:'#bf7852',element:'pedra e trovão',classId:'exu' },
  { id:'iemanja',name:'Iemanjá',line:'Orixá · Marés e acolhimento',color:'#77c9ef',element:'ondas e espuma',classId:'pretoVelho' },
  { id:'nana',name:'Nanã',line:'Orixá · Sabedoria ancestral',color:'#a98bd5',element:'névoa ancestral',classId:'pretoVelho' },
  { id:'marinheiro',name:'Marinheiros',line:'Guia · Equilíbrio das ondas',color:'#70c9d1',element:'maresia',classId:'pretoVelho' },
  { id:'baiano',name:'Baianos',line:'Guia · Ginga e alegria',color:'#e6ad4a',element:'poeira dourada',classId:'pombaGira' },
  { id:'boiadeiro',name:'Boiadeiros',line:'Guia · Firmeza e campina',color:'#b98754',element:'terra e campina',classId:'caboclo' },
  { id:'ere',name:'Erês / Crianças',line:'Guia · Leveza e alegria',color:'#f3a6d2',element:'brilhos coloridos',classId:'caboclo' },
];
for(const [index,form] of MANIFESTATIONS.entries())SHOP_CATALOG.push({id:`class_${form.id}`,name:`Manifestação · ${form.name}`,icon:'✦',category:'Manifestações',price:220+index*35,kind:'class',classId:form.classId,description:`Arquétipo de fantasia · ${form.line}`});

