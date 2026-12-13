<script lang="ts">
  // Prática: atuador diafragma-mola animado e escolha da posição de falha em cenários de refinaria.
  type Falha = 'FC' | 'FO'
  let montagem = $state<Falha>('FC')
  let sinal = $state(50) // % (4–20 mA)
  let semAr = $state(false)

  // abertura da válvula: ar para abrir (FC) abre com sinal; ar para fechar (FO) fecha com sinal
  const abertura = $derived(semAr ? (montagem === 'FC' ? 0 : 100) : montagem === 'FC' ? sinal : 100 - sinal)
  const pressaoAr = $derived(semAr ? 0 : 0.2 + (sinal / 100) * 0.8) // bar (0,2–1,0)
  const obturadorY = $derived(150 - abertura * 0.25)

  type Cenario = { id: string; texto: string; certo: Falha; porque: string }
  const CENARIOS: Cenario[] = [
    { id: 'gas-forno', texto: 'Válvula de gás combustível dos queimadores do forno', certo: 'FC', porque: 'Sem controle, cortar o combustível evita superaquecimento dos tubos e do forno.' },
    { id: 'agua-condensador', texto: 'Água de resfriamento do condensador de topo da coluna', certo: 'FO', porque: 'Perder resfriamento faz a pressão da coluna subir até abrir as PSVs.' },
    { id: 'carga-forno', texto: 'Vazão de carga de um passe do forno', certo: 'FO', porque: 'Tubo com chama e sem fluxo coqueia e pode romper. Manter o fluxo é o lado seguro.' },
    { id: 'vapor-refervedor', texto: 'Vapor para o refervedor de fundo', certo: 'FC', porque: 'Cortar o aquecimento evita sobrepressão e superaquecimento no fundo da coluna.' },
    { id: 'antissurge', texto: 'Válvula de reciclo antissurge do compressor', certo: 'FO', porque: 'Abrir o reciclo protege o compressor contra surge quando o controle falha.' },
    { id: 'quimico', texto: 'Injeção de inibidor químico dosada por bomba com válvula de controle', certo: 'FC', porque: 'Sem controle, injetar em excesso pode contaminar o produto; o usual é fechar.' },
  ]
  let respostas = $state<Record<string, Falha>>({})
  const acertos = $derived(CENARIOS.filter((c) => respostas[c.id] === c.certo).length)
  const respondidas = $derived(Object.keys(respostas).length)
</script>

