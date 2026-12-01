// Electron: sobe o servidor Graalia dentro do app e abre o jogo numa janela.
const { app, BrowserWindow } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const PORT = process.env.PORT || '3001';

async function boot() {
  process.env.PORT = PORT;
  process.env.DATA_DIR = path.join(app.getPath('userData'), 'data');       // contas/bans ficam aqui
  await import(pathToFileURL(path.join(__dirname, '..', 'server', 'server.js')).href);
  const win = new BrowserWindow({ width: 1280, height: 760, autoHideMenuBar: true, title: 'Graalia Online', backgroundColor: '#0b0b14' });
  win.loadURL(`http://localhost:${PORT}`);
}
app.whenReady().then(boot);
app.on('window-all-closed', () => app.quit());

