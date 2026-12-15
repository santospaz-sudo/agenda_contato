'use strict';

const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const service = require('./service');

let janela = null;

// ---------- Persistência em JSON (app.getPath('userData')) ----------

function caminhoArquivo() {
  return path.join(app.getPath('userData'), 'contatos.json');
}

function lerContatos() {
  const arquivo = caminhoArquivo();
  try {
    const lista = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    if (erro.code === 'ENOENT') return []; // primeira execução
    // Arquivo ilegível: guarda uma cópia para não perder dados e começa vazio.
    try { fs.renameSync(arquivo, `${arquivo}.corrompido-${Date.now()}`); } catch {}
    return [];
  }
}

function salvarContatos(contatos) {
  const arquivo = caminhoArquivo();
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  // Escreve num temporário e renomeia: evita deixar o JSON pela metade se o app fechar no meio.
  const temporario = `${arquivo}.tmp`;
  fs.writeFileSync(temporario, JSON.stringify(contatos, null, 2), 'utf8');
  fs.renameSync(temporario, arquivo);
}

// ---------- IPC: ipcMain.handle <-> ipcRenderer.invoke ----------

ipcMain.handle('contatos:listar', () => {
  return { ok: true, contatos: lerContatos() };
});

ipcMain.handle('contatos:adicionar', (_evento, dados) => {
  const resultado = service.adicionarContato(lerContatos(), dados);
  if (!resultado.ok) {
    return { ok: false, mensagem: resultado.mensagem };
  }
  salvarContatos(resultado.contatos);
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
