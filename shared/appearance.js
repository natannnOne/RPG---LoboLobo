// Paletas e validação do Paper Doll (usado por servidor e cliente)
export const SKINS  = ['#f8d0a8', '#e8b080', '#c48858', '#8a5a38', '#5a3a24'];
export const HAIRS  = ['#3a2410', '#7a4a20', '#d8a030', '#e8e0c0', '#c03030', '#2a50c0', '#30a050', '#a040c0'];
export const TUNICS = ['#38a838', '#3868d0', '#d03838', '#d0a030', '#8838c0', '#e8e8e8', '#303030', '#e07830'];
export const HATS   = ['Nenhum', 'Boné', 'Mago', 'Coroa', 'Chapéu das Estrelas', 'Coroa de Aruanda', 'Boné do Viajante'];
export const SWORDS = ['Madeira', 'Aço', 'Ouro', 'Lâmina da Jurema', 'Sabre da Aurora', 'Espada das Marés', 'Lâmina Estelar', 'Espada de Aruanda'];
export const SHIELDS = ['Nenhum', 'Madeira', 'Ferro', 'Broquel das Marés', 'Escudo de Aruanda'];
export const LIMITS = { skin: SKINS.length, hair: HAIRS.length, tunic: TUNICS.length, hat: HATS.length, sword: SWORDS.length, shield: SHIELDS.length };
export const defaultAppearance = () => ({ skin: 0, hair: 0, tunic: 0, hat: 0, sword: 1, shield: 1, outfit: 0 });
export const randomAppearance = () => Object.fromEntries(Object.entries(LIMITS).map(([k, n]) => [k, Math.floor(Math.random() * n)]));
export function normalizeAppearance(a = {}) {
  const d = defaultAppearance(), out = {};
  for (const k in LIMITS) out[k] = Number.isInteger(a[k]) && a[k] >= 0 && a[k] < LIMITS[k] ? a[k] : d[k];
  out.outfit = a.outfit === 1 ? 1 : 0;
  return out;
}

