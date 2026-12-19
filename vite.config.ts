import { svelte } from '@sveltejs/vite-plugin-svelte'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { SITE, contaConfigurada } from './src/lib/site.ts'

// No GitHub Pages o app fica em /<nome-do-repo>/. O workflow define BASE_PATH.
const base = process.env.BASE_PATH ?? '/'
const pacote = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }

/**
 * Política de segurança de conteúdo: o app só carrega código, estilos, imagens e dados do próprio endereço. Vai como
 * <meta> porque o GitHub Pages não deixa configurar cabeçalhos; na Cloudflare Pages vai também no _headers. Só no
 * build: o servidor de desenvolvimento usa WebSocket e scripts próprios. 'unsafe-inline' em style-src é pelos
 * atributos style dos componentes. Com a conta opcional ligada, o app também conversa com o Supabase (login e
 * progresso); a tela do Google é uma página à parte, fora desta regra.
 */
const conexoes = ["'self'", ...(contaConfigurada() ? [new URL(SITE.conta.supabaseUrl).origin] : [])]
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src ${conexoes.join(' ')}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

function escaparHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Preenche as etiquetas de SEO do index.html com os dados de src/lib/site.ts e põe a CSP no build. */
function paginaInicial(): Plugin {
  return {
    name: 'instrumentacao:pagina-inicial',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const jsonLd = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: SITE.nome,
          url: SITE.url,
          description: SITE.descricao,
          inLanguage: 'pt-BR',
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Qualquer navegador moderno; Android, iOS, Windows, macOS, Linux',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
          author: { '@type': 'Person', name: SITE.titular },
          audience: { '@type': 'Audience', audienceType: 'Técnicos, estudantes e engenheiros de instrumentação' },
        }).replace(/</g, '\\u003c')
        const saida = html
          .replaceAll('__SITE_NOME__', escaparHtml(SITE.nome))
          .replaceAll('__SITE_DESCRICAO__', escaparHtml(SITE.descricao))
          .replaceAll('__SITE_URL__', escaparHtml(SITE.url))
          .replaceAll('__SITE_TITULAR__', escaparHtml(SITE.titular))
          .replace('__JSON_LD__', jsonLd)
        if (ctx.server) return saida
        return saida.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
      },
    },
  }
}

/**
 * Licenças de terceiros: junta, a cada build, a licença de cada pacote que entra no app (e no service worker) em
 * licencas-terceiros.txt, como a licença MIT pede. Pacote novo entra sozinho.
 */
function licencasTerceiros(): Plugin {
  // O service worker é montado pelo Workbox depois do bundle; estes pacotes vão nele.
  const SEMPRE = ['vite', 'workbox-core', 'workbox-routing', 'workbox-precaching', 'workbox-strategies', 'workbox-window']
  return {
    name: 'instrumentacao:licencas-terceiros',
    apply: 'build',
    generateBundle() {
      const nomes = new Set(SEMPRE)
      for (const id of this.getModuleIds()) {
        const m = id.replace(/\\/g, '/').match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)
        if (m) nomes.add(m[1])
      }
      const blocos: string[] = []
      for (const nome of [...nomes].sort()) {
        const pasta = join('node_modules', nome)
        if (!existsSync(join(pasta, 'package.json'))) continue
        const info = JSON.parse(readFileSync(join(pasta, 'package.json'), 'utf8')) as { version?: string; license?: string; homepage?: string }
        const arquivo = readdirSync(pasta).find((f) => /^(licen[cs]e|copying)(\.|$)/i.test(f))
        const texto = arquivo ? readFileSync(join(pasta, arquivo), 'utf8').trim() : `Licença: ${info.license ?? 'não informada'}`
        blocos.push(`${nome} ${info.version ?? ''} (${info.license ?? '?'})${info.homepage ? `\n${info.homepage}` : ''}\n\n${texto}`)
      }
      const cabecalho = `${SITE.nome}: licenças dos componentes de software livre usados no app.\nO app em si não é software livre: veja ${SITE.url}#/direitos.\n`
      this.emitFile({
        type: 'asset',
        fileName: 'licencas-terceiros.txt',
        source: [cabecalho, ...blocos].join(`\n\n${'='.repeat(72)}\n\n`) + '\n',
      })
    },
  }
}

