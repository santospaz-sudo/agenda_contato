'use strict';

const fs = require('node:fs');
const path = require('node:path');
function listar(arquivo) {
  try {
    const lista = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    if (erro.code === 'ENOENT') return []; 
    try { fs.renameSync(arquivo, `${arquivo}.corrompido-${Date.now()}`); } catch {}
    return [];
  }
}

function salvar(arquivo, contatos) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const temporario = `${arquivo}.tmp`;
  fs.writeFileSync(temporario, JSON.stringify(contatos, null, 2), 'utf8');
  fs.renameSync(temporario, arquivo);
}

module.exports = { listar, salvar };
