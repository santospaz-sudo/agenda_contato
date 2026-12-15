'use strict';

const formulario = document.getElementById('formulario');
const campoNome = document.getElementById('nome');
const campoTelefone = document.getElementById('telefone');
const caixaMensagem = document.getElementById('mensagem');
const lista = document.getElementById('lista');
const vazio = document.getElementById('vazio');
const contador = document.getElementById('contador');

function mostrarMensagem(texto) {
  caixaMensagem.textContent = texto;
  caixaMensagem.hidden = false;
  campoNome.setAttribute('aria-invalid', String(texto.toLowerCase().includes('nome')));
}

function limparMensagem() {
  caixaMensagem.hidden = true;
  caixaMensagem.textContent = '';
  campoNome.removeAttribute('aria-invalid');
}

function desenharLista(contatos) {
  lista.replaceChildren();

  const ordenados = [...contatos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  for (const contato of ordenados) {
    const item = document.createElement('li');

    const inicial = document.createElement('span');
    inicial.className = 'inicial';
    inicial.textContent = contato.nome.charAt(0).toUpperCase();
    inicial.setAttribute('aria-hidden', 'true');

    const texto = document.createElement('div');
    const nome = document.createElement('div');
    nome.className = 'nome';
    nome.textContent = contato.nome;           // textContent: nada de HTML vindo do usuário
    const telefone = document.createElement('div');
    telefone.className = 'telefone';
    telefone.textContent = contato.telefone || 'Sem telefone';
    texto.append(nome, telefone);

    item.append(inicial, texto);
    lista.append(item);
  }

  vazio.hidden = contatos.length > 0;
  contador.textContent =
    contatos.length === 1 ? '1 contato' : `${contatos.length} contatos`;
}

function focarNome() {
  campoNome.focus();
  campoNome.select();
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparMensagem();

  const resposta = await window.api.adicionarContato({
    nome: campoNome.value,
    telefone: campoTelefone.value,
  });

  if (!resposta.ok) {
    mostrarMensagem(resposta.mensagem);
    return;
  }

  desenharLista(resposta.contatos);
  formulario.reset();
  focarNome();
});

// Menu Arquivo > Novo contato (CmdOrCtrl+N)
window.api.aoNovoContato(() => {
  limparMensagem();
  focarNome();
});

(async function iniciar() {
  const resposta = await window.api.listarContatos();
  desenharLista(resposta.contatos);
  focarNome();
})();
