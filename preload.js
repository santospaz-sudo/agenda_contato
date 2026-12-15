'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// A tela só enxerga window.api. O ipcRenderer em si nunca é exposto.
contextBridge.exposeInMainWorld('api', {
  listarContatos: () => ipcRenderer.invoke('contatos:listar'),
  adicionarContato: (dados) => ipcRenderer.invoke('contatos:adicionar', dados),

  // O menu "Novo contato" avisa a tela por aqui.
  aoNovoContato: (callback) => {
    ipcRenderer.on('menu:novo-contato', () => callback());
  },
});
