<script lang="ts">
  // Painel da peça selecionada: propriedades (Montar/Ligar) e faceplate (Simular).
  import type { CampoMalha } from '../../lib/simulacao/campo.svelte'
  import { CATALOGO, FAIXA, ROTULO_VARIAVEL } from '../../lib/simulacao/catalogo'
  import { ligadoEm, medidoPor, nomeDe, textoTag, variavelDe } from '../../lib/simulacao/diagrama'
  import { lcdHart, protocoloDe } from '../../lib/simulacao/instrumentos'
  import type { Motor } from '../../lib/simulacao/motor'
  import type { Diagrama, Peca, Variavel } from '../../lib/simulacao/tipos'
  import Tendencia from './Tendencia.svelte'

  let {
    d,
    peca,
    simulando,
    motor,
    tick,
    campo,
    comunicadorPreso = false,
    aoComunicador,
    aoApagar,
    aoFechar,
  }: {
    d: Diagrama
    peca: Peca
    simulando: boolean
    motor: Motor | null
    tick: number
    /** Instrumentação de campo da planta (transmissores HART/FF) */
    campo?: CampoMalha
    comunicadorPreso?: boolean
    /** Prende o comunicador de campo neste transmissor */
    aoComunicador?: (tx: string) => void
    aoApagar: () => void
    aoFechar: () => void
  } = $props()

  const item = $derived(CATALOGO[peca.tipo])
  const titulo = $derived(item.categoria === 'instrumento' || peca.tipo === 'valvula-controle' ? textoTag(d, peca) : (peca.nome ?? item.rotulo))
  const variavel = $derived(variavelDe(d, peca))
  const faixa = $derived(variavel ? FAIXA[variavel] : undefined)
  const remoto = $derived(peca.tipo === 'controlador' ? ligadoEm(d, peca.id, 'sp') : undefined)
  const f = (n: number | undefined, c = 1) =>
    n === undefined || !Number.isFinite(n) ? '—' : n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })

  const estado = $derived.by(() => {
    void tick
    if (!motor) return null
    if (peca.tipo === 'controlador') {
      const e = motor.ctrl.get(peca.id)
      if (!e || !faixa) return { pv: NaN, sp: NaN, mv: e?.mv ?? NaN, historico: e?.historico ?? [] }
      const eng = (pct: number) => faixa.min + (pct / 100) * (faixa.max - faixa.min)
      return { pv: eng(e.pv), sp: eng(e.sp), mv: e.mv, historico: e.historico.slice() }
    }
    return null
  })
  const medida = $derived.by(() => {
    void tick
    return motor && peca.tipo === 'transmissor' ? motor.medida.get(peca.id) : undefined
  })
  // Transmissor na simulação: o que o display dele mostra, o sinal no fio e o que o SDCD leu
  const sinal = $derived.by(() => {
    void tick
    if (!motor || peca.tipo !== 'transmissor' || !peca.variavel) return undefined
    const ruim = motor.qualidade.get(peca.id) === 'Bad'
    const dev = campo?.hart[peca.id]
    if (protocoloDe(peca) === 'hart' && dev && campo) {
      const lcd = lcdHart(dev, campo.fisicoDe(peca.id).cabo)
      return {
        visor: lcd.estado === 'apagado' ? 'apagado' : lcd.estado === 'alarme' ? 'ALARME' : `${lcd.valor} ${lcd.unidade}`,
        fio: `${f(motor.ma.get(peca.id), 2)} mA`,
        ruim,
      }
    }
    return { visor: '', fio: `FF · ${motor.qualidade.get(peca.id) ?? '—'}`, ruim }
  })
  const posicao = $derived.by(() => {
    void tick
    return motor && peca.tipo === 'valvula-controle' ? (motor.posicao.get(peca.id) ?? 0) * 100 : undefined
  })
  const nivel = $derived.by(() => {
    void tick
    return motor && peca.tipo === 'tanque' ? motor.nivel.get(peca.id) : undefined
  })
  const semAr = $derived.by(() => {
    void tick
    return !!motor?.falhaAr.has(peca.id)
  })

  function alternarFalhaAr() {
    if (!motor) return
    if (motor.falhaAr.has(peca.id)) motor.falhaAr.delete(peca.id)
    else motor.falhaAr.add(peca.id)
  }

  function trocarModo() {
    // Troca sem salto (bumpless): ao ir para manual, a saída manual parte da saída atual
    if (peca.auto !== false && estado) peca.mvManual = Math.round(estado.mv)
    peca.auto = peca.auto === false
  }

  const variaveis: Variavel[] = ['F', 'L', 'P', 'T']
  const alvoMedido = $derived(peca.tipo === 'transmissor' ? medidoPor(d, peca) : undefined)
