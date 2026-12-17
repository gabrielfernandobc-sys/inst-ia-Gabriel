import { describe, expect, it } from 'vitest'
import { EXEMPLOS, erroPerdaSelante, recomendar, SERVICO_PADRAO, type Solucao } from './selagem'

// Resposta esperada para cada serviço típico: se a lógica mudar, a lição, o assistente
// e as perguntas geradas mudam juntos, e este teste mostra o que mudou.
const ESPERADO: Record<string, Solucao> = {
  'vapor-vazao': 'agua',
  'vapor-pressao': 'agua',
  'glp-nivel': 'glicerina',
  'propano-vazao': 'glicerina',
  'butano-vazao': 'glicerina',
  'diesel-vazao': 'proprio',
  'qav-nivel': 'proprio',
  'agua-resfriamento': 'proprio',
  'agua-caldeira': 'agua',
  'gas-combustivel': 'seco',
  'gas-topo': 'glicerina',
  'gas-umido-acima': 'seco',
  'residuo-nivel': 'diafragma',
  'oleo-combustivel': 'reavaliar',
  'soda-nivel': 'diafragma',
  'agua-acida-nivel': 'diafragma',
  'acido-vazao': 'especifico',
  'cloro-vazao': 'especifico',
}

describe('selagem', () => {
  it('cada exemplo tem resposta esperada', () => {
    expect(Object.keys(ESPERADO).sort()).toEqual(EXEMPLOS.map((e) => e.id).sort())
    for (const e of EXEMPLOS) expect(recomendar(e.servico).solucao, e.id).toBe(ESPERADO[e.id])
  })

  it('selante mais pesado põe o transmissor abaixo; mais leve, acima', () => {
    for (const e of EXEMPLOS) {
      const r = recomendar(e.servico)
      if (r.selanteMaisPesado === true) expect(r.transmissor, e.id).toBe('abaixo')
      if (r.selanteMaisPesado === false) expect(r.transmissor, e.id).toBe('acima')
    }
  })

  it('nunca recomenda selo diafragma em vazão (N-1882 rev. D, 9.3.5.6)', () => {
    const marcas = ['corrosivo', 'viscoso', 'congela', 'vaporiza', 'vacuo'] as const
    for (const fase of ['liquido', 'gas-umido'] as const)
      for (const base of ['hidrocarboneto', 'aquoso', 'oxidante'] as const)
        for (let m = 0; m < 1 << marcas.length; m++) {
          const s = { ...SERVICO_PADRAO, fase, base, medicao: 'vazao' as const, acimaPossivel: false }
          marcas.forEach((k, i) => (s[k] = Boolean(m & (1 << i))))
          const r = recomendar(s)
          expect(r.solucao).not.toBe('diafragma')
          expect(r.motivos.length).toBeGreaterThan(0)
          expect(r.norma.length).toBeGreaterThan(0)
        }
  })

  it('em pressão, vácuo sozinho não leva a selo diafragma (N-1882 rev. D, 9.3.5.6)', () => {
    for (const base of ['hidrocarboneto', 'aquoso'] as const)
      for (const vaporiza of [false, true]) {
        const r = recomendar({ ...SERVICO_PADRAO, base, medicao: 'pressao', vacuo: true, vaporiza })
        expect(r.solucao).not.toBe('diafragma')
      }
  })

  it('glicerina nunca em processo aquoso nem com oxidante', () => {
    const marcas = ['corrosivo', 'viscoso', 'congela', 'vaporiza', 'vacuo'] as const
    for (const medicao of ['vazao', 'nivel', 'pressao'] as const)
      for (const base of ['aquoso', 'oxidante'] as const)
        for (let m = 0; m < 1 << marcas.length; m++) {
          const s = { ...SERVICO_PADRAO, base, medicao }
          marcas.forEach((k, i) => (s[k] = Boolean(m & (1 << i))))
          expect(recomendar(s).solucao).not.toBe('glicerina')
        }
  })

  it('perda de selante na alta faz ler menos; na baixa, mais', () => {
    expect(erroPerdaSelante(1.16, 0.7, 300, 'alta')).toBeCloseTo(-138, 6)
    expect(erroPerdaSelante(1.16, 0.7, 300, 'baixa')).toBeCloseTo(138, 6)
  })
})
