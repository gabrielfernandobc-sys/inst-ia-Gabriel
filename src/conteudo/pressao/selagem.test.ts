import { describe, expect, it } from 'vitest'
import { EXEMPLOS, erroPerdaSelante, FAMILIAS, recomendar, SERVICO_PADRAO, type Familia, type Medicao, type Solucao } from './selagem'

// Resposta esperada para cada serviço típico, conferida no Anexo E da N-1882 rev. F.
// Se a lógica mudar, a lição, o assistente e as perguntas geradas mudam juntos,
// e este teste mostra o que mudou.
const ESPERADO: Record<string, Solucao> = {
  'vapor-vazao': 'agua',
  'vapor-pressao': 'agua',
  'gas-comb-acima': 'seco',
  'gas-comb-abaixo': 'glicerina',
  'hidrogenio-abaixo': 'glicerina',
  'vapores-agua-abaixo': 'agua',
  'agua-resfriamento': 'proprio',
  'agua-acida-nivel': 'agua',
  'soda-pressao': 'sem-selagem',
  'soda-nivel': 'agua',
  'amina-vazao': 'proprio',
  'amina-nivel': 'diafragma',
  'glp-vazao': 'proprio',
  'glp-nivel': 'agua',
  'querosene-vazao': 'proprio',
  'querosene-nivel': 'glicerina',
  'diesel-estavel-nivel': 'glicerina',
  'diesel-instavel-vazao': 'glicerina',
  'nafta-leve-instavel': 'agua',
  'gasoleo-vazao': 'glicerina',
  'oleo-comb-nivel': 'glicerina',
  'petroleo-vazao': 'agua',
  'hc-frio-vazao': 'oleo-frio',
  'oleo-lub-pressao': 'proprio',
  'enxofre-nivel': 'sem-selagem',
}

const FAMS = Object.keys(FAMILIAS) as Familia[]
const MEDS: Medicao[] = ['pressao', 'vazao', 'nivel']
const CONDS = ['acimaPossivel', 'formaSolidos', 'solidos', 'parafina', 'fundoQuente', 'enxofreAbaixo', 'corrosivo', 'oxidante'] as const

/** Todas as combinações de família, medição e condições. */
function* todos() {
  for (const familia of FAMS)
    for (const medicao of MEDS)
      for (let m = 0; m < 1 << CONDS.length; m++) {
        const s = { ...SERVICO_PADRAO, familia, medicao }
        CONDS.forEach((k, i) => (s[k] = Boolean(m & (1 << i))))
        yield s
      }
}

describe('selagem (N-1882 rev. F)', () => {
  it('cada exemplo tem a resposta do Anexo E', () => {
    expect(Object.keys(ESPERADO).sort()).toEqual(EXEMPLOS.map((e) => e.id).sort())
    for (const e of EXEMPLOS) expect(recomendar(e.servico).solucao, e.id).toBe(ESPERADO[e.id])
  })

  it('toda combinação dá uma resposta completa', () => {
    for (const s of todos()) {
      const r = recomendar(s)
      expect(r.motivos.length, `${s.familia}/${s.medicao}`).toBeGreaterThan(0)
      expect(r.norma.length, `${s.familia}/${s.medicao}`).toBeGreaterThan(0)
      expect(r.arranjo.length).toBeGreaterThan(10)
    }
  })

  it('nunca indica selo remoto em vazão (9.3.3.5)', () => {
    for (const s of todos()) if (s.medicao === 'vazao') expect(recomendar(s).solucao).not.toBe('diafragma')
  })

  it('gás e vapor não têm nível no Anexo E; gás com transmissor acima dispensa selagem (nota 1)', () => {
    for (const s of todos()) {
      if (FAMILIAS[s.familia].fase !== 'gas') continue
      const r = recomendar(s)
      if (s.medicao === 'nivel') expect(r.solucao).toBe('na')
      else if (s.familia !== 'vapor-dagua' && s.acimaPossivel) expect(r.solucao).toBe('seco')
      else expect(['glicerina', 'agua']).toContain(r.solucao)
    }
  })

  it('selante nas linhas (água, glicerina, óleo) sempre com o transmissor abaixo', () => {
    for (const s of todos()) {
      const r = recomendar(s)
      if (r.solucao === 'agua' || r.solucao === 'glicerina' || r.solucao === 'oleo-frio') expect(r.transmissor).toBe('abaixo')
    }
  })

  it('perda de selante na alta faz ler menos; na baixa, mais', () => {
    expect(erroPerdaSelante(1.26, 0.75, 300, 'alta')).toBeCloseTo(-153, 6)
    expect(erroPerdaSelante(1.26, 0.75, 300, 'baixa')).toBeCloseTo(153, 6)
  })
})
