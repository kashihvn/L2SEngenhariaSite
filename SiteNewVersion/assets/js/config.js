/* ==========================================================================
   CONFIGURAÇÕES DO SITE L2S ENGENHARIA
   --------------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar para mudar:
     - telefone / WhatsApp, e-mail e Instagram
     - preços por m², padrões de acabamento e faixa do simulador
     - cidades atendidas no simulador

   Depois de salvar, é só publicar o arquivo de novo. Nada mais a mexer.
   ========================================================================== */

window.L2S_CONFIG = {

  /* ----- Contatos (aparecem no site inteiro) ----- */
  contato: {
    whatsapp: "5511944663638",            // somente números: 55 + DDD + número
    whatsappExibicao: "(11) 94466-3638",  // como o número aparece escrito
    email: "contato@l2sengenharia.com.br",
    instagram: "https://www.instagram.com/l2sengenharia/",
    instagramUsuario: "@l2sengenharia",
    mensagemPadrao: "Olá, L2S Engenharia! Vim pelo site e gostaria de um orçamento."
  },

  /* ----- Simulador de orçamento ----- */
  simulador: {

    // Preço por metro quadrado (R$/m²).
    // "categoria" apenas agrupa as opções dentro da lista de serviços.
    servicos: [
      { id: "construcao-residencial", categoria: "Construção",             nome: "Construção Residencial", valorM2: 1500 },
      { id: "construcao-comercial",   categoria: "Construção",             nome: "Construção Comercial",   valorM2: 1800 },
      { id: "reformas-completas",     categoria: "Reformas e Acabamentos", nome: "Reformas Completas",     valorM2: 800  },
      { id: "pintura-acabamento",     categoria: "Reformas e Acabamentos", nome: "Pintura e Acabamento",   valorM2: 400  }
    ],

    // Multiplicador aplicado conforme o padrão de acabamento.
    acabamentos: [
      { id: "basico", nome: "Básico",      fator: 1   },
      { id: "medio",  nome: "Médio",       fator: 1.3 },
      { id: "alto",   nome: "Alto Padrão", fator: 1.8 }
    ],

    // O resultado é mostrado como uma FAIXA, não como um valor fechado.
    // 0.90 = 10% abaixo do cálculo  |  1.15 = 15% acima do cálculo.
    faixa: { minimo: 0.9, maximo: 1.15 },

    // Limites aceitos no campo "Metragem" (m²).
    areaMinima: 1,
    areaMaxima: 100000,

    // Cidades mostradas na lista "Local da obra".
    cidades: [
      "São Paulo",
      "Guarulhos",
      "ABC Paulista",
      "Osasco",
      "Barueri",
      "Santana de Parnaíba",
      "Cotia",
      "Taboão da Serra",
      "Outra (Região Metropolitana)"
    ]
  }
};
