// Gera as imagens de lançamento a partir do app compilado (rode `npm run build` antes):
//   public/og-imagem.png            prévia ao compartilhar o link (1200×630)
//   public/atalho-*.png             ícones dos atalhos do app instalado (96×96)
//   public/loja/tela-*.png          telas do manifest (instalação no Android)
//   android/loja/*.png              ícone, imagem de destaque e telas para a ficha da Google Play
// Uso: npm run imagens
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const PORTA = 4175
const BASE = `http://localhost:${PORTA}/`
const CHAVE_ACEITE = 'instrumentacao:aceite:v1'
const versaoTermos = readFileSync('src/lib/site.ts', 'utf8').match(/versao: '([^']+)'/)[1]

mkdirSync('public/loja', { recursive: true })
mkdirSync('android/loja/telas', { recursive: true })

// Node direto (e não npx), para servidor.kill() encerrar o próprio vite.
const servidor = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORTA), '--strictPort', '--bypass-lock'], { stdio: 'ignore' })
async function esperarServidor() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(BASE)).ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('vite preview não subiu')
}

// ---------- Arte (HTML desenhado aqui, nas cores do app) ----------
const COR = { fundo: '#0f1720', superficie: '#16212d', borda: '#2a3a4c', texto: '#e8eef5', texto2: '#9fb0c3', destaque: '#f5a524', fluido: '#38bdf8', tubo: '#3a4b5f' }

function balao(x, y, l1, l2, r = 34) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${COR.superficie}" stroke="${COR.destaque}" stroke-width="4"/>
    <line x1="${-r}" y1="0" x2="${r}" y2="0" stroke="${COR.destaque}" stroke-width="3"/>
    <text y="-9" text-anchor="middle" font-size="22" font-weight="700" fill="${COR.texto}">${l1}</text>
    <text y="25" text-anchor="middle" font-size="19" font-weight="700" fill="${COR.texto}">${l2}</text></g>`
}

/** Malha de vazão FT-101 → FIC-101 → FV-101, no estilo dos desenhos do app. */
function malha(w, h) {
  const y = h * 0.72
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial, Helvetica, sans-serif">
    <rect x="0" y="${y - 16}" width="${w}" height="32" fill="${COR.tubo}" rx="4"/>
    <rect x="0" y="${y - 8}" width="${w}" height="16" fill="${COR.fluido}" opacity="0.85"/>
    ${[0.08, 0.3, 0.52, 0.86].map((f) => `<path d="M${w * f} ${y - 7} l18 7 -18 7z" fill="#e0f2fe"/>`).join('')}
    <rect x="${w * 0.22 - 4}" y="${y - 30}" width="8" height="60" fill="${COR.texto2}"/>
    <path d="M${w * 0.68 - 30} ${y - 26} l60 52 v-52 l-60 52z" fill="${COR.superficie}" stroke="${COR.texto}" stroke-width="4" stroke-linejoin="round"/>
    <line x1="${w * 0.68}" y1="${y}" x2="${w * 0.68}" y2="${y - 70}" stroke="${COR.texto}" stroke-width="4"/>
    <path d="M${w * 0.68 - 30} ${y - 70} a30 30 0 0 1 60 0z" fill="${COR.superficie}" stroke="${COR.texto}" stroke-width="4"/>
    <line x1="${w * 0.22}" y1="${y - 30}" x2="${w * 0.22}" y2="${h * 0.33 + 34}" stroke="${COR.texto2}" stroke-width="3" stroke-dasharray="10 7"/>
    <path d="M${w * 0.22 + 34} ${h * 0.33} H${w * 0.45 - 34}" stroke="${COR.texto2}" stroke-width="3" stroke-dasharray="10 7" fill="none"/>
    <path d="M${w * 0.45 + 34} ${h * 0.33} H${w * 0.68} V${y - 100}" stroke="${COR.texto2}" stroke-width="3" stroke-dasharray="10 7" fill="none"/>
    ${balao(w * 0.22, h * 0.33, 'FT', '101')}
    ${balao(w * 0.45, h * 0.33, 'FIC', '101')}
  </svg>`
}

