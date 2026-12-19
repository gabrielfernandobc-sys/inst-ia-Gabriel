<script lang="ts">
  import { link } from '../lib/rota.svelte'
  import { SITE, anosDireitos, contaConfigurada } from '../lib/site'
</script>

<h1>Sobre o app</h1>

<section class="cartao">
  <h2>Para quem é</h2>
  <p>
    Para técnicos, estudantes e engenheiros que querem aprender ou revisar instrumentação industrial e
    analítica no contexto de refinarias: simbologia e P&amp;ID, medição, malhas de controle, analisadores e as
    normas mais usadas.
  </p>
</section>

<section class="cartao">
  <h2>Sobre as normas</h2>
  <p>
    O app explica as normas (ISA, IEC, API, NRs e padrões Petrobras) com textos e animações próprios. Ele não
    reproduz o texto das normas e não substitui a consulta à edição oficial nem aos procedimentos da sua
    empresa. Veja <a href={link('direitos')}>Direitos, normas e marcas</a>.
  </p>
</section>

<section class="cartao">
  <h2>Instalar no celular</h2>
  <ul>
    <li><strong>Android (Chrome):</strong> toque em “Instalar app” no topo, ou no menu ⋮ › Instalar app.</li>
    <li><strong>iPhone (Safari):</strong> toque em Compartilhar › Adicionar à Tela de Início.</li>
  </ul>
  <p>Depois de instalado, o app abre em tela cheia e funciona sem internet.</p>
</section>

<section class="cartao">
  <h2>Seus dados</h2>
  <p>
    Não há cadastro, cookies nem rastreamento. O progresso fica salvo apenas neste aparelho, e você pode baixar ou apagar
    tudo na <a href={link('privacidade')}>Política de privacidade</a>.{#if contaConfigurada()}
      Se quiser continuar em outro aparelho, entre com a sua conta Google na página
      <a href={link('progresso')}>Progresso</a>: é opcional.{/if}
  </p>
</section>

<section class="cartao">
  <h2>Autoria</h2>
  <p>
    © {anosDireitos()} {SITE.titular}. Todos os direitos reservados. Leia os <a href={link('termos')}>Termos de uso</a>
    ou fale pelo <a href={link('contato')}>contato</a>. Versão {__VERSAO_APP__}.
  </p>
</section>

<style>
  h1 {
    font-size: 1.6rem;
    margin-bottom: 1rem;
  }
  section {
    margin-bottom: 0.75rem;
  }
  h2 {
    font-size: 1.05rem;
    margin-bottom: 0.4rem;
  }
  p,
  li {
    color: var(--texto-2);
  }
  p {
    margin: 0;
  }
  ul {
    margin: 0 0 0.5rem;
    padding-left: 1.2rem;
  }
</style>
