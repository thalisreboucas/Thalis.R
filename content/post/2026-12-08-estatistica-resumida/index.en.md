---
title: "Estatística Resumida, 2nd edition (my statistics book)"
author: "Thalis Rebouças"
date: 2026-12-08
slug: estatistica-resumida
description: "My open book on applied statistics, from the mean to the model: 26 chapters with theory, formulas and R code, now in its second edition. Written in Portuguese."
tags: ["r", "statistics", "machine learning", "book"]
categories: ["book"]
image: "images/posts/livro-capa.jpg"
---

The second edition of **Estatística Resumida** ("Statistics in Brief") is out. It is an open book on applied statistics, from the mean to the model, with theory, formulas and R code in every chapter. The book is written in **Portuguese**; the R code reads the same in any language.

- Read the book: [thalisreboucas.com.br/livro](/livro/)
- Source code: [github.com/thalisreboucas/Estatistica_Resumida_Book](https://github.com/thalisreboucas/Estatistica_Resumida_Book)

[![Cover of Estatística Resumida, 2nd edition](/images/posts/livro-capa.jpg)](/livro/)

## How each chapter works

They all follow the same path: the intuition behind the problem in one sentence, the definition with its formula, the R code (with built-in or simulated data, so you get the same result on your machine), how to read the number, the most common pitfalls and exercises with answers in Appendix C.

## What is in the book

| Part | Chapters |
|---|---|
| I · Foundations | Data and variables, probability, descriptive statistics, visualization |
| II · Inference | Sampling and estimation, hypothesis tests, parametric, categorical and non-parametric tests, correlation, ANOVA, power |
| III · Modelling | Linear regression, GLMs, multivariate analysis, time series, survival |
| IV · Advanced inference | Bayes and MCMC, causal inference, mixed models and GAMs, high dimensions |
| V · Machine learning and AI | ML foundations, trees and ensembles, deep learning, tokens and embeddings, transformers and LLMs |
| Appendices | Formula sheet, which test to use, answers |

There are 26 chapters and more than 170 R examples, with no external data. Neural networks, attention, a BPE tokenizer and n-grams are written from scratch in base R, so every step is visible.

## Who it is for

For anyone who already has data and needs to trust it: students of statistics, data science and engineering, and professionals who make decisions with numbers. High-school math is enough for Part I. Parts III to V call for matrix algebra and multivariable calculus.

## Build it on your machine

The book is made with Quarto (1.4 or newer) and R 4.1 or newer.

```bash
quarto render     # builds the site into docs/
quarto preview    # live-reloading preview
```
