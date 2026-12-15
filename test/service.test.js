'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { adicionarContato } = require('../service');

test('rejeita contato sem nome', () => {
  const r = adicionarContato([], { nome: '', telefone: '99988887777' });
  assert.deepEqual(r, { ok: false, mensagem: 'O nome é obrigatório.' });
});

test('rejeita nome formado só por espaços', () => {
  const r = adicionarContato([], { nome: '   ', telefone: '99988887777' });
  assert.equal(r.ok, false);
  assert.equal(r.mensagem, 'O nome é obrigatório.');
});

test('rejeita telefone repetido, mesmo com formatação diferente', () => {
  const existentes = [{ id: '1', nome: 'Maria', telefone: '(99) 98888-7777' }];
  const r = adicionarContato(existentes, { nome: 'João', telefone: '99988887777' });
  assert.equal(r.ok, false);
  assert.match(r.mensagem, /já está cadastrado para Maria/);
});

test('aceita contato válido e não altera a lista original', () => {
  const existentes = [{ id: '1', nome: 'Maria', telefone: '99988887777' }];
  const r = adicionarContato(existentes, { nome: '  João  ', telefone: '99977776666' });
  assert.equal(r.ok, true);
  assert.equal(r.contato.nome, 'João');
  assert.equal(r.contatos.length, 2);
  assert.equal(existentes.length, 1);
});
