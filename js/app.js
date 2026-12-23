'use strict';
const $ = id => document.getElementById(id);
const CHAVE = 'sistema-cadastro-clientes';
let clientes = [];
let modoApi = false; // true quando a API PHP/MySQL responde

const semAcento = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function idade(data) {
  const n = new Date(data + 'T00:00:00'), hoje = new Date();
  let anos = hoje.getFullYear() - n.getFullYear();
  if (hoje < new Date(hoje.getFullYear(), n.getMonth(), n.getDate())) anos--;
  return anos;
}
const dataBR = d => d ? d.split('-').reverse().join('/') : '';

function mascaraTelefone(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
  return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
}
$('telefone').addEventListener('input', e => e.target.value = mascaraTelefone(e.target.value));

function validar(c) {
  const erros = {};
  if (c.nome.trim().length < 3) erros.nome = 'Informe o nome completo.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) erros.email = 'Informe um e-mail válido.';
  const tel = c.telefone.replace(/\D/g, '');
  if (tel.length < 10 || tel.length > 11) erros.telefone = 'Informe um telefone com DDD (10 ou 11 dígitos).';
  if (!c.data_nascimento) erros.data = 'Informe a data de nascimento.';
  else if (new Date(c.data_nascimento + 'T00:00:00') > new Date()) erros.data = 'A data não pode ser no futuro.';
  const dup = clientes.some(x => x.email.toLowerCase() === c.email.toLowerCase() && String(x.id) !== String(c.id || ''));
  if (!erros.email && dup) erros.email = 'Este e-mail já está cadastrado.';
  return erros;
}
function mostrarErros(erros) {
  const mapa = { nome: 'nome', email: 'email', telefone: 'telefone', data: 'data_nascimento' };
  for (const [campo, inputId] of Object.entries(mapa)) {
    $('erro-' + campo).textContent = erros[campo] || '';
    $(inputId).classList.toggle('invalido', !!erros[campo]);
  }
}
function feedback(msg, ok) {
  const f = $('feedback');
  f.textContent = msg;
  f.className = 'feedback ' + (ok ? 'ok' : 'erro-msg');
}

// ---------- armazenamento: API PHP ou localStorage (demo) ----------
async function api(arquivo, dados) {
  const r = await fetch('api/' + arquivo, dados ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(dados)
  } : undefined);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  if (j.status !== 'sucesso') throw new Error(j.mensagem || 'Erro na API');
  return j;
}
const salvarLocal = () => localStorage.setItem(CHAVE, JSON.stringify(clientes));

async function carregar() {
  try {
    const j = await api('listar.php');
    clientes = j.clientes;
    modoApi = true;
    const b = $('banner');
    b.textContent = 'Conectado ao banco de dados MySQL via PHP.';
    b.classList.add('ok');
  } catch (e) {
    modoApi = false;
    try { clientes = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (_) { clientes = []; }
    if (!clientes.length) {
      clientes = [
        { id: 1, nome: 'Maria Silva (exemplo)', email: 'maria@exemplo.com', telefone: '(19) 99999-0001', data_nascimento: '2000-05-10' },
        { id: 2, nome: 'João Santos (exemplo)', email: 'joao@exemplo.com', telefone: '(19) 99999-0002', data_nascimento: '1998-11-23' }
      ];
      salvarLocal();
    }
  }
  render();
}

function render() {
  const termo = semAcento($('busca').value);
  const lista = clientes.filter(c => !termo || semAcento(c.nome + ' ' + c.email + ' ' + c.telefone).includes(termo));
  $('total').textContent = clientes.length;
  $('vazio').style.display = lista.length ? 'none' : 'block';
  $('vazio').textContent = clientes.length ? 'Nenhum cliente encontrado na busca.' : 'Nenhum cliente cadastrado ainda.';
  $('tbody').innerHTML = lista.map(c => `<tr>
    <td><strong>${esc(c.nome)}</strong></td><td>${esc(c.email)}</td><td>${esc(c.telefone)}</td>
    <td>${dataBR(c.data_nascimento)}</td><td>${idade(c.data_nascimento)} anos</td>
    <td class="acoes">
      <button class="btn-editar" onclick="editar(${c.id})">Editar</button>
      <button class="btn-excluir" onclick="excluir(${c.id})">Excluir</button>
    </td></tr>`).join('');
}
$('busca').addEventListener('input', render);

function limparForm() {
  $('form').reset(); $('id').value = '';
  $('formTitle').textContent = 'Cadastro de Cliente';
  $('btnSalvar').textContent = 'Cadastrar cliente';
  $('btnCancelar').hidden = true;
  mostrarErros({});
}
$('btnCancelar').addEventListener('click', () => { limparForm(); feedback('', true); });

window.editar = id => {
  const c = clientes.find(x => String(x.id) === String(id));
  if (!c) return;
  $('id').value = c.id; $('nome').value = c.nome; $('email').value = c.email;
  $('telefone').value = c.telefone; $('data_nascimento').value = c.data_nascimento;
  $('formTitle').textContent = 'Editar Cliente';
  $('btnSalvar').textContent = 'Salvar alterações';
  $('btnCancelar').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.excluir = async id => {
  const c = clientes.find(x => String(x.id) === String(id));
  if (!c || !confirm(`Excluir o cadastro de ${c.nome}?`)) return;
  try {
    if (modoApi) { await api('excluir.php', { id }); await carregar(); }
    else { clientes = clientes.filter(x => String(x.id) !== String(id)); salvarLocal(); render(); }
    if (String($('id').value) === String(id)) limparForm();
    feedback('Cadastro excluído.', true);
  } catch (e) { feedback(e.message, false); }
};

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const c = {
    id: $('id').value, nome: $('nome').value.trim(), email: $('email').value.trim(),
    telefone: $('telefone').value.trim(), data_nascimento: $('data_nascimento').value
  };
  const erros = validar(c);
  mostrarErros(erros);
  if (Object.keys(erros).length) { feedback('Corrija os campos destacados.', false); return; }
  try {
    if (modoApi) {
      await api(c.id ? 'atualizar.php' : 'inserir.php', c);
      await carregar();
    } else if (c.id) {
      clientes = clientes.map(x => String(x.id) === String(c.id) ? { ...c, id: x.id } : x);
      salvarLocal(); render();
    } else {
      c.id = clientes.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
      clientes.push(c); salvarLocal(); render();
    }
    feedback(c.id && $('btnCancelar').hidden === false ? 'Cadastro atualizado com sucesso!' : 'Cliente cadastrado com sucesso!', true);
    limparForm();
  } catch (err) { feedback(err.message, false); }
});

carregar();
