'use strict';

const fs = require('node:fs');
const path = require('node:path');

// Repositório: só sabe ler e gravar a lista de contatos num arquivo JSON.
// Não conhece Electron nem regras de negócio; recebe o caminho do arquivo de fora.

function listar(arquivo) {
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

function salvar(arquivo, contatos) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  // Escreve num temporário e renomeia: evita deixar o JSON pela metade se o app fechar no meio.
  const temporario = `${arquivo}.tmp`;
  fs.writeFileSync(temporario, JSON.stringify(contatos, null, 2), 'utf8');
  fs.renameSync(temporario, arquivo);
}

module.exports = { listar, salvar };
