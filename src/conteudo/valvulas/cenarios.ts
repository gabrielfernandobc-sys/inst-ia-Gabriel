// Cenários de refinaria para escolher a posição de falha da válvula (prática e perguntas geradas).

export type Falha = 'FC' | 'FO'

export interface Cenario {
  id: string
  texto: string
  certo: Falha
  porque: string
}

export const CENARIOS_FALHA: Cenario[] = [
  { id: 'gas-forno', texto: 'Válvula de gás combustível dos queimadores do forno', certo: 'FC', porque: 'Sem controle, cortar o combustível evita superaquecimento dos tubos e do forno.' },
  { id: 'agua-condensador', texto: 'Água de resfriamento do condensador de topo da coluna', certo: 'FO', porque: 'Perder resfriamento faz a pressão da coluna subir até abrir as PSVs.' },
  { id: 'carga-forno', texto: 'Vazão de carga de um passe do forno', certo: 'FO', porque: 'Tubo com chama e sem fluxo coqueia e pode romper. Manter o fluxo é o lado seguro.' },
  { id: 'vapor-refervedor', texto: 'Vapor para o refervedor de fundo', certo: 'FC', porque: 'Cortar o aquecimento evita sobrepressão e superaquecimento no fundo da coluna.' },
  { id: 'antissurge', texto: 'Válvula de reciclo antissurge do compressor', certo: 'FO', porque: 'Abrir o reciclo protege o compressor contra surge quando o controle falha.' },
  { id: 'quimico', texto: 'Injeção de inibidor químico dosada por bomba com válvula de controle', certo: 'FC', porque: 'Sem controle, injetar em excesso pode contaminar o produto; o usual é fechar.' },
]
