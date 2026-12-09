# Site thr (blogdown + Hugo)

## Primeira vez
```r
install.packages(c("blogdown", "reticulate"))
blogdown::install_hugo("0.139.3")
```

## Escrever um post (R e/ou Python)
```r
blogdown::new_post("Título do post", ext = ".Rmd", tags = c("r", "python"))
```
- Chunks ```{r}``` rodam em R; chunks ```{python}``` rodam via reticulate.
- Do Python acesse objetos do R com `r.objeto`; do R acesse o Python com `py$objeto`.
- Modelo pronto: `content/post/2026-12-05-r-e-python/index.Rmd` (está como `draft: true`).
- Tags que viram filtro no blog: `r`, `python`, `machine learning`, `shiny`.
- Imagem de capa: campo `image:` no cabeçalho (caminho em `static/` ou arquivo do bundle).

## Visualizar e publicar
```r
blogdown::serve_site()   # pré-visualização local
blogdown::build_site(build_rmd = TRUE)
```
O Netlify publica com Hugo 0.139.3 (`netlify.toml`).

## Estrutura
- `themes/thr/` — tema novo (home dashboard, blog, post, currículo)
- `content/cv/index.md` — página do currículo (layout `cv`)
- `layouts_old/` — layouts antigos, fora do uso