<div class="fs">
  <div class="grade">
    <svg viewBox="0 0 200 200" role="img" aria-label="Válvula com atuador diafragma-mola, {abertura}% aberta">
      <!-- atuador -->
      <path d="M40 20 Q100 5 160 20 L160 70 L40 70 Z" class="atuador" />
      <line x1="40" y1="45" x2="160" y2="45" class="diafragma" />
      {#if !semAr}<rect x="42" y={montagem === 'FC' ? 47 : 22} width="116" height="21" class="ar" style:opacity={pressaoAr} />{/if}
      <!-- mola -->
      <polyline points={montagem === 'FC' ? '85,23 115,28 85,33 115,38 85,43' : '85,48 115,53 85,58 115,63 85,68'} class="mola" />
      <text x="106" y="84" class="mini">{montagem === 'FC' ? 'ar por baixo' : 'ar por cima'}</text>
      <!-- haste e corpo -->
      <line x1="100" y1="70" x2="100" y2={obturadorY} class="haste" />
      <path d="M20 150 H70 L80 130 H120 L130 150 H180" class="corpo" />
      <path d="M20 180 H70 L80 165 H120 L130 180 H180" class="corpo" />
      <rect x="85" y={obturadorY} width="30" height="12" rx="3" class="obturador" />
      <rect x="78" y="160" width="44" height="5" class="sede" />
      {#if abertura > 2}<path d="M20 165 H75 Q100 {165 - abertura * 0.15} 125 165 H180" class="fluxo" style:stroke-width={1 + abertura / 25} />{/if}
      <text x="100" y="198" class="val">{abertura}% aberta</text>
    </svg>

    <div class="painel">
      <div class="opcoes" role="group" aria-label="Montagem do atuador">
        <button aria-pressed={montagem === 'FC'} onclick={() => (montagem = 'FC')}>Ar para abrir (FC)</button>
        <button aria-pressed={montagem === 'FO'} onclick={() => (montagem = 'FO')}>Ar para fechar (FO)</button>
      </div>
      <label class="controle-faixa"><span>Sinal do controlador: <strong>{sinal}%</strong> ({(4 + sinal * 0.16).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mA)</span>
        <input type="range" min="0" max="100" bind:value={sinal} disabled={semAr} /></label>
      <label class="chave"><input type="checkbox" bind:checked={semAr} /> Simular perda de ar de instrumento</label>
      <p class="nota">
        Ar no atuador: <strong>{pressaoAr.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} bar</strong>.
        {semAr ? `Sem ar, a mola leva a válvula para ${montagem === 'FC' ? 'fechada' : 'aberta'}.` : montagem === 'FC' ? 'Mais sinal, mais aberta.' : 'Mais sinal, mais fechada.'}
      </p>
    </div>
  </div>

  <h3>Qual a posição segura?</h3>
  <p class="nota">Para cada válvula, escolha a posição de falha. {respondidas ? `${acertos} de ${respondidas} certas.` : ''}</p>
  <ul class="cenarios">
    {#each CENARIOS as c (c.id)}
      {@const r = respostas[c.id]}
      <li class="cartao" class:certo={r && r === c.certo} class:errado={r && r !== c.certo}>
        <span>{c.texto}</span>
        <div class="opcoes">
          {#each ['FC', 'FO'] as op (op)}
            <button aria-pressed={r === op} onclick={() => (respostas[c.id] = op as Falha)}>{op === 'FC' ? 'Falha fechada' : 'Falha aberta'}</button>
          {/each}
        </div>
        {#if r}<p class="porque">{r === c.certo ? 'Certo. ' : `O usual é ${c.certo}. `}{c.porque}</p>{/if}
      </li>
    {/each}
  </ul>
  <p class="nota">Os casos reais dependem da análise de riscos (HAZOP) de cada unidade. Estes são os arranjos mais comuns.</p>
</div>

<style>
  .fs { display: grid; gap: 0.75rem; }
  .grade { display: grid; gap: 1rem; align-items: center; }
  @media (min-width: 700px) { .grade { grid-template-columns: 240px 1fr; } }
  svg { width: 100%; max-width: 260px; display: block; margin: 0 auto; }
  .atuador { fill: var(--superficie-2); stroke: var(--texto-2); stroke-width: 2; }
  .diafragma { stroke: var(--texto); stroke-width: 3; }
  .ar { fill: var(--fluido); transition: opacity 0.3s; }
  .mola { fill: none; stroke: var(--destaque); stroke-width: 2.5; }
  .mini { fill: var(--texto-2); font: 8px var(--fonte); }
  .haste { stroke: var(--texto); stroke-width: 4; }
  .corpo { fill: none; stroke: var(--texto-2); stroke-width: 3; }
  .obturador { fill: var(--texto); transition: y 0.4s; }
  .sede { fill: var(--texto-2); }
  .fluxo { fill: none; stroke: var(--fluido); opacity: 0.7; }
  .val { fill: var(--texto); font: 700 12px var(--fonte-mono); text-anchor: middle; }
  .painel { display: grid; gap: 0.6rem; }
  .chave { display: flex; gap: 0.5rem; align-items: center; }
  .chave input { accent-color: var(--perigo); width: 18px; height: 18px; }
  .nota { margin: 0; color: var(--texto-2); font-size: 0.9rem; }
  h3 { margin: 0.5rem 0 0; }
  .cenarios { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
  .cenarios li { display: grid; gap: 0.4rem; padding: 0.75rem; }
  .cenarios li.certo { border-color: var(--ok); }
  .cenarios li.errado { border-color: var(--perigo); }
  .porque { margin: 0; font-size: 0.88rem; color: var(--texto-2); }
</style>
