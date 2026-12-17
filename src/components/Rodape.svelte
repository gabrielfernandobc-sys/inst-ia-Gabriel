<script lang="ts">
  // Rodapé de todas as páginas: direitos, links legais, versão e "avisar erro nesta página".
  import { link, rota } from '../lib/rota.svelte'
  import { SITE, anosDireitos } from '../lib/site'

  const LINKS = [
    { caminho: 'termos', rotulo: 'Termos de uso' },
    { caminho: 'privacidade', rotulo: 'Privacidade' },
    { caminho: 'direitos', rotulo: 'Direitos, normas e marcas' },
    { caminho: 'contato', rotulo: 'Contato' },
    { caminho: 'sobre', rotulo: 'Sobre' },
  ]

  // O e-mail leva o endereço da página aberta, para o erro ser achado sem perguntas.
  const avisarErro = $derived.by(() => {
    void rota.atual
    if (!SITE.contato) return ''
    const pagina = `${SITE.url}${location.hash}`
    const assunto = encodeURIComponent(`Erro no app: ${location.hash.replace(/^#\/?/, '') || 'início'}`)
    const corpo = encodeURIComponent(`Página: ${pagina}\n\nO que está errado:\n`)
    return `mailto:${SITE.contato}?subject=${assunto}&body=${corpo}`
  })
</script>

<footer class="rodape">
  <div class="rodape-conteudo">
    <nav aria-label="Informações do app">
      <ul>
        {#each LINKS as l (l.caminho)}
          <li><a href={link(l.caminho)}>{l.rotulo}</a></li>
        {/each}
        {#if avisarErro}<li><a href={avisarErro}>Avisar erro nesta página</a></li>{/if}
      </ul>
    </nav>
    <p>
      © {anosDireitos()} {SITE.titular}. Todos os direitos reservados. Material de estudo: não substitui as normas
      oficiais, os procedimentos da sua empresa nem os treinamentos obrigatórios. Versão {__VERSAO_APP__}.
    </p>
  </div>
</footer>

<style>
  .rodape {
    border-top: 1px solid var(--borda);
    padding: 1.25rem 1rem calc(var(--altura-abas) + 1.25rem + env(safe-area-inset-bottom));
    color: var(--texto-2);
    font-size: 0.85rem;
  }
  .rodape-conteudo {
    max-width: var(--largura);
    margin: 0 auto;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1.1rem;
    margin: 0 0 0.6rem;
    padding: 0;
    list-style: none;
  }
  a {
    color: var(--texto-2);
  }
  a:hover {
    color: var(--texto);
  }
  p {
    margin: 0;
  }
  @media (min-width: 760px) {
    .rodape {
      padding-bottom: 1.5rem;
    }
  }
</style>
