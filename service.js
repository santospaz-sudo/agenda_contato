'use strict';

const { randomUUID } = require('node:crypto');

function normalizarTelefone(telefone) {
  return String(telefone ?? '').replace(/\D/g, '');
}

function telefoneValido(telefone) {
  // aceita apenas números, espaços, parênteses e traço
  if (!/^[\d\s()-]+$/.test(telefone)) return false;

  const digitos = normalizarTelefone(telefone);
  return digitos.length === 10 || digitos.length === 11;
}

function adicionarContato(contatos, dados) {
  const nome = String(dados?.nome ?? '').trim();
  const telefone = String(dados?.telefone ?? '').trim();

  if (!nome) {
    return { ok: false, mensagem: 'O nome é obrigatório.' };
  }

  if (!telefoneValido(telefone)) {
    return { ok: false, mensagem: 'Digite um telefone válido, com DDD.' };
  }

  const digitos = normalizarTelefone(telefone);
  const existente = contatos.find((c) => normalizarTelefone(c.telefone) === digitos);

  if (existente) {
    return {
      ok: false,
      mensagem: `Este telefone já está cadastrado para ${existente.nome}.`,
    };
  }

  const contato = { id: randomUUID(), nome, telefone };
  return { ok: true, contato, contatos: [...contatos, contato] };
}

module.exports = { adicionarContato, normalizarTelefone };