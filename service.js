'use strict';

const { randomUUID } = require('node:crypto');

function normalizarTelefone(telefone) {
  return String(telefone ?? '').replace(/\D/g, '');
}

function adicionarContato(contatos, dados) {
  const nome = String(dados?.nome ?? '').trim();
  const telefone = String(dados?.telefone ?? '').trim();

  if (!nome) {
    return { ok: false, mensagem: 'O nome é obrigatório.' };
  }

  const digitos = normalizarTelefone(telefone);
  if (digitos) {
    const existente = contatos.find((c) => normalizarTelefone(c.telefone) === digitos);
    if (existente) {
      return {
        ok: false,
        mensagem: `Este telefone já está cadastrado para ${existente.nome}.`,
      };
    }
  }

  const contato = { id: randomUUID(), nome, telefone };
  return { ok: true, contato, contatos: [...contatos, contato] };
}

module.exports = { adicionarContato, normalizarTelefone };
