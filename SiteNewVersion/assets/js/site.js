/* ==========================================================================
   SITE L2S – comportamentos compartilhados pelas páginas
   (contatos vindos do config.js, animações de entrada, abas e carrossel)
   ========================================================================== */
(function () {
  'use strict';

  var cfg = window.L2S_CONFIG || {};
  var contato = cfg.contato || {};
  var reduzMovimento = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ------------------------------------------------------------------
     WhatsApp: monta o link com mensagem pronta
     ------------------------------------------------------------------ */
  function urlWhatsApp(texto) {
    var msg = texto || contato.mensagemPadrao || '';
    return 'https://wa.me/' + contato.whatsapp + '?text=' + encodeURIComponent(msg);
  }
  // Disponível para o script do simulador.
  window.L2S = { urlWhatsApp: urlWhatsApp };

  /* ------------------------------------------------------------------
     Contatos: preenche links e textos a partir do config.js
     ------------------------------------------------------------------ */
  function cada(seletor, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(seletor), fn);
  }

  cada('[data-whatsapp]', function (a) {
    a.href = urlWhatsApp(a.getAttribute('data-whatsapp'));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });

  cada('[data-email]', function (a) {
    a.href = 'mailto:' + contato.email;
  });

  cada('[data-instagram]', function (a) {
    a.href = contato.instagram;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });

  // Textos de contato: <span data-texto="whatsapp|email|instagram">
  var textosContato = {
    whatsapp: contato.whatsappExibicao,
    email: contato.email,
    instagram: contato.instagramUsuario
  };
  cada('[data-texto]', function (el) {
    var texto = textosContato[el.getAttribute('data-texto')];
    if (texto) { el.textContent = texto; }
  });

  cada('[data-ano]', function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ------------------------------------------------------------------
     Animação de entrada ao rolar (.reveal)
     ------------------------------------------------------------------ */
  var revelaveis = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduzMovimento) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observador.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(revelaveis, function (el) { observador.observe(el); });
  } else {
    Array.prototype.forEach.call(revelaveis, function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------------
     Abas (categorias de serviços) – acessíveis por teclado
     Sem JavaScript, todos os painéis ficam visíveis.
     ------------------------------------------------------------------ */
  cada('[data-abas]', function (raiz) {
    var abas = Array.prototype.slice.call(raiz.querySelectorAll('[role="tab"]'));
    var paineis = abas.map(function (aba) {
      return document.getElementById(aba.getAttribute('aria-controls'));
    });

    function ativar(indice, focar) {
      abas.forEach(function (aba, j) {
        var ativa = j === indice;
        aba.setAttribute('aria-selected', ativa ? 'true' : 'false');
        aba.tabIndex = ativa ? 0 : -1;
        if (paineis[j]) { paineis[j].hidden = !ativa; }
      });
      if (focar) { abas[indice].focus(); }
    }

    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { ativar(i, false); });
      aba.addEventListener('keydown', function (ev) {
        var novo = null;
        if (ev.key === 'ArrowRight') { novo = (i + 1) % abas.length; }
        else if (ev.key === 'ArrowLeft') { novo = (i - 1 + abas.length) % abas.length; }
        else if (ev.key === 'Home') { novo = 0; }
        else if (ev.key === 'End') { novo = abas.length - 1; }
        if (novo !== null) { ev.preventDefault(); ativar(novo, true); }
      });
    });

    ativar(0, false);
  });

  /* ------------------------------------------------------------------
     Carrossel de depoimentos (loop infinito)
     - setas, bolinhas, teclado (← →) e arrastar no celular
     - rotação automática que pausa ao passar o mouse/focar,
       com botão de pausa e respeito a "reduzir movimento"
     Para adicionar um depoimento, basta copiar um bloco
     <figure class="depoimento"> no index.html.
     ------------------------------------------------------------------ */
  cada('[data-carrossel]', function (raiz) {
    var slides = Array.prototype.slice.call(raiz.querySelectorAll('.depoimento'));
    var total = slides.length;
    if (total === 0) { return; }

    var janela = raiz.querySelector('.carrossel-janela');
    var btnAnterior = raiz.querySelector('[data-carrossel-anterior]');
    var btnProximo = raiz.querySelector('[data-carrossel-proximo]');
    var btnPausa = raiz.querySelector('[data-carrossel-pausa]');
    var boxPontos = raiz.querySelector('[data-carrossel-pontos]');
    var intervalo = parseInt(raiz.getAttribute('data-intervalo'), 10) || 8000;

    var atual = 0;
    var timer = null;
    var limpeza = null;
    var usuarioPausou = reduzMovimento;   // quem prefere menos movimento começa pausado
    var interagindo = false;              // mouse em cima ou foco dentro
    var abaOculta = document.hidden;
    var visivel = true;
    var pontos = [];

    // Com 1 depoimento só, não há o que girar.
    if (total === 1) {
      slides[0].classList.add('is-active');
      [btnAnterior, btnProximo, btnPausa, boxPontos].forEach(function (el) {
        if (el) { el.hidden = true; }
      });
      return;
    }

    /* --- acessibilidade e estado inicial --- */
    raiz.setAttribute('role', 'region');
    raiz.setAttribute('aria-roledescription', 'carrossel');
    slides.forEach(function (s, i) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'depoimento');
      s.setAttribute('aria-label', (i + 1) + ' de ' + total);
      s.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
    });
    slides[0].classList.add('is-active');
    raiz.setAttribute('data-dir', 'next');

    /* --- bolinhas --- */
    if (boxPontos) {
      slides.forEach(function (_, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'carrossel-ponto';
        b.setAttribute('aria-label', 'Ir para o depoimento ' + (i + 1) + ' de ' + total);
        if (i === 0) { b.setAttribute('aria-current', 'true'); }
        b.addEventListener('click', function () { ir(i); });
        boxPontos.appendChild(b);
        pontos.push(b);
      });
    }

    function atualizarPausaBtn() {
      if (!btnPausa) { return; }
      btnPausa.classList.toggle('fa-pause', !usuarioPausou);
      btnPausa.classList.toggle('fa-play', usuarioPausou);
      btnPausa.setAttribute('aria-label', usuarioPausou
        ? 'Retomar a troca automática de depoimentos'
        : 'Pausar a troca automática de depoimentos');
      btnPausa.setAttribute('aria-pressed', usuarioPausou ? 'true' : 'false');
      // Enquanto gira sozinho, evita que o leitor de tela anuncie cada troca.
      if (janela) { janela.setAttribute('aria-live', usuarioPausou ? 'polite' : 'off'); }
    }

    /* --- troca de slide --- */
    function ir(novo, direcao) {
      novo = ((novo % total) + total) % total;
      if (novo === atual) { return; }
      var dir = direcao || (novo > atual ? 'next' : 'prev');
      var saindo = slides[atual];
      var entrando = slides[novo];

      slides.forEach(function (s) { s.classList.remove('is-out-next', 'is-out-prev'); });
      raiz.setAttribute('data-dir', dir);
      void raiz.offsetWidth;                // aplica a direção antes de animar

      saindo.classList.remove('is-active');
      if (!reduzMovimento) { saindo.classList.add('is-out-' + dir); }
      saindo.setAttribute('aria-hidden', 'true');
      entrando.classList.add('is-active');
      entrando.setAttribute('aria-hidden', 'false');

      if (pontos.length) {
        pontos[atual].removeAttribute('aria-current');
        pontos[novo].setAttribute('aria-current', 'true');
      }

      clearTimeout(limpeza);
      limpeza = setTimeout(function () {
        saindo.classList.remove('is-out-next', 'is-out-prev');
      }, 700);

      atual = novo;
      agendar();
    }

    function proximo() { ir(atual + 1, 'next'); }
    function anterior() { ir(atual - 1, 'prev'); }

    /* --- rotação automática --- */
    function deveRodar() {
      return !usuarioPausou && !interagindo && !abaOculta && visivel;
    }
    function agendar() {
      clearTimeout(timer);
      if (deveRodar()) { timer = setTimeout(proximo, intervalo); }
    }

    if (btnAnterior) { btnAnterior.addEventListener('click', anterior); }
    if (btnProximo) { btnProximo.addEventListener('click', proximo); }
    if (btnPausa) {
      btnPausa.addEventListener('click', function () {
        usuarioPausou = !usuarioPausou;
        atualizarPausaBtn();
        agendar();
      });
    }

    raiz.addEventListener('mouseenter', function () { interagindo = true; agendar(); });
    raiz.addEventListener('mouseleave', function () { interagindo = false; agendar(); });
    raiz.addEventListener('focusin', function () { interagindo = true; agendar(); });
    raiz.addEventListener('focusout', function () { interagindo = false; agendar(); });
    document.addEventListener('visibilitychange', function () {
      abaOculta = document.hidden;
      agendar();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        visivel = entradas[0].isIntersecting;
        agendar();
      }, { threshold: 0.3 }).observe(raiz);
    }

    /* --- teclado: ← → --- */
    raiz.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); proximo(); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); anterior(); }
    });

    /* --- deslizar o dedo (celular/tablet). No computador, use as setas. --- */
    if (janela) {
      var x0 = null;
      janela.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') { return; }   // arrastar com mouse só selecionaria o texto
        x0 = e.clientX;
      });
      janela.addEventListener('pointerup', function (e) {
        if (x0 === null) { return; }
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) { if (dx < 0) { proximo(); } else { anterior(); } }
      });
      janela.addEventListener('pointercancel', function () { x0 = null; });
    }

    atualizarPausaBtn();
    agendar();
  });

})();
