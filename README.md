# Instrumentação Industrial — App de Aprendizado

App interativo para aprender, testar e tirar dúvidas de instrumentação industrial e analítica, com foco em técnicos e no contexto de refinaria (simbologia ISA 5.1, P&ID, normas ISA/IEC/API/NR/Petrobras e animações).

Funciona no navegador e pode ser instalado no celular (PWA), inclusive offline.

## Rodar localmente

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run check    # checagem de tipos
npm run build    # gera dist/
```

## Publicação

Cada push na branch `main` publica no GitHub Pages pelo workflow `.github/workflows/deploy.yml`.
Na primeira vez, ative em **Settings › Pages › Build and deployment › Source: GitHub Actions**.

## Estrutura

- `src/lib/modulos.ts` — catálogo de trilhas e módulos.
- `src/lib/progresso.svelte.ts` — progresso salvo no aparelho (localStorage).
- `src/lib/rota.svelte.ts` — rotas por hash (`#/modulo/...`), compatível com o Pages.
- `src/pages/` — telas (Início, Módulos, Módulo, Progresso, Sobre).
- `src/components/AnimacaoMalha.svelte` — exemplo de animação SVG de malha de controle.

Stack: Vite + Svelte 5 + TypeScript + vite-plugin-pwa. As animações 3D (Three.js) entram nos próximos módulos.

## Sobre as normas

O conteúdo explica as normas com textos e animações próprios, sem reproduzir o texto delas. Consulte sempre a edição oficial.
