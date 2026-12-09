---
title: "THR Calendar: a date picker for Power BI"
author: "Thalis Rebouças"
date: 2026-12-04
slug: calendarthr
description: "A Power BI calendar custom visual with 9 layouts, 30 period shortcuts, period comparison, a heat map and text search."
tags: ["power bi", "typescript"]
categories: ["projects"]
image: "images/posts/calendarthr/completo.jpg"
---

**Calendário THR** (THR Calendar) is a Power BI custom visual for picking dates. It brings together in one place what usually takes several slicers: period shortcuts, comparison with the previous period, working days, fiscal year and a heat map driven by a measure.

- Code: [github.com/thalisreboucas/calendarthr](https://github.com/thalisreboucas/calendarthr)
- Download: [CalendarioTHR-1.3.1.pbiviz](https://github.com/thalisreboucas/calendarthr/raw/main/dist/CalendarioTHR-1.3.1.pbiviz)

![Full layout](/images/posts/calendarthr/completo.jpg)

## Features

- **9 layouts:** Full, Calendar only, Compact, Buttons only, Year and month, List, Timeline, Drop-down and Search.
- **30 dynamic shortcuts:** Today, This month, Last N days or months, Fiscal year and more, recalculated every time the report opens.
- **Working calendar:** working days only (no weekends or holidays), configurable fiscal year and ISO 8601 weeks.
- **Several periods** at once with Ctrl + click.
- **Comparison** with the previous period, the previous year or a custom period.
- **Heat map** coloring each day by a measure.
- **Text search:** `2025`, `nov 2025`, `15/11/2025`, `01/11 a 15/11/2025`, `1º tri 2025`, `últimos 30 dias` (the parser speaks Portuguese).
- **Visual editor** (the visual's … menu › Edit), with 7 themes and 5 styles.

### Period comparison with a heat map

October, dashed, compared with November. Each day's color shows revenue.

![Comparison and heat map](/images/posts/calendarthr/comparacao.jpg)

### Year and month by quarter

![Year and month](/images/posts/calendarthr/anoMes.jpg)

### Timeline

Click or drag. You can switch between year, quarter, month, week and day.

![Timeline](/images/posts/calendarthr/timeline.jpg)

### Text search and list

![Search](/images/posts/calendarthr/pesquisa.jpg)

![List](/images/posts/calendarthr/lista.jpg)

### Themes and editor

![Themes](/images/posts/calendarthr/temas.jpg)

![Editor](/images/posts/calendarthr/editor.jpg)

## Install in Power BI

1. Download the `.pbiviz`.
2. In Power BI Desktop, under Visualizations, click **…** › **Import a visual from a file**.
3. Select the downloaded file.

## Under the hood

Written in **TypeScript** with `powerbi-visuals-tools`. The date logic and the text search have their own tests, and the screens and filters are tested in a simulated browser and Power BI.

```bash
npm install
pbiviz start      # development server
pbiviz package    # builds the .pbiviz into dist/
node tests/dates.test.js
```
