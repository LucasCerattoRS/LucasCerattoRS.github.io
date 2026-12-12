// Monta a página a partir de links.json. Endereço "TROCAR" (ou vazio) = "em breve": aparece, sem clique.
'use strict';
const $ = (id) => document.getElementById(id);
const raiz = document.documentElement;
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* modo privado */ } };

/* ---------- Tema e tamanho da letra ---------- */
const LETRA = { min: 85, max: 140, passo: 10 };
let letra = parseInt(raiz.style.fontSize, 10) || 100;

function aplicarTema(tema) {
  raiz.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]').content = tema === 'claro' ? '#eef0ea' : '#0e2544';
  $('tema').setAttribute('aria-label', tema === 'claro' ? 'Trocar para o tema escuro' : 'Trocar para o tema claro');
}
function aplicarLetra() {
  raiz.style.fontSize = letra + '%';
  $('menor').disabled = letra <= LETRA.min;
  $('maior').disabled = letra >= LETRA.max;
}
aplicarTema(raiz.dataset.tema === 'claro' ? 'claro' : 'escuro');
aplicarLetra();
$('tema').addEventListener('click', () => {
  const tema = raiz.dataset.tema === 'claro' ? 'escuro' : 'claro';
  aplicarTema(tema); guardar('tema', tema);
});
for (const [id, sinal] of [['menor', -1], ['maior', 1]]) {
  $(id).addEventListener('click', () => {
    letra = Math.min(LETRA.max, Math.max(LETRA.min, letra + sinal * LETRA.passo));
    aplicarLetra(); guardar('letra', String(letra));
  });
}

/* ---------- Ajudantes de DOM (só textContent: nada do JSON vira HTML) ---------- */
function el(tag, attrs, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
  e.append(...filhos.filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}
function icone(nome, classe) {
  const s = el('span', { class: classe || 'icone', 'aria-hidden': 'true' });
  s.innerHTML = ICONES[nome] || ''; // conteúdo fixo de icones.js
  return s;
}
const temUrl = (url) => typeof url === 'string' && url.trim() !== '' && url !== 'TROCAR';
function link(url, attrs, ...filhos) {
  if (temUrl(url)) return el('a', { ...attrs, href: url, target: '_blank', rel: 'noopener noreferrer' }, ...filhos);
  const classe = ((attrs && attrs.class) || '') + ' em-breve';
  const rotulo = attrs && attrs['aria-label'] ? attrs['aria-label'] + ' (em breve)' : undefined;
  return el('div', { ...attrs, class: classe.trim(), 'aria-label': rotulo, role: rotulo ? 'img' : undefined }, ...filhos);
}
const textos = (titulo, sub) => el('span', { class: 'textos' }, el('strong', {}, titulo), sub ? el('small', {}, sub) : null);
const emBreve = () => el('span', { class: 'mono selo' }, 'EM BREVE');
const seta = (url) => (temUrl(url) ? icone('seta', 'seta') : emBreve());
const cabecalho = (titulo, completo) => el('div', { class: 'cabecalho' }, el('h2', {}, titulo), completo ? null : emBreve());

/* ---------- Copiar (funciona também em http da rede local, sem navigator.clipboard) ---------- */
async function copiar(texto) {
  if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(texto); return; }
  const area = el('textarea', { readonly: true, 'aria-hidden': 'true' });
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; // CSSOM: permitido pela CSP
  area.value = texto;
  document.body.append(area);
  area.select(); area.setSelectionRange(0, texto.length);
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('cópia recusada');
}

