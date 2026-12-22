// Natal na Mesa — formulário de captura (Google Forms como base de respostas)
// IDs registrados em 07-lancamento/form-leads.json
var FORM_RESPONSE_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdq3dAZrJG83duUofYTtfcXHD7_yILwIyedhwS8qNiqLcL2vQ/formResponse';
var ENTRY = {
  nome: 'entry.850018178',
  email: 'entry.775590650',
  whatsapp: 'entry.1049345019',
  tamanho: 'entry.1105988838',
  preocupacao: 'entry.1900198521',
  consentimento: 'entry.1967728880',
  origem: 'entry.1575280231'
};

function origemDaUrl() {
  var p = new URLSearchParams(window.location.search);
  var partes = [];
  ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
    if (p.get(k)) partes.push(k + '=' + p.get(k));
  });
  return partes.length ? partes.join('&') : 'pagina';
}

function mostrarErro(id, mostrar) {
  var el = document.getElementById(id);
  if (el) el.hidden = !mostrar;
}

// Repassa UTMs e fbclid da URL da página para o checkout (origem da venda rastreável)
(function () {
  var p = new URLSearchParams(window.location.search);
  var chaves = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
  var extras = [];
  chaves.forEach(function (k) { if (p.get(k)) extras.push(k + '=' + encodeURIComponent(p.get(k))); });
  if (!extras.length) return;
  document.querySelectorAll('a[href*="natal-checkout"]').forEach(function (a) {
    a.href = a.href + (a.href.indexOf('?') >= 0 ? '&' : '?') + extras.join('&');
  });
})();

document.querySelectorAll('a[href*="natal-checkout"]').forEach(function (a) {
  a.addEventListener('click', function () {
    if (window.fbq) fbq('track', 'InitiateCheckout', { content_name: 'Natal na Mesa', value: 27.00, currency: 'BRL' });
  });
});

document.getElementById('form-leads').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var nome = document.getElementById('f-nome').value.trim();
  var email = document.getElementById('f-email').value.trim();
  var whats = document.getElementById('f-whats').value.trim();
  var tamanho = document.querySelector('input[name="tamanho"]:checked');
  var preocupacao = document.querySelector('input[name="preocupacao"]:checked');
  var consent = document.getElementById('f-consentimento');

  var ok = true;
  var nomeOk = nome.length >= 2;
  mostrarErro('erro-nome', !nomeOk); ok = ok && nomeOk;
  var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  mostrarErro('erro-email', !emailOk); ok = ok && emailOk;
  mostrarErro('erro-tamanho', false);
  mostrarErro('erro-preocupacao', false);
  mostrarErro('erro-consentimento', !consent.checked); ok = ok && consent.checked;
  mostrarErro('erro-envio', false);
  if (!ok) return;

  var botao = document.getElementById('f-enviar');
  botao.disabled = true;
  botao.textContent = 'Enviando…';

  var dados = new URLSearchParams();
  dados.append(ENTRY.nome, nome);
  dados.append(ENTRY.email, email);
  if (whats) dados.append(ENTRY.whatsapp, whats);
  if (tamanho) dados.append(ENTRY.tamanho, tamanho.value);
  if (preocupacao) dados.append(ENTRY.preocupacao, preocupacao.value);
  dados.append(ENTRY.consentimento, consent.value);
  dados.append(ENTRY.origem, origemDaUrl());

  fetch(FORM_RESPONSE_URL, { method: 'POST', mode: 'no-cors', body: dados })
    .then(function () {
      if (window.fbq) fbq('track', 'Lead', { content_name: 'Natal na Mesa — cardápio enxuto' });
      document.getElementById('conf-nome').textContent = nome.split(' ')[0];
      document.getElementById('form-leads').hidden = true;
      var conf = document.getElementById('confirmacao');
      conf.hidden = false;
      conf.scrollIntoView({ behavior: 'smooth', block: 'start' });
    })
    .catch(function () {
      mostrarErro('erro-envio', true);
      botao.disabled = false;
      botao.textContent = 'Quero meu cardápio de presente';
    });
});
