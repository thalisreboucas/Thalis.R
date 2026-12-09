---
title: "tablethr: DRE, DFC e Balanço no Power BI"
author: "Thalis Rebouças"
date: 2026-12-02
slug: tablethr
description: "Visual personalizado do Power BI para montar demonstrativos financeiros e matrizes no padrão IBCS, com fórmulas, análises vertical e horizontal e exportação."
tags: ["power bi", "typescript", "finanças"]
categories: ["projetos"]
image: "images/posts/tablethr/banner.jpg"
---

O **tablethr** é um visual personalizado do Power BI para montar **DRE, DFC, Balanço Patrimonial** e **matrizes** com cara de relatório financeiro, no padrão IBCS. A ideia é configurar tudo dentro do próprio visual: subtotais, linhas calculadas, análises e formatação, sem escrever uma medida DAX para cada linha do demonstrativo.

- Código e download: [github.com/thalisreboucas/tablethr](https://github.com/thalisreboucas/tablethr)
- Versão atual: [tablethr-latest.pbiviz (v1.96)](https://github.com/thalisreboucas/tablethr/raw/main/dist/tablethr-latest.pbiviz)
- Licença: MIT

![DRE expandida](/images/posts/tablethr/dre-expandida.jpg)

## O que ele faz

| Área | Recursos |
|---|---|
| DRE e DFC | Grupos e contas que expandem e recolhem, linhas calculadas (Receita Líquida, EBITDA...), estilos de subtotal, KPI e total, negativos entre parênteses |
| Balanço Patrimonial | Ativo, Passivo e PL lado a lado, com indicadores |
| Fórmulas | Motor no estilo Excel que referencia as linhas pelo nome: `[Receita Bruta] + [Deduções]` |
| Análises | AV %, AH % contra o período anterior, YoY %, acumulado no ano e média móvel |
| Períodos | Filtro de ano e mês na barra do visual, colunas por mês ou por ano, total e média |
| Studio | Tela de edição: clique para editar a linha, botão direito para inserir, temas, fontes, moeda e casas decimais |
| Modo Matriz | Tabela independente com agrupamento, busca, filtro por coluna, totais, colunas calculadas e painel de gráficos |
| Spec JSON | A configuração inteira vira um JSON que dá para copiar entre relatórios |
| Exportação | Excel (.xlsx) e PDF direto do visual |

### DRE resumida com linhas calculadas

![DRE resumida](/images/posts/tablethr/dre-resumo.jpg)

### Análise vertical

![Análise vertical](/images/posts/tablethr/analise-vertical.jpg)

### Studio, a tela de edição

![Studio](/images/posts/tablethr/studio-editor.jpg)

### Modo Matriz e painel de gráficos

![Modo Matriz](/images/posts/tablethr/modo-matriz.jpg)

![Matriz com gráficos](/images/posts/tablethr/matriz-graficos.jpg)

## Como usar

1. Baixe o `tablethr-latest.pbiviz` no repositório.
2. No Power BI Desktop, em Visualizações, clique em **…** › **Importar um visual de um arquivo** e escolha o arquivo.
3. Ligue os campos: **Linhas** (Grupo › Conta), **Data** (Ano › Mês) e **Valores**.
4. Se quiser partir de um modelo pronto, importe o spec de exemplo da pasta `examples/` em **Formatar › Editar tabela › Abrir tela de edição**.

A pasta `examples/` tem uma base fictícia de 24 meses (`dados-dre-exemplo.csv`) e a configuração da DRE (`spec-dre-exemplo.json`), as mesmas usadas para gerar as telas acima.

## Por dentro

O visual é escrito em **TypeScript** com componentes **React**, estilos em **Less** e empacotado com o `powerbi-visuals-tools` (Node.js 18+). Tem uma bateria de testes de usabilidade rodando em Chrome headless.

```bash
npm install
pbiviz start      # servidor de desenvolvimento
pbiviz package    # gera o .pbiviz em dist/
```
