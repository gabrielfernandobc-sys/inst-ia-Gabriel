// Testes de tela (Playwright): abrem o app já compilado (npm run build) e percorrem todas as páginas no
// desktop e no celular. Rodam com `npm run e2e` e no GitHub Actions a cada PR (.github/workflows/testes.yml).
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  // *.e2e.ts, para o vitest (que pega *.test.ts e *.spec.ts) não tentar rodar estes arquivos
  testMatch: '**/*.e2e.ts',
  timeout: 10 * 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4173/',
    serviceWorkers: 'block',
    trace: 'off',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
