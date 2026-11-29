# L2S Engenharia – Site

Site institucional da **L2S Engenharia e Construções** (São Paulo e Grande SP): página inicial com serviços por categoria, depoimentos em carrossel e simulador de orçamento que envia os dados para o WhatsApp.

Feito com HTML, CSS e JavaScript puros, sobre o template *Spectral* (HTML5 UP).

## Estrutura

```
index.html            página inicial
orcamento.html        simulador de orçamento
script.js             lógica do simulador
robots.txt            instruções para buscadores
sitemap.xml           lista de páginas para o Google
images/               fotos e logos (enviadas direto para o servidor, não ficam no GitHub)
assets/
  css/custom.css      visual do site (cores, seções, carrossel...)
  css/main.css        template Spectral (não precisa mexer)
  js/config.js        ★ telefone, e-mail, Instagram, preços e cidades do simulador
  js/site.js          carrossel, abas, animações e contatos
```

## Como editar (o que mais muda)

| Quero mudar...                          | Onde                                                                 |
|-----------------------------------------|----------------------------------------------------------------------|
| WhatsApp, e-mail ou Instagram           | `assets/js/config.js` (bloco `contato`)                              |
| Preço por m² de cada serviço            | `assets/js/config.js` (`simulador.servicos` → `valorM2`)             |
| Padrões de acabamento e seus fatores    | `assets/js/config.js` (`simulador.acabamentos`)                      |
| Faixa de valor mostrada (±%)            | `assets/js/config.js` (`simulador.faixa`)                            |
| Cidades do simulador                    | `assets/js/config.js` (`simulador.cidades`)                          |
| Cor de destaque / identidade visual     | `assets/css/custom.css`, bloco `:root` no topo                       |
| Adicionar um depoimento                 | `index.html`: copie um bloco `<figure class="depoimento">` e cole depois do último |
| Textos de serviços e perguntas frequentes | `index.html`                                                       |

### Detalhes importantes

- O telefone/e-mail/Instagram também aparecem **escritos no HTML** (como reserva para quem está sem JavaScript) e nos **dados estruturados do Google** (bloco `application/ld+json` no `index.html`). Se mudar o telefone, procure por `94466-3638` e por `5511944663638` para atualizar tudo.
- **Endereço do site:** as tags `canonical`, `og:url`, `og:image`, o `sitemap.xml` e o `robots.txt` usam `https://l2sengenharia.com.br`. Se o endereço real for outro (por exemplo com `www`), troque nesses 4 arquivos.
- A pré-visualização ao compartilhar o link usa `images/banner.jpg`. Se quiser uma imagem própria (1200×630 px), crie `images/og-image.jpg` e troque o `og:image` nos dois HTML.
- Os textos alternativos (`alt`) das fotos dos serviços são descritivos da categoria; se quiser, ajuste para descrever exatamente cada foto.

## Publicação

O site é estático, então funciona em qualquer hospedagem. Como o domínio está no Registro.br, uma opção gratuita é publicar no **GitHub Pages**, **Cloudflare Pages** ou **Netlify** e apontar o DNS para lá: a cada `git push` o site atualiza sozinho. Lembre de enviar também a pasta `images/`.

## Crédito

Template base: [Spectral by HTML5 UP](https://html5up.net) (licença CCA 3.0).
