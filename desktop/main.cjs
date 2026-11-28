// Appli desktop de démonstration (Electron) : affiche le même widget.
const { app, BrowserWindow } = require('electron');
const path = require('path');

// Mode test : dossier de données jetable, pour partir d'un état connu
if (process.env.APP_USER_DATA) app.setPath('userData', process.env.APP_USER_DATA);
if (process.env.CI) app.commandLine.appendSwitch('no-sandbox');

app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 520, height: 640 });
  win.loadFile(path.join(__dirname, '..', 'widget', 'index.html'));
});

app.on('window-all-closed', () => app.quit());
