import { q } from '../verificacao-util'

export const verificacao = {
  identificacao: [
    q('O que significa o tag TT-205?', ['Transmissor de temperatura da malha 205', 'Termopar tipo T número 205', 'Totalizador de temperatura', 'Teste de temperatura'], 'Primeira letra T = temperatura (variável). Segunda letra T = transmissor (função). 205 = número da malha.'),
    q('Numa malha de temperatura, a válvula que manipula o vapor se chama:', ['TV', 'FV', 'SV', 'PV'], 'A primeira letra segue a variável da malha, não o fluido da linha: é a malha de temperatura, então a válvula é TV.'),
  ],
  baloes: [
    q('Um círculo dentro de um quadrado indica:', ['Função no SDCD (display compartilhado)', 'Instrumento dedicado no campo', 'Lógica de CLP', 'Computador de processo'], 'Círculo no quadrado = função compartilhada do sistema de controle (SDCD).'),
    q('Balão com duas linhas horizontais cheias indica instrumento:', ['Num painel local, acessível ao operador', 'No campo', 'Na sala de controle principal', 'Atrás do painel, sem acesso'], 'Uma linha: sala de controle. Duas linhas: painel local (auxiliar). Tracejada: sem acesso do operador.'),
  ],
  linhas: [
    q('No P&ID, a linha tracejada entre transmissor e controlador representa:', ['Sinal elétrico', 'Tubulação de processo', 'Sinal pneumático', 'Capilar'], 'Tracejado é o sinal elétrico (4–20 mA, por exemplo). Pneumático tem pares de risquinhos inclinados.'),
    q('Pequenos círculos ao longo da linha indicam:', ['Link de dados (comunicação digital)', 'Sinal hidráulico', 'Linha aquecida', 'Tomada de impulso'], 'Linha com pequenos círculos é link de dados, como a comunicação entre SDCD e SIS.'),
  ],
  malhas: [
    q('Na cascata do forno, quem define o setpoint do controlador de vazão de gás?', ['O controlador de temperatura (mestre)', 'O operador, sempre', 'O SIS', 'O transmissor de vazão'], 'O TIC mestre calcula quanto gás precisa e envia esse valor como setpoint para o FIC escravo.'),
    q('A válvula de gás combustível de um forno costuma ser:', ['FC, falha fecha', 'FO, falha abre', 'Sem posição de falha', 'FL, falha travada, sempre'], 'Sem sinal ou ar, fechar o gás apaga o forno, que é a condição segura.'),
  ],
}