/**
 * Cabeçalhos HTTP para a Cloudflare Pages (arquivo _headers no build): a mesma CSP da <meta>, mais o que só funciona
 * por cabeçalho (frame-ancestors e X-Frame-Options: nenhum site abre o app dentro de um quadro) e o cache dos arquivos
 * com hash. O GitHub Pages ignora o arquivo.
 */
function cabecalhos(): Plugin {
  return {
    name: 'instrumentacao:cabecalhos',
    apply: 'build',
    generateBundle() {
      const regras = [
        `${base}*`,
        `  Content-Security-Policy: ${CSP}; frame-ancestors 'none'`,
        '  X-Frame-Options: DENY',
        '  X-Content-Type-Options: nosniff',
        '  Referrer-Policy: strict-origin-when-cross-origin',
        '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
        `${base}assets/*`,
        '  Cache-Control: public, max-age=31536000, immutable',
        `${base}sw.js`,
        '  Cache-Control: no-cache',
      ]
      this.emitFile({ type: 'asset', fileName: '_headers', source: regras.join('\n') + '\n' })
    },
  }
}

/**
 * Aviso de autoria no início de cada arquivo de código publicado, depois da compactação (que apaga os comentários). Quem
 * copiar o código do site leva junto o nome do titular e o endereço oficial, o que também serve de prova de autoria.
 */
const avisoAutoria = `/*! ${SITE.nome} (${SITE.url}). © ${SITE.anoInicio} ${SITE.titular}. Todos os direitos reservados: cópia, republicação e uso comercial proibidos sem autorização (${SITE.url}#/termos). */`

export default defineConfig({
  base,
  define: {
    __VERSAO_APP__: JSON.stringify(pacote.version),
  },
  build: {
    // Sem mapas de código-fonte: o site publica só o código compactado.
    sourcemap: false,
    rolldownOptions: { output: { postBanner: avisoAutoria } },
  },
  plugins: [
    svelte(),
    paginaInicial(),
    licencasTerceiros(),
    cabecalhos(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: base,
        name: 'Instrumentação Industrial: aprenda e teste',
        short_name: 'Instrumentação',
        description: SITE.descricao,
        lang: 'pt-BR',
        dir: 'ltr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'any',
        background_color: '#0f1720',
        theme_color: '#0f1720',
        categories: ['education', 'productivity'],
        prefer_related_applications: false,
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Buscar no app', short_name: 'Buscar', url: `${base}#/duvidas`, icons: [{ src: 'atalho-buscar.png', sizes: '96x96', type: 'image/png' }] },
          { name: 'Simulações', url: `${base}#/simulacoes`, icons: [{ src: 'atalho-simulacoes.png', sizes: '96x96', type: 'image/png' }] },
          { name: 'Cálculos', url: `${base}#/calculos`, icons: [{ src: 'atalho-calculos.png', sizes: '96x96', type: 'image/png' }] },
        ],
        screenshots: [
          { src: 'loja/tela-celular-1.png', sizes: '1080x1920', type: 'image/png', form_factor: 'narrow', label: 'Lição com animação da malha de controle' },
          { src: 'loja/tela-celular-2.png', sizes: '1080x1920', type: 'image/png', form_factor: 'narrow', label: 'Simulação de malha no editor de P&ID' },
          { src: 'loja/tela-desktop-1.png', sizes: '1920x1080', type: 'image/png', form_factor: 'wide', label: 'Início com os módulos e as abas práticas' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Imagens da loja e de compartilhamento não precisam ir para o cache offline. O código da conta opcional
        // (nuvem-*.js, com o cliente do Supabase) só é baixado por quem entra: fica num cache próprio, na primeira vez.
        globIgnores: ['**/loja/**', '**/og-imagem.png', '**/assets/nuvem-*.js'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: /\/assets\/nuvem-[\w-]+\.js$/,
            handler: 'CacheFirst',
            options: { cacheName: 'instrumentacao-conta', expiration: { maxEntries: 2 } },
          },
        ],
      },
    }),
  ],
})
