---
title: "thr Sheets: Google Sheets inside Power BI"
author: "Thalis Rebouças"
date: 2026-12-03
slug: googlesheetsthr
description: "A custom visual to enter, edit, import and export data in a Google Sheets spreadsheet without leaving the Power BI report."
tags: ["power bi", "typescript", "google sheets", "apps script"]
categories: ["projects"]
image: "images/posts/googlesheetsthr/formulario.jpg"
---

**thr Planilhas** (thr Sheets) is a Power BI custom visual to **add, edit, import and export** data in a Google Sheets spreadsheet without leaving the report. It ships with **thr Formulário** (thr Form), a second visual with only the entry form. The bridge between Power BI and the spreadsheet is a Google Apps Script that the visual itself generates.

- Code and download: [github.com/thalisreboucas/googlesheetsthr](https://github.com/thalisreboucas/googlesheetsthr)
- Current version: Beta 2 (1.1.0.0), files in the `dist` folder

![Form with the spreadsheet table](/images/posts/googlesheetsthr/formulario.jpg)

## What it does

- **Form:** creates new rows and edits existing ones. Drop-down lists come from the spreadsheet's data validation or from Power BI model fields.
- **Sheet mode:** an editable grid that accepts copy and paste from Excel and Google Sheets. Changes stay pending until you save.
- **Import:** accepts .xlsx and .csv and matches columns to the sheet by name.
- **Export:** produces CSV in the Brazilian Excel format.
- **Tabs and columns:** create new tabs and columns from inside the visual.
- **Username and password:** anyone with the report sees the sheet, but entering or editing data requires a login.
- **Look:** light, dark or automatic theme and a configurable submit-button color.

![Sheet mode with pending changes](/images/posts/googlesheetsthr/planilha.jpg)

![Read-only, with a login in place of the form](/images/posts/googlesheetsthr/somente-leitura.jpg)

![User management](/images/posts/googlesheetsthr/usuarios.jpg)

![Dark theme with a region filter](/images/posts/googlesheetsthr/escuro.jpg)

### thr Formulário (form only)

![Vertical form](/images/posts/googlesheetsthr/form-vertical.jpg)

![Horizontal form](/images/posts/googlesheetsthr/form-horizontal.jpg)

## How to use it

1. Download `thr-planilhas.pbiviz` and/or `thr-formulario.pbiviz` from the `dist` folder.
2. In Power BI, under Visualizations, click **…** › **Import a visual from a file**.
3. Put the visual on the page and, in edit mode, click the gear to open **Configure connection**.
4. Click **Copy code**. The bridge code already comes with a secret key.
5. Open `script.new`, paste the code and save. Deploy it as a web app with "Execute as: me" and "Who has access: anyone".
6. Paste into the visual the URL ending in `/exec` and the spreadsheet link, then save.
7. Optional: click **Protect with password** to create the admin and add other people under **Users**.

![Connection setup screen](/images/posts/googlesheetsthr/configuracao.jpg)

To test the import, use `exemplos/metas-exemplo.csv` (Salesperson, Month, Region, Target, Actual and Status).

## Security

- **Bridge key:** without it, the bridge refuses every request. Treat the URL and the key as a password.
- **Passwords:** stored as hashes (HMAC-SHA256, 300 rounds, per-user salt). Login locks for 15 minutes after 5 wrong attempts and a session lasts 6 hours.
- **Changed rows:** before editing, the bridge checks that the row is still the one the visual read. If someone changed the sheet, the write is refused.
- **Formula injection:** text starting with `=` or `@` (or with `+` and `-` when it is not a number) is saved as text, including in the exported CSV.

Because it connects to external Google services, the visual cannot get Microsoft's certified-visual badge.

## Under the hood

A **TypeScript** visual built with `powerbi-visuals-tools`, styled with **Less**, with the bridge in **Google Apps Script**. Tests run outside Power BI without touching real spreadsheets: 27 for the visual and 12 for the bridge.

```bash
npm install
npm run start      # development server
npm run package    # builds dist/*.pbiviz
```
