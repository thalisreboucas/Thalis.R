---
title: "Calendário THR: seletor de datas para o Power BI"
author: "Thalis Rebouças"
date: 2026-12-04
slug: calendarthr
description: "Visual personalizado de calendário para o Power BI com 9 layouts, 30 atalhos de período, comparação entre períodos, mapa de calor e pesquisa por texto."
tags: ["power bi", "typescript"]
categories: ["projetos"]
image: "images/posts/calendarthr/completo.jpg"
---

O **Calendário THR** é um visual personalizado do Power BI para selecionar datas. Ele junta num lugar só o que normalmente pede vários segmentadores: atalhos de período, comparação com o período anterior, dias úteis, ano fiscal e um mapa de calor por medida.

- Código: [github.com/thalisreboucas/calendarthr](https://github.com/thalisreboucas/calendarthr)
- Download: [CalendarioTHR-1.3.1.pbiviz](https://github.com/thalisreboucas/calendarthr/raw/main/dist/CalendarioTHR-1.3.1.pbiviz)

![Layout Completo](/images/posts/calendarthr/completo.jpg)

## Recursos

- **9 layouts:** Completo, Só calendário, Compacto, Só botões, Ano e mês, Lista, Linha do tempo, Menu suspenso e Pesquisa.
- **30 atalhos dinâmicos:** Hoje, Este mês, Últimos N dias ou meses, Ano fiscal e outros, recalculados toda vez que o relatório abre.
- **Calendário de trabalho:** só dias úteis (sem fins de semana e feriados), ano fiscal configurável e semana ISO 8601.
- **Vários períodos** de uma vez com Ctrl + clique.
- **Comparação** com o período anterior, o ano anterior ou um período personalizado.
- **Mapa de calor** colorindo cada dia por uma medida.
- **Pesquisa por texto:** `2025`, `nov 2025`, `15/11/2025`, `01/11 a 15/11/2025`, `1º tri 2025`, `últimos 30 dias`.
- **Editor visual** (menu … do visual › Editar), com 7 temas e 5 estilos.

### Comparação de períodos com mapa de calor

Outubro, tracejado, comparado com novembro. A cor de cada dia mostra o faturamento.

![Comparação e mapa de calor](/images/posts/calendarthr/comparacao.jpg)

### Ano e mês por trimestre

![Ano e mês](/images/posts/calendarthr/anoMes.jpg)

### Linha do tempo

Clique ou arraste. Dá para trocar entre ano, trimestre, mês, semana e dia.

![Linha do tempo](/images/posts/calendarthr/timeline.jpg)

### Pesquisa por texto e lista

![Pesquisa](/images/posts/calendarthr/pesquisa.jpg)

![Lista](/images/posts/calendarthr/lista.jpg)

### Temas e editor

![Temas](/images/posts/calendarthr/temas.jpg)

![Editor](/images/posts/calendarthr/editor.jpg)

## Instalar no Power BI

1. Baixe o `.pbiviz`.
2. No Power BI Desktop, em Visualizações, clique em **…** › **Importar um visual de um arquivo**.
3. Selecione o arquivo baixado.

## Por dentro

Escrito em **TypeScript** com `powerbi-visuals-tools`. A lógica de datas e a pesquisa por texto têm testes próprios, e as telas e os filtros são testados num navegador e num Power BI simulados.

```bash
npm install
pbiviz start      # servidor de desenvolvimento
pbiviz package    # gera o .pbiviz em dist/
node tests/dates.test.js
```