/* ---------- Montagem ---------- */
function montar(d) {
  $('nome').textContent = d.nome;
  $('linha').textContent = d.linha;
  $('areas').replaceChildren(...d.areas.map((a) => el('li', {}, a)));
  $('atalhos').replaceChildren(...d.atalhos.map((a) => link(a.url, { 'aria-label': a.titulo, title: a.titulo }, icone(a.icone, 'atalho-icone'))));

  // atalhos + Meus trabalhos + linhas + Pix
  const total = d.atalhos.length + 1 + d.links.length + 1;
  const alcas = [1, 2, 3, 4].map((n) => el('span', { class: 'alca a' + n }));
  $('rotulo').replaceChildren('LINKS · ' + total, ...alcas);

  const t = d.trabalhos;
  $('trabalhos').replaceChildren(
    link(t.url, { class: 'linha-link' }, icone('trabalhos'), textos(t.titulo, t.sub), seta(t.url)),
    el('div', { class: 'projetos' }, ...t.projetos.map((p) =>
      link(p.url, { class: p.principal ? 'principal' : undefined },
        el('span', { class: 'mono' }, temUrl(p.url) ? (p.principal ? 'PRINCIPAL' : 'PROJETO') : 'EM BREVE'),
        el('strong', {}, p.titulo)))));

  $('links').replaceChildren(...d.links.map((l) =>
    link(l.url, { class: 'linha-link' + (l.secundario ? ' secundario' : '') }, icone(l.icone), textos(l.titulo, l.sub), seta(l.url))));

  const dr = d.drive;
  $('drive').replaceChildren(
    cabecalho(dr.titulo, dr.pastas.every((p) => temUrl(p.url))),
    el('p', { class: 'suave' }, dr.texto),
    el('div', { class: 'pastas' }, ...dr.pastas.map((p) => link(p.url, {}, p.titulo))));

  $('ferramentas').replaceChildren(
    cabecalho('FERRAMENTAS QUE USO', d.ferramentas.every((f) => temUrl(f.url))),
    el('div', { class: 'ferramentas' }, ...d.ferramentas.map((f) =>
      link(f.url, { class: 'linha-link' }, el('span', { class: 'inicial', 'aria-hidden': 'true' }, f.titulo.trim()[0]), textos(f.titulo, f.sub)))));

  const chave = temUrl(d.pix.chave) ? d.pix.chave.trim() : '';
  const aviso = el('small', { 'aria-live': 'polite' }, chave ? 'Toque para copiar a chave' : 'Chave em breve');
  const botao = el('button', { type: 'button', class: 'copiar', disabled: !chave, 'aria-label': 'Copiar a chave Pix' }, chave ? 'COPIAR' : 'EM BREVE');
  let volta;
  async function aoCopiar() {
    if (!chave) return;
    clearTimeout(volta);
    try { await copiar(chave); botao.textContent = 'COPIADO'; aviso.textContent = 'Copiado'; }
    catch (e) { aviso.textContent = 'Chave: ' + chave; } // se o navegador recusar, mostra para copiar à mão
    volta = setTimeout(() => { botao.textContent = 'COPIAR'; aviso.textContent = 'Toque para copiar a chave'; }, 2500);
  }
  botao.addEventListener('click', (e) => { e.stopPropagation(); aoCopiar(); });
  const pix = $('pix');
  pix.replaceChildren(icone('pix'), el('span', { class: 'textos' }, el('strong', {}, 'Pix'), aviso), botao);
  if (chave) { pix.style.cursor = 'pointer'; pix.addEventListener('click', aoCopiar); } // toque em qualquer parte copia

  const tr = d.trajetoria;
  $('trajetoria').replaceChildren(el('h2', {}, tr.titulo), ...tr.etapas.map((e) =>
    el('div', { class: 'etapa' }, el('span', { class: 'mono' }, e.quando),
      el('div', {}, el('strong', {}, e.titulo), el('p', {}, e.texto)))));
}

fetch('links.json', { cache: 'no-cache' })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((d) => { montar(d); $('links').removeAttribute('aria-busy'); })
  .catch(() => {
    $('links').replaceChildren(el('p', { class: 'suave' }, 'Não consegui carregar os links. ',
      el('a', { href: 'https://github.com/LucasCerattoRS' }, 'Ver no GitHub')));
  });
