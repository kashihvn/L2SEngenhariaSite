/* ==========================================================================
   SIMULADOR DE ORÇAMENTO – L2S Engenharia
   Preços, acabamentos, faixa e cidades vêm de assets/js/config.js.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.getElementById('form-simulador');
  if (!form) { return; }

  var cfg = window.L2S_CONFIG || {};
  var sim = cfg.simulador || {};
  var servicos = sim.servicos || [];
  var acabamentos = sim.acabamentos || [];
  var cidades = sim.cidades || [];
  var faixa = sim.faixa || { minimo: 0.9, maximo: 1.15 };
  var areaMinima = sim.areaMinima || 1;
  var areaMaxima = sim.areaMaxima || 100000;

  var campos = {
    servico: document.getElementById('servico'),
    area: document.getElementById('area'),
    acabamento: document.getElementById('acabamento'),
    cidade: document.getElementById('cidade'),
    descricao: document.getElementById('descricao')
  };
  var btnCalcular = document.getElementById('btn-calcular');
  var btnWhats = document.getElementById('btn-whatsapp');
  var caixaResultado = document.getElementById('resultado-box');
  var textoFaixa = document.getElementById('valor-total');
  var textoResumo = document.getElementById('resultado-resumo');

  var estimativa = null;     // guarda o último cálculo para o WhatsApp
  var timerCalculo = null;

  var moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', maximumFractionDigits: 0
  });

  /* ------------------------------------------------------------------
     Monta as listas a partir do config.js
     ------------------------------------------------------------------ */
  function opcao(valor, texto) {
    var o = document.createElement('option');
    o.value = valor;
    o.textContent = texto;
    return o;
  }

  // Serviços agrupados por categoria (<optgroup>)
  campos.servico.appendChild(opcao('', '- Escolha o tipo de serviço -'));
  var grupos = {};
  servicos.forEach(function (s) {
    var nomeGrupo = s.categoria || 'Serviços';
    if (!grupos[nomeGrupo]) {
      grupos[nomeGrupo] = document.createElement('optgroup');
      grupos[nomeGrupo].label = nomeGrupo;
      campos.servico.appendChild(grupos[nomeGrupo]);
    }
    grupos[nomeGrupo].appendChild(opcao(s.id, s.nome));
  });

  campos.acabamento.appendChild(opcao('', '- Padrão de acabamento -'));
  acabamentos.forEach(function (a) { campos.acabamento.appendChild(opcao(a.id, a.nome)); });

  campos.cidade.appendChild(opcao('', '- Selecione a cidade da obra -'));
  cidades.forEach(function (c) { campos.cidade.appendChild(opcao(c, c)); });

  campos.area.min = areaMinima;
  campos.area.max = areaMaxima;

  // Pré-seleciona o serviço se vier da página inicial (orcamento.html?servico=...)
  try {
    var pedido = new URLSearchParams(window.location.search).get('servico');
    if (pedido && servicos.some(function (s) { return s.id === pedido; })) {
      campos.servico.value = pedido;
    }
  } catch (e) { /* navegador antigo: ignora */ }

  /* ------------------------------------------------------------------
     Erros inline (sem alert)
     ------------------------------------------------------------------ */
  function mostrarErro(nome, mensagem) {
    var campo = campos[nome];
    var aviso = document.getElementById('erro-' + nome);
    campo.classList.add('erro-campo');
    campo.setAttribute('aria-invalid', 'true');
    if (aviso) { aviso.textContent = mensagem; aviso.hidden = false; }
  }
  function limparErro(nome) {
    var campo = campos[nome];
    var aviso = document.getElementById('erro-' + nome);
    campo.classList.remove('erro-campo');
    campo.removeAttribute('aria-invalid');
    if (aviso) { aviso.hidden = true; aviso.textContent = ''; }
  }

  function validar() {
    var primeiroErro = null;
    ['servico', 'area', 'acabamento', 'cidade'].forEach(function (nome) { limparErro(nome); });

    function falha(nome, msg) {
      mostrarErro(nome, msg);
      if (!primeiroErro) { primeiroErro = campos[nome]; }
    }

    if (!campos.servico.value) { falha('servico', 'Escolha o tipo de serviço.'); }

    var area = parseFloat(campos.area.value);
    if (isNaN(area) || area <= 0) {
      falha('area', 'Informe a metragem em m².');
    } else if (area < areaMinima || area > areaMaxima) {
      falha('area', 'Informe um valor entre ' + areaMinima + ' e ' +
        areaMaxima.toLocaleString('pt-BR') + ' m².');
    }

    if (!campos.acabamento.value) { falha('acabamento', 'Escolha o padrão de acabamento.'); }
    if (!campos.cidade.value) { falha('cidade', 'Selecione a cidade da obra.'); }

    if (primeiroErro) { primeiroErro.focus(); return false; }
    return true;
  }

  /* ------------------------------------------------------------------
     Cálculo
     ------------------------------------------------------------------ */
  function esconderResultado() {
    clearTimeout(timerCalculo);
    caixaResultado.classList.remove('mostrar');
    caixaResultado.hidden = true;
    btnWhats.hidden = true;
    btnCalcular.disabled = false;
    btnCalcular.textContent = 'Simular orçamento';
    estimativa = null;
  }

  function arredondar(valor) {      // evita falsa precisão: arredonda para a centena
    return Math.round(valor / 100) * 100;
  }

  function calcular() {
    if (!validar()) { esconderResultado(); return; }

    var servico = servicos.filter(function (s) { return s.id === campos.servico.value; })[0];
    var acabamento = acabamentos.filter(function (a) { return a.id === campos.acabamento.value; })[0];
    var area = parseFloat(campos.area.value);

    var base = servico.valorM2 * area * acabamento.fator;
    estimativa = {
      minimo: arredondar(base * faixa.minimo),
      maximo: arredondar(base * faixa.maximo),
      servico: servico.nome,
      acabamento: acabamento.nome,
      area: area,
      cidade: campos.cidade.value
    };

    btnCalcular.disabled = true;
    btnCalcular.textContent = 'Calculando...';
    caixaResultado.classList.remove('mostrar');
    caixaResultado.hidden = true;
    btnWhats.hidden = true;

    clearTimeout(timerCalculo);
    timerCalculo = setTimeout(function () {
      textoFaixa.textContent = moeda.format(estimativa.minimo) + ' a ' + moeda.format(estimativa.maximo);
      textoResumo.textContent = estimativa.servico + ' · ' +
        estimativa.area.toLocaleString('pt-BR') + ' m² · ' +
        estimativa.acabamento + ' · ' + estimativa.cidade;

      caixaResultado.hidden = false;
      btnWhats.hidden = false;
      // dá um instante para o navegador aplicar a animação de entrada
      window.requestAnimationFrame(function () { caixaResultado.classList.add('mostrar'); });

      btnCalcular.disabled = false;
      btnCalcular.textContent = 'Simular novamente';
      caixaResultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 700);
  }

  /* ------------------------------------------------------------------
     WhatsApp
     ------------------------------------------------------------------ */
  function enviarWhatsApp() {
    if (!estimativa) { return; }
    var descricao = campos.descricao.value.trim();

    var texto = 'Olá, L2S Engenharia! Usei o simulador do site.\n\n';
    texto += '*Serviço:* ' + estimativa.servico + '\n';
    texto += '*Área:* ' + estimativa.area.toLocaleString('pt-BR') + ' m²\n';
    texto += '*Acabamento:* ' + estimativa.acabamento + '\n';
    texto += '*Local da Obra:* ' + estimativa.cidade + '\n\n';
    if (descricao) { texto += '*Detalhes do Pedido:* ' + descricao + '\n\n'; }
    texto += '*Estimativa:* ' + moeda.format(estimativa.minimo) + ' a ' + moeda.format(estimativa.maximo) + '\n\n';
    texto += 'Gostaria de agendar uma visita técnica!';

    var url = (window.L2S && window.L2S.urlWhatsApp)
      ? window.L2S.urlWhatsApp(texto)
      : 'https://wa.me/' + (cfg.contato || {}).whatsapp + '?text=' + encodeURIComponent(texto);
    window.open(url, '_blank', 'noopener');
  }

  /* ------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------ */
  form.addEventListener('submit', function (ev) {   // Enter também calcula
    ev.preventDefault();
    calcular();
  });
  btnWhats.addEventListener('click', enviarWhatsApp);

  // Alterou qualquer campo: o resultado antigo deixa de valer.
  Object.keys(campos).forEach(function (nome) {
    var evento = (campos[nome].tagName === 'SELECT') ? 'change' : 'input';
    campos[nome].addEventListener(evento, function () {
      limparErro(nome);
      if (estimativa) { esconderResultado(); }
    });
  });
})();
