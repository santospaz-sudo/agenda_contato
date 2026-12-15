'use strict';

const { randomUUID } = require('node:crypto');

// Compara telefones só pelos dígitos: "(99) 98888-7777" e "99988887777" são o mesmo número.
function normalizarTelefone(telefone) {
  return String(telefone ?? '').replace(/\D/g, '');
}

/**
 * Regras de negócio da agenda. Não conhece Electron nem disco:
 * recebe a lista atual e devolve o resultado, o que facilita testar.
 *
 * Regra 1: o nome é obrigatório.
 * Regra 2: não pode haver dois contatos com o mesmo telefone.
 *
 * Sucesso: { ok: true, contato, contatos }
 * Falha:   { ok: false, mensagem }
 */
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
