# thalisreboucas.com.br

Site pessoal de **Thalis Rebouças**, estatístico e data hacker: portfólio, blog de R e Python, currículo e o livro aberto **Estatística Resumida**. Feito com [Hugo](https://gohugo.io) e [blogdown](https://pkgs.rstudio.com/blogdown/), publicado pela Netlify.

- Site: https://thalisreboucas.com.br
- Versão em inglês: https://thalisreboucas.com.br/en/
- Livro: https://thalisreboucas.com.br/livro/

## O que tem

| Página | O que é |
|---|---|
| Home (`/`) | Dashboard de uma página só: Home, Sobre, Projetos, Skills, Trajetória e Contato, com Three.js, GSAP e Lenis |
| Blog (`/post/`) | Posts de estatística, machine learning e Power BI, com filtro por tag |
| Currículo (`/cv/`) | Currículo completo, com download em PDF (português e inglês) |
| Livro (`/livro/`) | *Estatística Resumida*, 2ª edição, gerado em Quarto (só em português) |

A identidade visual é a **thr**: preto e branco, Anton, Montserrat e Space Mono, laranja brasa `#D2652F` como destaque e verde-limão `#F1F137` no menu.

## Rodar na sua máquina

```r
install.packages(c("blogdown", "reticulate"))
blogdown::install_hugo("0.139.3")

blogdown::serve_site()                    # pré-visualização com recarga automática
blogdown::build_site(build_rmd = TRUE)    # gera o site em public/
```

Sem o R, dá para usar só o Hugo:

```bash
hugo server     # pré-visualização em http://localhost:1313
hugo --minify   # gera o site em public/
```

## Escrever um post

```r
blogdown::new_post("Título do post", ext = ".Rmd", tags = c("r", "python"))
```

- Chunks em R rodam direto; chunks em Python rodam via reticulate (`r.objeto` no Python, `py$objeto` no R).
- Tags que viram filtro no blog: `r`, `python`, `machine learning`, `shiny`, `power bi`.
- Capa do post: campo `image:` no cabeçalho.
- Modelo pronto: `content/post/2026-12-05-r-e-python/index.Rmd`.

## Português e inglês

O site é bilíngue. O português fica na raiz (`/`) e o inglês em `/en/`.

- **Traduzir um post:** crie, ao lado do original, o mesmo arquivo com `.en` no nome (`index.md` → `index.en.md`, `index.html` → `index.en.html`). Use o mesmo `slug` do original para a URL em inglês ser `/en/` + a URL em português.
- **Textos dos layouts:** a home em inglês está em `themes/thr/layouts/index.en.html` e o currículo em `themes/thr/layouts/_default/cv.en.html`. Os demais layouts usam `{{ if eq site.Language.Lang "en" }}`.
- **Textos do JavaScript:** `themes/thr/static/js/i18n.js` define `tr('texto pt', 'text en')`, usado em `app.js`, `fx.js` e `donut.js`.
- **Seletor PT | EN:** fica no topo, ao lado do Menu (`layouts/partials/lang.html`), e guarda a escolha no cookie `thr_lang`.
- **Visitante de fora do Brasil:** vai para o inglês automaticamente, pelo IP (`netlify/edge-functions/lang.js`) ou pelo fuso e idioma do navegador (`layouts/partials/head.html`). Quem escolheu um idioma no seletor não é redirecionado.

Ao mudar um texto, mude nos dois idiomas.

## Estrutura

```
config.yaml                    configuração do Hugo e dos idiomas
content/
  post/                        posts (cada um numa pasta; .en = versão em inglês)
  cv/                          página do currículo (layout cv)
themes/thr/
  layouts/                     home, blog, post, currículo e parciais
  static/css/                  thr.css (geral) e page.css (páginas internas)
  static/js/                   app.js (home), scene.js (3D), fx.js (gráficos), i18n.js
static/
  livro/                       livro Estatística Resumida (saída do Quarto)
  Thalis_Reboucas_Curriculo_PT.pdf
  Thalis_Reboucas_Resume_EN.pdf
netlify/edge-functions/lang.js redirecionamento por país
netlify.toml                   build da Netlify (Hugo 0.139.3)
```

## Atualizar o livro

O livro vem do repositório [Estatistica_Resumida_Book](https://github.com/thalisreboucas/Estatistica_Resumida_Book). Depois de `quarto render` lá, copie o conteúdo da pasta `docs/` para `static/livro/` aqui.

## Publicar

Cada `git push` na branch `master` dispara o build na Netlify (`hugo --gc --minify`, saída em `public/`). A edge function de idioma é detectada sozinha pela pasta `netlify/edge-functions/`.

## Contato

thalisreboucasdeoliveira@gmail.com · [LinkedIn](https://www.linkedin.com/in/thalisreboucas/) · [GitHub](https://github.com/thalisreboucas)
