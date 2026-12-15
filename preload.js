'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  listarContatos: () => ipcRenderer.invoke('contatos:listar'),
  adicionarContato: (dados) => ipcRenderer.invoke('contatos:adicionar', dados),

  aoNovoContato: (callback) => {
    ipcRenderer.on('menu:novo-contato', () => callback());
  },
});
