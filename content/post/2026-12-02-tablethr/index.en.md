---
title: "tablethr: income statement, cash flow and balance sheet in Power BI"
author: "Thalis Rebouças"
date: 2026-12-02
slug: tablethr
description: "A Power BI custom visual for IBCS-style financial statements and matrices, with formulas, vertical and horizontal analysis and export."
tags: ["power bi", "typescript", "finance"]
categories: ["projects"]
image: "images/posts/tablethr/banner.jpg"
---

**tablethr** is a Power BI custom visual for building **income statements, cash flow statements, balance sheets** and **matrices** that look like real financial reports, following the IBCS standard. Everything is set up inside the visual itself: subtotals, calculated rows, analyses and formatting, without writing a DAX measure for every line of the statement.

- Code and download: [github.com/thalisreboucas/tablethr](https://github.com/thalisreboucas/tablethr)
- Current version: [tablethr-latest.pbiviz (v1.96)](https://github.com/thalisreboucas/tablethr/raw/main/dist/tablethr-latest.pbiviz)
- License: MIT

![Expanded income statement](/images/posts/tablethr/dre-expandida.jpg)

## What it does

| Area | Features |
|---|---|
| Income statement and cash flow | Groups and accounts that expand and collapse, calculated rows (Net Revenue, EBITDA...), subtotal, KPI and total styles, negatives in parentheses |
| Balance sheet | Assets, Liabilities and Equity side by side, with ratios |
| Formulas | Excel-style engine that references rows by name: `[Receita Bruta] + [Deduções]` |
| Analyses | Vertical %, horizontal % against the previous period, YoY %, year to date and moving average |
| Periods | Year and month filter in the visual's toolbar, columns by month or year, total and average |
| Studio | Editing screen: click a row to edit it, right-click to insert, themes, fonts, currency and decimals |
| Matrix mode | Stand-alone table with grouping, search, column filters, totals, calculated columns and a chart panel |
| JSON spec | The whole setup becomes a JSON you can copy between reports |
| Export | Excel (.xlsx) and PDF straight from the visual |

### Summary income statement with calculated rows

![Summary income statement](/images/posts/tablethr/dre-resumo.jpg)

### Vertical analysis

![Vertical analysis](/images/posts/tablethr/analise-vertical.jpg)

### Studio, the editing screen

![Studio](/images/posts/tablethr/studio-editor.jpg)

### Matrix mode and chart panel

![Matrix mode](/images/posts/tablethr/modo-matriz.jpg)

![Matrix with charts](/images/posts/tablethr/matriz-graficos.jpg)

## How to use it

1. Download `tablethr-latest.pbiviz` from the repository.
2. In Power BI Desktop, under Visualizations, click **…** › **Import a visual from a file** and pick the file.
3. Bind the fields: **Rows** (Group › Account), **Date** (Year › Month) and **Values**.
4. To start from a ready-made model, import the sample spec from the `examples/` folder in **Format › Edit table › Open editing screen**.

The `examples/` folder has a fictitious 24-month dataset (`dados-dre-exemplo.csv`) and the income statement setup (`spec-dre-exemplo.json`), the same ones used for the screenshots above.

## Under the hood

The visual is written in **TypeScript** with **React** components, styled with **Less** and packaged with `powerbi-visuals-tools` (Node.js 18+). It has a usability test suite running in headless Chrome.

```bash
npm install
pbiviz start      # development server
pbiviz package    # builds the .pbiviz into dist/
```
