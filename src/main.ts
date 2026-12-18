import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { iniciarConta } from './lib/conta/conta.svelte'

// Com "reduzir movimento" ligado no aparelho, pausa as animações SVG (SMIL) assim que aparecem.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const pausar = () => document.querySelectorAll('svg').forEach((s) => s.pauseAnimations?.())
  new MutationObserver(pausar).observe(document.body, { childList: true, subtree: true })
}

// Tabelas largas rolam na horizontal (.tabela-rolagem): com tabindex, quem usa só o teclado também consegue rolá-las.
let marcarPendente = false
new MutationObserver(() => {
  if (marcarPendente) return
  marcarPendente = true
  requestAnimationFrame(() => {
    marcarPendente = false
    document.querySelectorAll('.tabela-rolagem:not([tabindex])').forEach((e) => {
      e.setAttribute('tabindex', '0')
      e.setAttribute('role', 'region')
      if (!e.hasAttribute('aria-label')) e.setAttribute('aria-label', 'Tabela (role para o lado para ver tudo)')
    })
  })
}).observe(document.body, { childList: true, subtree: true })

const app = mount(App, { target: document.getElementById('app')! })

// Conta opcional: só baixa o código dela se a pessoa já entrou antes ou está voltando da tela do Google.
void iniciarConta()

export default app
