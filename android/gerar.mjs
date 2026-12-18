// Gera (ou regenera) o projeto Android do app: um TWA (Trusted Web Activity), app Android que abre o site do app em
// tela cheia, feito com o Bubblewrap do Google. A fonte de tudo é twa-manifest.json (nome do pacote, endereço, cores,
// versão). Mudou algo nele? Rode de novo e faça commit do que mudar.
//
//   cd android && npm install && npm run gerar                 baixa ícones e manifest do site publicado
//   npm run gerar -- --origem http://localhost:4173/           baixa do `vite preview` local (sem internet)
//
// Sem twa-manifest.json, cria um a partir do manifest do app (primeira vez).
import { ConsoleLog, TwaGenerator, TwaManifest } from '@bubblewrap/core'
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ARQUIVO = 'twa-manifest.json'
/** Endereço oficial do app na primeira geração (depois vale o host e o startUrl do twa-manifest.json). */
const OFICIAL_INICIAL = 'https://gabrielfernandobc-sys.github.io/inst-ia-Gabriel/'
const i = process.argv.indexOf('--origem')
const origem = i > 0 ? process.argv[i + 1] : undefined
const log = new ConsoleLog('gerar')

function arquivosDeTexto(pasta) {
  return readdirSync(pasta).flatMap((n) => {
    const p = join(pasta, n)
    if (statSync(p).isDirectory()) return arquivosDeTexto(p)
    return /\.(gradle|xml|java|json|properties)$/.test(n) ? [p] : []
  })
}

let manifest
if (existsSync(ARQUIVO)) {
  manifest = await TwaManifest.fromFile(ARQUIVO)
} else {
  // Primeira vez: parte do manifest do app (publicado, ou o local com --origem, trocado depois pelo oficial).
  const url = new URL('manifest.webmanifest', origem ?? OFICIAL_INICIAL)
  manifest = await TwaManifest.fromWebManifest(url.toString())
  if (origem) {
    const paraOficial = (u) => (u ? String(u).replace(origem, OFICIAL_INICIAL) : u)
    manifest.host = new URL(OFICIAL_INICIAL).host
    manifest.iconUrl = paraOficial(manifest.iconUrl)
    manifest.maskableIconUrl = paraOficial(manifest.maskableIconUrl)
    manifest.monochromeIconUrl = paraOficial(manifest.monochromeIconUrl)
    manifest.webManifestUrl = new URL(paraOficial(manifest.webManifestUrl))
    if (manifest.fullScopeUrl) manifest.fullScopeUrl = new URL(paraOficial(manifest.fullScopeUrl))
    manifest.shortcuts.forEach((s) => {
      s.chosenIconUrl = paraOficial(s.chosenIconUrl)
      s.url = paraOficial(s.url)
    })
  }
  manifest.packageId = 'io.github.gabrielfernandobc_sys.instrumentacao'
  manifest.launcherName = 'Instrumentação'
  manifest.signingKey = { path: './android.keystore', alias: 'upload' }
  manifest.appVersionCode = 1
  manifest.appVersionName = '1.0.0'
  manifest.fallbackType = 'customtabs'
  manifest.enableNotifications = false
  manifest.generatorApp = 'bubblewrap-cli'
  await manifest.saveToFile(ARQUIVO)
}

// Com --origem, os ícones e o manifest vêm do servidor local, mas o projeto continua apontando para o site oficial.
const urlsOficiais = { iconUrl: manifest.iconUrl, maskableIconUrl: manifest.maskableIconUrl, webManifestUrl: manifest.webManifestUrl }
const atalhosOficiais = manifest.shortcuts.map((s) => s.chosenIconUrl)
if (origem) {
  const oficial = `https://${manifest.host}${manifest.startUrl}`
  const trocar = (u) => (u ? String(u).replace(oficial, origem) : u)
  manifest.iconUrl = trocar(manifest.iconUrl)
  manifest.maskableIconUrl = trocar(manifest.maskableIconUrl)
  if (manifest.webManifestUrl) manifest.webManifestUrl = new URL(trocar(manifest.webManifestUrl))
  manifest.shortcuts.forEach((s) => (s.chosenIconUrl = trocar(s.chosenIconUrl)))
}

const erro = manifest.validate()
if (erro) throw new Error(`twa-manifest.json inválido: ${erro}`)
await new TwaGenerator().createTwaProject('.', manifest, log)

if (origem) {
  Object.assign(manifest, urlsOficiais)
  manifest.shortcuts.forEach((s, k) => (s.chosenIconUrl = atalhosOficiais[k]))
  // O projeto gerado guarda o endereço do manifest (app/build.gradle e afins): volta para o oficial.
  const oficial = `https://${manifest.host}${manifest.startUrl}`
  for (const f of arquivosDeTexto('app')) {
    const t = readFileSync(f, 'utf8')
    if (t.includes(origem)) writeFileSync(f, t.replaceAll(origem, oficial))
  }
}
await manifest.saveToFile(ARQUIVO)
rmSync('store_icon.png', { force: true }) // o ícone da loja é o de loja/icone-512.png
if (origem && [ARQUIVO, ...arquivosDeTexto('app')].some((f) => readFileSync(f, 'utf8').includes(origem))) {
  throw new Error('o projeto ficou com o endereço local')
}
console.log(`Projeto Android gerado: ${manifest.packageId} → https://${manifest.host}${manifest.startUrl}`)
