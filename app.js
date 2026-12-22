// Natal na Mesa: origem da visita, compra, troca para o Ano Novo e formulário.
var FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdq3dAZrJG83duUofYTtfcXHD7_yILwIyedhwS8qNiqLcL2vQ/formResponse';
var params = new URLSearchParams(location.search);
var el = function (id) { return document.getElementById(id); };
var medir = function (evento, dados) { if (window.fbq) fbq('track', evento, dados); };

// Leva até a Kiwify a origem recebida do anúncio.
var ORIGEM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
document.querySelectorAll('.comprar').forEach(function (a) {
  var url = new URL(a.href);
  ORIGEM.forEach(function (k) { if (params.get(k)) url.searchParams.set(k, params.get(k)); });
  if (!params.get('utm_source')) url.searchParams.set('utm_source', 'pagina');
  a.href = url.toString();
  a.addEventListener('click', function () {
    medir('InitiateCheckout', { content_name: 'Natal na Mesa', value: 27.00, currency: 'BRL' });
  });
});

// A partir de 25/12 às 12h (Brasília), a oferta principal vira a ceia de Ano Novo.
// Para conferir antes da data, abra a página com ?ver=anonovo.
var agora = Date.now();
if (params.get('ver') === 'anonovo' || (agora >= Date.parse('2026-12-25T12:00:00-03:00') && agora < Date.parse('2027-01-01T00:00:00-03:00'))) {
  el('titulo').textContent = 'Ceia de Ano Novo para 6 a 8 pessoas por cerca de R$ 150';
  el('subtitulo').textContent = 'Bacalhau desfiado, arroz de lentilha, saladas, mousse e ponche. Cardápio, lista de compras e passo a passo prontos: você só segue.';
  el('custo-nota').textContent = '150';
  var passos = document.querySelectorAll('.linha-do-dia li');
  passos[0].lastChild.textContent = 'Mousse na geladeira e patês adiantados';
  passos[1].lastChild.textContent = 'Entradas prontas e na geladeira';
  passos[2].lastChild.textContent = 'Bacalhau no fogo, arroz depois';
  passos[3].lastChild.textContent = 'Salada temperada e mesa montada';
} else if (agora >= Date.parse('2027-01-01T00:00:00-03:00')) {
  el('prazo').hidden = true;
}

// Botão fixo: aparece quando nenhum outro botão de compra nem o formulário está na tela.
var alvos = document.querySelectorAll('header .comprar, main .comprar, #gratis');
function atualizarBarra() {
  el('barra').hidden = Array.prototype.some.call(alvos, function (n) {
    var r = n.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  });
}
addEventListener('scroll', atualizarBarra, { passive: true });
addEventListener('resize', atualizarBarra);
addEventListener('load', atualizarBarra);

el('form-leads').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var nome = el('f-nome').value.trim();
  var email = el('f-email').value.trim();
  var validos = {
    nome: nome.length >= 2,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    tamanho: !!el('f-tamanho').value,
    preocupacao: !!el('f-preocupacao').value,
    consentimento: el('f-consentimento').checked
  };
  var primeiro = null;
  Object.keys(validos).forEach(function (k) {
    el('erro-' + k).hidden = validos[k];
    el('f-' + k).setAttribute('aria-invalid', String(!validos[k]));
    if (!validos[k] && !primeiro) primeiro = el('f-' + k);
  });
  el('erro-envio').hidden = true;
  if (primeiro) { primeiro.focus(); return; }

  var botao = el('f-enviar');
  botao.disabled = true;
  botao.textContent = 'Enviando…';
  var origem = ORIGEM.slice(0, 5).filter(function (k) { return params.get(k); })
    .map(function (k) { return k + '=' + params.get(k); }).join('&') || 'pagina';
  fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({
    'entry.850018178': nome,
    'entry.775590650': email,
    'entry.1105988838': el('f-tamanho').value,
    'entry.1900198521': el('f-preocupacao').value,
    'entry.1967728880': el('f-consentimento').value,
    'entry.1575280231': origem
  }) }).then(function () {
    medir('Lead', { content_name: 'Natal na Mesa: cardápio enxuto' });
    el('conf-nome').textContent = nome.split(' ')[0];
    el('form-leads').hidden = true;
    el('confirmacao').hidden = false;
    el('confirmacao').focus();
  }).catch(function () {
    el('erro-envio').hidden = false;
    botao.disabled = false;
    botao.textContent = 'Baixar o cardápio grátis';
  });
});
