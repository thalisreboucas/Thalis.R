---
title: "thr Planilhas: Google Sheets dentro do Power BI"
author: "Thalis Rebouças"
date: 2026-12-03
slug: googlesheetsthr
description: "Visual personalizado para lançar, editar, importar e exportar dados de uma planilha do Google Sheets sem sair do relatório do Power BI."
tags: ["power bi", "typescript", "google sheets", "apps script"]
categories: ["projetos"]
image: "images/posts/googlesheetsthr/formulario.jpg"
---

O **thr Planilhas** é um visual personalizado do Power BI para **adicionar, editar, importar e exportar** dados de uma planilha do Google Sheets sem sair do relatório. Junto vem o **thr Formulário**, um segundo visual só com o formulário de entrada. A ponte entre o Power BI e a planilha é um script do Google Apps Script que o próprio visual gera.

- Código e download: [github.com/thalisreboucas/googlesheetsthr](https://github.com/thalisreboucas/googlesheetsthr)
- Versão atual: Beta 2 (1.1.0.0), arquivos na pasta `dist`

![Formulário com a tabela da planilha](/images/posts/googlesheetsthr/formulario.jpg)

## O que ele faz

- **Formulário:** cria linhas novas e edita as existentes. As listas suspensas vêm da validação de dados da planilha ou de campos do modelo do Power BI.
- **Modo planilha:** grade editável que aceita copiar e colar do Excel e do Google Sheets. As alterações ficam pendentes até salvar.
- **Importação:** aceita .xlsx e .csv e casa as colunas com a planilha pelo nome.
- **Exportação:** gera CSV no formato do Excel brasileiro.
- **Abas e colunas:** cria abas e colunas novas de dentro do visual.
- **Usuário e senha:** quem tem o relatório vê a planilha, mas para lançar ou editar precisa entrar com login.
- **Aparência:** tema claro, escuro ou automático e cor do botão de envio configurável.

![Modo planilha com alterações pendentes](/images/posts/googlesheetsthr/planilha.jpg)

![Somente leitura, com login no lugar do formulário](/images/posts/googlesheetsthr/somente-leitura.jpg)

![Gestão de usuários](/images/posts/googlesheetsthr/usuarios.jpg)

![Tema escuro com filtro de região](/images/posts/googlesheetsthr/escuro.jpg)

### thr Formulário

![Formulário vertical](/images/posts/googlesheetsthr/form-vertical.jpg)

![Formulário horizontal](/images/posts/googlesheetsthr/form-horizontal.jpg)

## Como usar

1. Baixe o `thr-planilhas.pbiviz` e/ou o `thr-formulario.pbiviz` da pasta `dist`.
2. No Power BI, em Visualizações, clique em **…** › **Importar um visual de um arquivo**.
3. Coloque o visual na página e, no modo de edição, clique na engrenagem para abrir **Configurar conexão**.
4. Clique em **Copiar código**. O código da ponte já vem com uma chave secreta.
5. Abra `script.new`, cole o código e salve. Implante como app da Web com "Executar como: eu" e "Quem pode acessar: qualquer pessoa".
6. Cole no visual a URL que termina em `/exec` e o link da planilha, e salve.
7. Opcional: clique em **Proteger com senha** para criar o administrador e adicione outras pessoas em **Usuários**.

![Tela de configuração da conexão](/images/posts/googlesheetsthr/configuracao.jpg)

Para testar a importação, use o arquivo `exemplos/metas-exemplo.csv` (Vendedor, Mês, Região, Meta, Realizado e Status).

## Segurança

- **Chave da ponte:** sem ela, a ponte recusa qualquer pedido. A URL e a chave devem ser tratadas como senha.
- **Senhas:** guardadas como hash (HMAC-SHA256, 300 rodadas, sal por usuário). O login trava por 15 minutos depois de 5 tentativas erradas e a sessão dura 6 horas.
- **Linhas alteradas:** antes de editar, a ponte confere se a linha ainda é a mesma que o visual leu. Se alguém mexeu na planilha, a gravação é recusada.
- **Injeção de fórmulas:** texto que começa com `=` ou `@` (ou com `+` e `-` quando não é número) é salvo como texto, inclusive no CSV exportado.

Por conectar a serviços externos do Google, o visual não pode receber o selo de visual certificado da Microsoft.

## Por dentro

Visual em **TypeScript** com `powerbi-visuals-tools`, estilos em **Less** e a ponte em **Google Apps Script**. Os testes rodam fora do Power BI, sem tocar em planilhas reais: 27 do visual e 12 da ponte.

```bash
npm install
npm run start      # servidor de desenvolvimento
npm run package    # gera dist/*.pbiviz
```
