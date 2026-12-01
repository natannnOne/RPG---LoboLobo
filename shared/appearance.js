// Paletas e validação do Paper Doll (usado por servidor e cliente)
export const SKINS  = ['#f8d0a8', '#e8b080', '#c48858', '#8a5a38', '#5a3a24'];
export const HAIRS  = ['#3a2410', '#7a4a20', '#d8a030', '#e8e0c0', '#c03030', '#2a50c0', '#30a050', '#a040c0'];
export const TUNICS = ['#38a838', '#3868d0', '#d03838', '#d0a030', '#8838c0', '#e8e8e8', '#303030', '#e07830'];
export const HATS   = ['Nenhum', 'Boné', 'Mago', 'Coroa', 'Chapéu das Estrelas', 'Coroa de Aruanda', 'Boné do Viajante'];
export const SWORDS = ['Madeira', 'Aço', 'Ouro', 'Lâmina da Jurema', 'Sabre da Aurora', 'Espada das Marés', 'Lâmina Estelar', 'Espada de Aruanda'];
export const SHIELDS = ['Nenhum', 'Madeira', 'Ferro', 'Broquel das Marés', 'Escudo de Aruanda'];
// Trajes cosméticos autorais inspirados nas paletas de fantasia já usadas pelos arquétipos.
export const ORIXA_SKINS = {
  oxala:{name:'Oxalá',icon:'🤍',caption:'Paz e criação',color:'#e9efff',appearance:{skin:0,hair:3,tunic:5,sword:4,outfit:0,orixaSkin:'oxala'}},
  ogum:{name:'Ogum',icon:'⚔️',caption:'Caminhos e coragem',color:'#5689e8',appearance:{skin:2,hair:0,tunic:1,sword:1,outfit:0,orixaSkin:'ogum'}},
  oxossi:{name:'Oxóssi',icon:'🏹',caption:'Matas e fartura',color:'#48b873',appearance:{skin:1,hair:0,tunic:0,sword:3,outfit:0,orixaSkin:'oxossi'}},
  iansa:{name:'Iansã / Oyá',icon:'🌪️',caption:'Ventos e tempestades',color:'#ed785d',appearance:{skin:0,hair:4,tunic:2,sword:2,outfit:0,orixaSkin:'iansa'}},
  xango:{name:'Xangô',icon:'⚡',caption:'Justiça e pedreiras',color:'#bf7852',appearance:{skin:2,hair:0,tunic:2,sword:2,outfit:0,orixaSkin:'xango'}},
  iemanja:{name:'Iemanjá',icon:'🌊',caption:'Marés e acolhimento',color:'#77c9ef',appearance:{skin:0,hair:3,tunic:5,sword:5,outfit:0,orixaSkin:'iemanja'}},
  nana:{name:'Nanã',icon:'🌙',caption:'Sabedoria ancestral',color:'#a98bd5',appearance:{skin:3,hair:3,tunic:4,sword:6,outfit:0,orixaSkin:'nana'}},
};
export const LIMITS = { skin: SKINS.length, hair: HAIRS.length, tunic: TUNICS.length, hat: HATS.length, sword: SWORDS.length, shield: SHIELDS.length };
export const defaultAppearance = () => ({ skin: 0, hair: 0, tunic: 0, hat: 0, sword: 1, shield: 1, outfit: 0, orixaSkin: null });
export const randomAppearance = () => Object.fromEntries(Object.entries(LIMITS).map(([k, n]) => [k, Math.floor(Math.random() * n)]));
export function normalizeAppearance(a = {}) {
  const d = defaultAppearance(), out = {};
  for (const k in LIMITS) out[k] = Number.isInteger(a[k]) && a[k] >= 0 && a[k] < LIMITS[k] ? a[k] : d[k];
  out.outfit = a.outfit === 1 ? 1 : 0;
  out.orixaSkin = ORIXA_SKINS[a.orixaSkin] ? a.orixaSkin : null;
  return out;
}