function arte({ largura, altura, titulo, subtitulo, chips }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{box-sizing:border-box;margin:0}
    body{width:${largura}px;height:${altura}px;overflow:hidden;font-family:system-ui,'Segoe UI',Roboto,Arial,sans-serif;color:${COR.texto};
      background:radial-gradient(120% 120% at 100% 0%, rgba(245,165,36,.18), transparent 55%), ${COR.fundo}}
    .wrap{display:grid;grid-template-columns:1.05fr 1fr;align-items:center;height:100%;padding:0 ${largura * 0.055}px;gap:${largura * 0.03}px}
    .marca{display:flex;align-items:center;gap:14px;font-size:${altura * 0.045}px;color:${COR.texto2};margin-bottom:${altura * 0.05}px}
    .marca img{width:${altura * 0.09}px;height:${altura * 0.09}px}
    h1{font-size:${altura * 0.095}px;line-height:1.05;letter-spacing:-.02em}
    h1 strong{color:${COR.destaque}}
    p{margin-top:${altura * 0.04}px;font-size:${altura * 0.043}px;line-height:1.35;color:${COR.texto2}}
    .chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:${altura * 0.05}px}
    .chips span{border:2px solid ${COR.borda};border-radius:99px;padding:6px 16px;font-size:${altura * 0.034}px;font-weight:600;color:${COR.texto}}
    .arte{background:${COR.superficie};border:2px solid ${COR.borda};border-radius:24px;padding:12px}
    .arte svg{width:100%;height:auto;display:block}
  </style></head><body><div class="wrap"><div>
    <div class="marca"><img src="${BASE}favicon.svg">Instrumentação Industrial</div>
    <h1>${titulo}</h1><p>${subtitulo}</p>
    <div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div>
  </div><div class="arte">${malha(520, 360)}</div></div></body></html>`
}

function icone(d, tamanho, cantos) {
  return `<!doctype html><html><head><style>*{margin:0}body{width:${tamanho}px;height:${tamanho}px;background:transparent}</style></head><body>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${tamanho}" height="${tamanho}">
    <rect width="32" height="32" rx="${cantos}" fill="${COR.fundo}"/>
    <g transform="translate(5.6 5.6) scale(0.65)"><path d="${d}" fill="none" stroke="${COR.destaque}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>
  </svg></body></html>`
}

// ---------- Execução ----------
await esperarServidor()
const navegador = await chromium.launch()
try {
  const abas = readFileSync('src/lib/abas.ts', 'utf8')
  const desenho = (nome) => abas.match(new RegExp(`nome: '${nome}'[^\\n]*?d: '([^']+)'`))[1]

  // Prévia de compartilhamento e imagem de destaque da Play
  const p = await navegador.newPage({ viewport: { width: 1200, height: 630 } })
  await p.setContent(arte({ largura: 1200, altura: 630, titulo: 'Aprenda como no <strong>campo</strong>, teste o que sabe.', subtitulo: 'P&amp;ID, malhas de controle, medição, Fieldbus e comunicadores HART, com animações e as normas usadas em refinaria.', chips: ['ISA 5.1', 'Malhas', 'Fieldbus', 'HART', 'NR-10 e NR-13'] }), { waitUntil: 'networkidle' })
  await p.screenshot({ path: 'public/og-imagem.png' })
  await p.setViewportSize({ width: 1024, height: 500 })
  await p.setContent(arte({ largura: 1024, altura: 500, titulo: 'Aprenda como no <strong>campo</strong>.', subtitulo: 'Instrumentação industrial com animações, simulações e as normas de refinaria.', chips: ['P&amp;ID', 'Malhas', 'Fieldbus', 'HART'] }), { waitUntil: 'networkidle' })
  await p.screenshot({ path: 'android/loja/imagem-destaque-1024x500.png' })

  // Ícone da Play (512×512, PNG de 32 bits com alfa). A loja recorta os cantos com a própria máscara, então o fundo
  // vai quase até a borda; os cantos levemente arredondados (que a máscara corta) garantem o canal alfa no PNG.
  const favicon = readFileSync('public/favicon.svg', 'utf8').replace('rx="14"', 'rx="2"')
  await p.setViewportSize({ width: 512, height: 512 })
  await p.setContent(`<!doctype html><style>*{margin:0}svg{display:block;width:512px;height:512px}</style>${favicon}`)
  await p.screenshot({ path: 'android/loja/icone-512.png', omitBackground: true })

  // Ícones dos atalhos do app instalado
  await p.setViewportSize({ width: 96, height: 96 })
  for (const [arquivo, aba] of [['atalho-buscar', 'duvidas'], ['atalho-simulacoes', 'simulacoes'], ['atalho-calculos', 'calculos']]) {
    await p.setContent(icone(desenho(aba), 96, 7))
    await p.screenshot({ path: `public/${arquivo}.png`, omitBackground: true })
  }
  await p.close()

  // Telas do app (tema escuro, termos já aceitos)
  /** Rola até a parte que interessa (`alvo`) e, se preciso, clica antes num botão (`clicar`). */
  async function tela(rota, arquivo, viewport, escala, { alvo, clicar } = {}) {
    const ctx = await navegador.newContext({ viewport, deviceScaleFactor: escala, colorScheme: 'dark', serviceWorkers: 'block', isMobile: viewport.width < 600, hasTouch: viewport.width < 600 })
    await ctx.addInitScript(([k, v]) => localStorage.setItem(k, JSON.stringify({ versao: v, em: new Date().toISOString() })), [CHAVE_ACEITE, versaoTermos])
    const pg = await ctx.newPage()
    await pg.goto(`${BASE}#/${rota}`)
    await pg.waitForFunction(() => !document.querySelector('.carregando'))
    if (clicar) await pg.getByRole(clicar.papel, { name: clicar.nome }).first().click()
    if (alvo) {
      await pg.locator(alvo).first().evaluate((e) => {
        const topo = document.querySelector('.topo')?.getBoundingClientRect().height ?? 0
        window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - topo - 12, behavior: 'instant' })
      })
    }
    await pg.waitForTimeout(1500)
    await pg.screenshot({ path: arquivo })
    await ctx.close()
  }
  const CELULAR = { width: 360, height: 640 }
  const LARGA = { width: 1280, height: 720 }
  const SIMULACAO = { alvo: '.area', clicar: { papel: 'tab', nome: '▶ Simular' } }
  await tela('modulo/pid-isa-5-1/licao/malhas', 'public/loja/tela-celular-1.png', CELULAR, 3)
  await tela('simulacoes/exemplo/vazao', 'public/loja/tela-celular-2.png', CELULAR, 3, SIMULACAO)
  await tela('', 'public/loja/tela-desktop-1.png', LARGA, 1.5)
  // Telas para a ficha da Play (9:16, 1080×1920)
  const PLAY = [
    ['', '1-inicio'],
    ['modulo/pid-isa-5-1/licao/malhas', '2-licao-animada'],
    ['simulacoes/exemplo/vazao', '3-simulacao-malha', SIMULACAO],
    ['calculos/pressao-coluna', '4-calculadora', { alvo: '.painel', clicar: { papel: 'button', nome: 'Calcular e animar' } }],
    ['fieldbus/barreiras', '5-fieldbus-barreira', { alvo: 'svg[viewBox="0 0 400 214"]' }],
    ['comunicadores/475', '6-comunicador', { alvo: '.aparelho', clicar: { papel: 'button', nome: 'Ligar' } }],
  ]
  for (const [rota, nome, opcoes] of PLAY) await tela(rota, `android/loja/telas/${nome}.png`, CELULAR, 3, opcoes)
} finally {
  await navegador.close()
  servidor.kill()
}
console.log('Imagens geradas.')