</script>

<section class="painel" aria-label="Peça selecionada">
  <header>
    <div>
      <p class="tipo">{item.rotulo}</p>
      <h3>{titulo}</h3>
    </div>
    <button class="fechar" onclick={aoFechar} aria-label="Fechar painel">×</button>
  </header>

  {#if !simulando}
    <p class="ajuda">{item.ajuda}</p>
  {/if}

  <!-- ===== Faceplate do controlador ===== -->
  {#if peca.tipo === 'controlador'}
    {#if simulando && estado}
      <div class="faceplate">
        <div class="vals">
          <div><span>PV</span><strong class="pv">{f(estado.pv, faixa?.casas)}</strong><small>{faixa?.unidade ?? ''}</small></div>
          <div><span>SP</span><strong class="sp">{f(estado.sp, faixa?.casas)}</strong><small>{remoto ? 'remoto' : (faixa?.unidade ?? '')}</small></div>
          <div><span>MV</span><strong class="mv">{f(estado.mv, 0)}</strong><small>%</small></div>
        </div>
        <button class="botao modo" class:manual={peca.auto === false} onclick={trocarModo}>
          {peca.auto === false ? 'MAN · passar para automático' : 'AUTO · passar para manual'}
        </button>
        <Tendencia pontos={estado.historico} agora={motor?.t ?? 0} />
      </div>
    {/if}
    {#if !faixa}
      <p class="nota">Ligue um transmissor à entrada (PV) para o controlador saber o que controla.</p>
    {/if}
    {#if faixa && !remoto}
      <label class="controle-faixa">
        <span>Set point: <strong>{f(peca.sp, faixa.casas)} {faixa.unidade}</strong></span>
        <input type="range" min={faixa.min} max={faixa.max} step={(faixa.max - faixa.min) / 200} bind:value={peca.sp} />
      </label>
    {:else if remoto}
      <p class="nota">O set point vem da saída de {textoTag(d, remoto)} (cascata).</p>
    {/if}
    {#if peca.auto === false}
      <label class="controle-faixa">
        <span>Saída manual (MV): <strong>{f(peca.mvManual, 0)}%</strong></span>
        <input type="range" min="0" max="100" step="1" bind:value={peca.mvManual} />
      </label>
    {/if}
    <div class="campo">
      <span class="rotulo">Ação</span>
      <div class="opcoes" role="group" aria-label="Ação do controlador">
        <button aria-pressed={peca.acao !== 'direta'} onclick={() => (peca.acao = 'reversa')}>Reversa</button>
        <button aria-pressed={peca.acao === 'direta'} onclick={() => (peca.acao = 'direta')}>Direta</button>
      </div>
      <small>
        {peca.acao === 'direta'
          ? 'Direta: PV sobe → saída sobe. Típica de nível com válvula na saída.'
          : 'Reversa: PV sobe → saída desce. Típica de vazão, pressão e temperatura.'}
      </small>
    </div>
    <details open={!simulando}>
      <summary>Sintonia PID</summary>
      <label class="controle-faixa">
        <span>Ganho Kp: <strong>{f(peca.kp, 2)}</strong></span>
        <input type="range" min="0.05" max="5" step="0.05" bind:value={peca.kp} />
      </label>
      <label class="controle-faixa">
        <span>Integral Ti: <strong>{f(peca.ti, 1)} s</strong></span>
        <input type="range" min="0.5" max="120" step="0.5" bind:value={peca.ti} />
      </label>
      <label class="controle-faixa">
        <span>Derivativo Td: <strong>{f(peca.td, 1)} s</strong></span>
        <input type="range" min="0" max="10" step="0.1" bind:value={peca.td} />
      </label>
    </details>
    {#if !simulando}
      <div class="campo">
        <span class="rotulo">Onde fica</span>
        <div class="opcoes" role="group" aria-label="Local do controlador">
          <button aria-pressed={peca.local !== 'campo'} onclick={() => (peca.local = 'sdcd')}>SDCD (sala de controle)</button>
          <button aria-pressed={peca.local === 'campo'} onclick={() => (peca.local = 'campo')}>Painel local</button>
        </div>
      </div>
    {/if}
  {/if}

  <!-- ===== Transmissor ===== -->
  {#if peca.tipo === 'transmissor'}
    {#if simulando}
      <p class="grande" class:ruim={sinal?.ruim}>
        {sinal?.ruim ? 'BAD' : f(medida, peca.variavel ? FAIXA[peca.variavel].casas : 1)}
        <small>{sinal?.ruim ? '' : peca.variavel ? FAIXA[peca.variavel].unidade : ''} no SDCD</small>
      </p>
      {#if sinal}
        <p class="sinal">
          {#if sinal.visor}<span>Display: <strong>{sinal.visor}</strong></span>{/if}
          <span>Sinal: <strong>{sinal.fio}</strong></span>
        </p>
      {/if}
      {#if aoComunicador && peca.variavel}
        <button class="botao" class:botao-secundario={comunicadorPreso} onclick={() => aoComunicador(peca.id)}>
          {comunicadorPreso ? 'Ir para o comunicador' : 'Ligar o comunicador neste transmissor'}
        </button>
        <small class="nota-com">Range, unidade, amortecimento, teste de malha e defeitos para diagnosticar, com o {protocoloDe(peca) === 'ff' ? 'transmissor em Fieldbus' : 'transmissor em HART'}.</small>
      {/if}
    {:else}
      <div class="campo">
        <span class="rotulo">Variável medida</span>
        <div class="opcoes" role="group" aria-label="Variável">
          {#each variaveis as v (v)}
            <button aria-pressed={peca.variavel === v} onclick={() => (peca.variavel = v)}>{v} · {ROTULO_VARIAVEL[v]}</button>
          {/each}
        </div>
        <small>
          Faixa calibrada: {FAIXA[peca.variavel ?? 'F'].min} a {FAIXA[peca.variavel ?? 'F'].max} {FAIXA[peca.variavel ?? 'F'].unidade}.
          {alvoMedido ? `Mede: ${nomeDe(d, alvoMedido)}.` : 'Ainda não mede nada.'}
        </small>
      </div>
      <div class="campo">
        <span class="rotulo">Comunicação com o SDCD</span>
        <div class="opcoes" role="group" aria-label="Protocolo">
          <button aria-pressed={protocoloDe(peca) === 'hart'} onclick={() => (peca.protocolo = 'hart')}>4–20 mA + HART</button>
          <button aria-pressed={protocoloDe(peca) === 'ff'} onclick={() => (peca.protocolo = 'ff')}>FOUNDATION Fieldbus</button>
        </div>
        <small>Na simulação, ligue o comunicador neste transmissor para configurar e diagnosticar a malha.</small>
      </div>
    {/if}
  {/if}

  <!-- ===== Número da malha ===== -->
  {#if !simulando && (item.categoria === 'instrumento' || peca.tipo === 'valvula-controle' || peca.tipo === 'placa')}
    <label class="campo">
      <span class="rotulo">Número da malha</span>
      <input class="texto" inputmode="numeric" maxlength="5" bind:value={peca.numero} />
    </label>
  {/if}

  <!-- ===== Válvula de controle ===== -->
  {#if peca.tipo === 'valvula-controle'}
    {#if simulando}
      <p class="grande">{f(posicao, 0)}<small>% aberta</small></p>
      <button class="botao" class:botao-perigo={!semAr} class:botao-secundario={semAr} onclick={alternarFalhaAr}>
        {semAr ? 'Restabelecer ar de instrumento' : 'Simular falha de ar na válvula'}
      </button>
    {/if}
    <div class="campo">
      <span class="rotulo">Posição de falha</span>
      <div class="opcoes" role="group" aria-label="Posição de falha">
        <button aria-pressed={peca.falha !== 'abre'} onclick={() => (peca.falha = 'fecha')}>Falha fecha (FC)</button>
        <button aria-pressed={peca.falha === 'abre'} onclick={() => (peca.falha = 'abre')}>Falha abre (FO)</button>
      </div>
      <small>Sem ar ou sem sinal, a mola leva a válvula para essa posição. Escolha a mais segura para o processo.</small>
    </div>
  {/if}

  <!-- ===== Equipamentos ===== -->
  {#if peca.tipo === 'valvula-manual'}
    <label class="controle-faixa">
      <span>Abertura: <strong>{f(peca.abertura, 0)}%</strong> {simulando ? '(perturbação)' : ''}</span>
      <input type="range" min="0" max="100" step="1" bind:value={peca.abertura} />
    </label>
  {/if}
  {#if peca.tipo === 'entrada'}
    <label class="controle-faixa">
      <span>Pressão de alimentação: <strong>{f(peca.pressao, 1)} bar</strong> {simulando ? '(perturbação)' : ''}</span>
      <input type="range" min="0" max="10" step="0.1" bind:value={peca.pressao} />
    </label>
    <label class="controle-faixa">
      <span>Temperatura: <strong>{f(peca.temperatura, 0)} °C</strong></span>
      <input type="range" min="0" max="200" step="1" bind:value={peca.temperatura} />
    </label>
    {#if !simulando}
      <label class="chave"><input type="checkbox" bind:checked={peca.vapor} /> É vapor (para aquecer trocadores)</label>
    {/if}
  {/if}
  {#if peca.tipo === 'bomba'}
    <button class="botao" class:botao-secundario={peca.ligada} onclick={() => (peca.ligada = !peca.ligada)}>
      {peca.ligada ? 'Desligar bomba' : 'Ligar bomba'}
    </button>
  {/if}
  {#if peca.tipo === 'tanque'}
    {#if simulando}
      <p class="grande">{f(nivel, 1)}<small>% de nível</small></p>
    {:else}
      <label class="controle-faixa">
        <span>Nível inicial: <strong>{f(peca.nivelInicial, 0)}%</strong></span>
        <input type="range" min="0" max="100" step="1" bind:value={peca.nivelInicial} />
      </label>
    {/if}
  {/if}

  {#if !simulando && item.categoria !== 'instrumento' && peca.tipo !== 'valvula-controle' && peca.tipo !== 'valvula-manual' && peca.tipo !== 'placa'}
    <label class="campo">
      <span class="rotulo">Nome</span>
      <input class="texto" maxlength="28" bind:value={peca.nome} />
    </label>
  {/if}

  {#if !simulando}
    {#if peca.fixa}
      <p class="nota">Esta peça faz parte do desafio e não pode ser apagada.</p>
    {:else}
      <button class="botao botao-secundario apagar" onclick={aoApagar}>Apagar peça</button>
    {/if}
  {/if}
</section>

<style>
  .painel {
    display: grid;
    gap: 0.8rem;
  }
  header {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .tipo {
    margin: 0;
    font-size: 0.75rem;
    color: var(--texto-2);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 700;
  }
  h3 {
    font-family: var(--fonte-mono);
    font-size: 1.15rem;
  }
  .fechar {
    border: 1px solid var(--borda);
    background: transparent;
    color: var(--texto-2);
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 8px;
    font-size: 1.3rem;
    line-height: 1;
    cursor: pointer;
  }
  .ajuda,
  .nota {
    margin: 0;
    color: var(--texto-2);
    font-size: 0.88rem;
  }
  .nota {
    padding: 0.5rem 0.7rem;
    border-left: 3px solid var(--destaque);
    background: var(--destaque-fundo);
    border-radius: 6px;
    color: var(--texto);
  }
  .campo {
    display: grid;
    gap: 0.35rem;
  }
  .campo small {
    color: var(--texto-2);
    font-size: 0.8rem;
  }
  .rotulo {
    font-size: 0.85rem;
    font-weight: 600;
  }
  .texto {
    padding: 0.5rem 0.6rem;
    border: 1px solid var(--borda);
    border-radius: 8px;
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
  }
  .faceplate {
    display: grid;
    gap: 0.6rem;
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.4rem;
  }
  .vals div {
    display: grid;
    padding: 0.4rem 0.5rem;
    border-radius: 8px;
    background: #0b1118;
    font-family: var(--fonte-mono);
  }
  .vals span {
    font-size: 0.7rem;
    color: #8aa0b6;
    font-weight: 700;
  }
  .vals strong {
    font-size: 1.15rem;
  }
  .vals small {
    font-size: 0.7rem;
    color: #8aa0b6;
  }
  .pv {
    color: #7dd3fc;
  }
  .sp {
    color: #fbbf24;
  }
  .mv {
    color: #6ee7b7;
  }
  .modo {
    justify-content: center;
    background: var(--ok);
    color: #052e1f;
  }
  .modo.manual {
    background: var(--destaque);
    color: var(--sobre-destaque);
  }
  .grande {
    margin: 0;
    font-family: var(--fonte-mono);
    font-size: 1.6rem;
    font-weight: 700;
    color: var(--fluido);
  }
  .grande.ruim {
    color: var(--perigo);
  }
  .sinal {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 0.9rem;
    margin: -0.2rem 0 0;
    font-size: 0.85rem;
    color: var(--texto-2);
  }
  .sinal strong {
    font-family: var(--fonte-mono);
    color: var(--texto);
  }
  .nota-com {
    color: var(--texto-2);
  }
  .grande small {
    font-size: 0.85rem;
    margin-left: 0.3rem;
    color: var(--texto-2);
  }
  details summary {
    cursor: pointer;
    font-weight: 600;
    font-size: 0.9rem;
    margin-bottom: 0.5rem;
  }
  details {
    display: grid;
    gap: 0.6rem;
  }
  details[open] > :global(label) {
    margin-bottom: 0.5rem;
  }
  .chave {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    font-size: 0.9rem;
  }
  .apagar {
    justify-self: start;
    color: var(--perigo);
    border-color: color-mix(in srgb, var(--perigo) 50%, var(--borda));
  }
</style>
