<script lang="ts">
  // O que o app guardou neste aparelho, com botões para baixar tudo (portabilidade) e apagar tudo (eliminação).
  import { conta } from '../../lib/conta/conta.svelte'
  import { DADOS_LOCAIS, apagarDados, chavesGuardadas, dadoDaChave, exportarDados, tamanhoGuardado } from '../../lib/dados-locais'
  import { link } from '../../lib/rota.svelte'
  import { contaConfigurada } from '../../lib/site'

  const lista = DADOS_LOCAIS.filter((d) => !d.soComConta || contaConfigurada())

  let guardadas = $state<string[]>([])
  let tamanho = $state(0)
  let confirmando = $state(false)
  let aviso = $state('')

  function atualizar() {
    try {
      guardadas = chavesGuardadas()
      tamanho = tamanhoGuardado()
    } catch {
      guardadas = []
      tamanho = 0
    }
  }
  atualizar()

  const outras = $derived(guardadas.filter((k) => !dadoDaChave(k)))
  const guardado = (chave: string) => guardadas.some((k) => dadoDaChave(k)?.chave === chave)

  function kb(bytes: number): string {
    return bytes < 1024 ? `${bytes} bytes` : `${(bytes / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kB`
  }

  function baixar() {
    const blob = new Blob([JSON.stringify(exportarDados(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `instrumentacao-meus-dados-${new Date().toISOString().slice(0, 10)}.json`
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    aviso = 'Arquivo baixado.'
  }

  function apagar() {
    const n = apagarDados()
    confirmando = false
    atualizar()
    aviso = n ? 'Tudo apagado. O app vai recomeçar do zero.' : 'Não havia nada guardado.'
    // O progresso e o aceite estão também na memória da página: recarregar recomeça o app limpo.
    if (n) setTimeout(() => location.reload(), 1200)
  }
</script>

<div class="dados cartao">
  <div class="tabela-rolagem">
    <table class="tabela">
      <thead>
        <tr><th scope="col">O que</th><th scope="col">Para que serve</th><th scope="col">Neste aparelho</th></tr>
      </thead>
      <tbody>
        {#each lista as d (d.chave)}
          <tr>
            <td><strong>{d.nome}</strong></td>
            <td>{d.oQue}</td>
            <td>{guardado(d.chave) ? 'Guardado' : 'Nada guardado'}</td>
          </tr>
        {/each}
        {#each outras as k (k)}
          <tr><td><strong>{k}</strong></td><td>Dado de uma versão anterior do app.</td><td>Guardado</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="total">
    Ocupa {kb(tamanho)} neste aparelho.
    {conta.usuario ? 'Com a conta conectada, uma cópia do progresso vai também para a sua conta.' : 'Nada disso sai dele.'}
  </p>

  <div class="acoes">
    <button class="botao botao-secundario" onclick={baixar} disabled={!guardadas.length}>Baixar meus dados (.json)</button>
    {#if confirmando}
      <span class="confirmar" role="group" aria-label="Confirmar exclusão">
        <button class="botao botao-perigo" onclick={apagar}>Sim, apagar tudo</button>
        <button class="botao botao-secundario" onclick={() => (confirmando = false)}>Cancelar</button>
      </span>
    {:else}
      <button class="botao botao-secundario" onclick={() => (confirmando = true)} disabled={!guardadas.length}>
        Apagar tudo deste aparelho
      </button>
    {/if}
  </div>
  {#if confirmando}
    <p class="alerta">
      Apaga progresso, diagramas, valores das calculadoras e o aceite dos termos. Não dá para desfazer.
      {#if conta.usuario}
        Você também sai da conta, mas o que está guardado nela continua lá: para apagar, use “Excluir minha conta” na
        página <a href={link('progresso')}>Progresso</a>.
      {/if}
    </p>
  {/if}
  <p class="status" role="status">{aviso}</p>
</div>

<style>
  .dados {
    margin-bottom: 1rem;
  }
  .tabela-rolagem {
    overflow-x: auto;
  }
  .total {
    margin: 0.75rem 0;
    font-size: 0.9rem;
  }
  .acoes,
  .confirmar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .botao:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .alerta {
    margin: 0.6rem 0 0;
    color: var(--perigo);
    font-size: 0.9rem;
  }
  .status {
    margin: 0.4rem 0 0;
    min-height: 1.2em;
    font-size: 0.9rem;
  }
</style>
