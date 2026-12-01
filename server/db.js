// Camada de persistência. Hoje: JSON em disco. Para produção, troque SOMENTE este arquivo
// por PostgreSQL (pg) ou MongoDB (mongoose) mantendo a mesma interface.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
// DATA_DIR permite gravar fora do app empacotado (o Electron usa a pasta de dados do usuário)
const DIR = process.env.DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url)), FILE = path.join(DIR, 'db.json');
let data = { accounts: {}, bans: {}, worldEdits:{} };
try { data = { ...data, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch {}
let timer;
const flush = () => { clearTimeout(timer); timer = setTimeout(() => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(data, null, 1)); }, 400); };
const k = n => n.toLowerCase();
export const db = {
  getAccount: n => data.accounts[k(n)],
  saveAccount: a => { data.accounts[k(a.name)] = a; flush(); },
  isBanned: n => !!data.bans[k(n)],
  ban: (n, reason) => { data.bans[k(n)] = { reason, at: Date.now() }; flush(); },
  unban: n => { delete data.bans[k(n)]; flush(); },
  getWorldEdits: () => data.worldEdits || {},
  saveWorldEdits: edits => { data.worldEdits = edits; flush(); },
};

