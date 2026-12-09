---
title: "Estatística Resumida, 2ª edição"
author: "Thalis Rebouças"
date: 2026-12-08
slug: estatistica-resumida
description: "Meu livro aberto de estatística aplicada, da média ao modelo: 26 capítulos com teoria, fórmula e código em R, agora em segunda edição."
tags: ["r", "estatística", "machine learning", "livro"]
categories: ["livro"]
image: "images/posts/livro-capa.jpg"
---

A segunda edição do **Estatística Resumida** está no ar. É um livro aberto de estatística aplicada, da média ao modelo, com teoria, fórmula e código em R em cada capítulo.

- Ler o livro: [thalisreboucas.com.br/livro](/livro/)
- Código-fonte: [github.com/thalisreboucas/Estatistica_Resumida_Book](https://github.com/thalisreboucas/Estatistica_Resumida_Book)

[![Capa do livro Estatística Resumida, 2ª edição](/images/posts/livro-capa.jpg)](/livro/)

## Como cada capítulo funciona

Todos seguem o mesmo roteiro: a intuição do problema em uma frase, a definição com fórmula, o código em R (com dados embutidos ou simulados, então o resultado é o mesmo na sua máquina), a leitura do número, as armadilhas mais comuns e exercícios com respostas no Apêndice C.

## O que tem no livro

| Parte | Capítulos |
|---|---|
| I · Fundamentos | Dados e variáveis, probabilidade, descritiva, visualização |
| II · Inferência | Amostragem e estimação, testes de hipóteses, paramétricos, categóricos, não paramétricos, correlação, ANOVA, poder |
| III · Modelagem | Regressão linear, MLG, multivariada, séries temporais, sobrevivência |
| IV · Inferência avançada | Bayes e MCMC, inferência causal, modelos mistos e GAM, alta dimensão |
| V · Aprendizado de máquina e IA | Fundamentos de ML, árvores e ensembles, deep learning, tokens e embeddings, transformers e LLMs |
| Apêndices | Formulário, qual teste usar, respostas |

São 26 capítulos e mais de 170 exemplos em R, sem depender de dados externos. Redes neurais, atenção, tokenizador BPE e n-gramas são escritos do zero em R base, para cada passo ficar visível.

## Para quem é

Para quem já tem dados e precisa confiar neles: estudantes de estatística, ciência de dados e engenharia, e profissionais que decidem com número. Matemática do ensino médio basta para a Parte I. As Partes III a V pedem álgebra matricial e cálculo de várias variáveis.

## Gerar na sua máquina

O livro é feito em Quarto (1.4 ou mais novo) com R 4.1 ou mais novo.

```bash
quarto render     # gera o site em docs/
quarto preview    # pré-visualização com recarga automática
```
