import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'

// Com "reduzir movimento" ligado no aparelho, pausa as animações SVG (SMIL) assim que aparecem.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const pausar = () => document.querySelectorAll('svg').forEach((s) => s.pauseAnimations?.())
  new MutationObserver(pausar).observe(document.body, { childList: true, subtree: true })
}

const app = mount(App, { target: document.getElementById('app')! })

export default app
