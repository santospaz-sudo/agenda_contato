'use strict';

const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('node:path');
const service = require('./service');
const repositorio = require('./repositorio');

let janela = null;

// ---------- Arquivo JSON em app.getPath('userData') ----------

function caminhoArquivo() {
  return path.join(app.getPath('userData'), 'contatos.json');
}

// ---------- IPC: ipcMain.handle <-> ipcRenderer.invoke ----------

ipcMain.handle('contatos:listar', () => {
  return { ok: true, contatos: repositorio.listar(caminhoArquivo()) };
});

ipcMain.handle('contatos:adicionar', (_evento, dados) => {
  const arquivo = caminhoArquivo();
  const resultado = service.adicionarContato(repositorio.listar(arquivo), dados);
  if (!resultado.ok) {
    return { ok: false, mensagem: resultado.mensagem };
  }
  repositorio.salvar(arquivo, resultado.contatos);
  return { ok: true, contatos: resultado.contatos };
});

// ---------- Janela e menu ----------

function criarJanela() {
  janela = new BrowserWindow({
    width: 460,
    height: 640,
    minWidth: 360,
    minHeight: 480,
    title: 'Agenda de Contatos',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  janela.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  janela.on('closed', () => { janela = null; });
}

function criarMenu() {
  const ehMac = process.platform === 'darwin';

  const modelo = [
    ...(ehMac ? [{ role: 'appMenu' }] : []),
    {
      label: 'Arquivo',
      submenu: [
        {
          label: 'Novo contato',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            if (janela && !janela.isDestroyed()) {
              janela.focus();
              janela.webContents.send('menu:novo-contato');
            }
          },
        },
        { type: 'separator' },
        ehMac ? { role: 'close', label: 'Fechar janela' } : { role: 'quit', label: 'Sair' },
      ],
    },
    {
      label: 'Editar',
      submenu: [
        { role: 'undo', label: 'Desfazer' },
        { role: 'redo', label: 'Refazer' },
        { type: 'separator' },
        { role: 'cut', label: 'Recortar' },
        { role: 'copy', label: 'Copiar' },
        { role: 'paste', label: 'Colar' },
        { role: 'selectAll', label: 'Selecionar tudo' },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(modelo));
}

app.whenReady().then(() => {
  criarMenu();
  criarJanela();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) criarJanela();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
