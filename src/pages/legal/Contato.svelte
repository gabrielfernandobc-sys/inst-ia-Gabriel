<script lang="ts">
  import CanalContato from '../../components/legal/CanalContato.svelte'
  import Documento from '../../components/legal/Documento.svelte'
  import { link } from '../../lib/rota.svelte'
  import { SITE } from '../../lib/site'

  const ASSUNTOS = [
    { titulo: 'Erro no conteúdo', texto: 'Mande o endereço da página e o que está errado. Se puder, cite a norma ou a fonte.', assunto: 'Erro no conteúdo do app' },
    { titulo: 'Sugestão', texto: 'Um assunto que falta, um exercício, uma calculadora ou uma melhoria no app.', assunto: 'Sugestão para o app' },
    { titulo: 'Privacidade', texto: 'Dúvidas sobre dados e sobre a política de privacidade.', assunto: 'Privacidade' },
    { titulo: 'Autorização de uso', texto: 'Usar o conteúdo em curso pago, apostila, material da empresa ou outro lugar.', assunto: 'Pedido de autorização de uso' },
    { titulo: 'Direitos e cópias', texto: 'Conteúdo seu no app ou uma cópia deste app em outro endereço.', assunto: 'Direitos autorais' },
  ]
</script>

<Documento titulo="Contato" resumo="Fale com o responsável pelo {SITE.nome}.">
  <p class="canal cartao">E-mail: <strong><CanalContato /></strong></p>

  <h2>Sobre o que escrever</h2>
  <div class="assuntos">
    {#each ASSUNTOS as a (a.titulo)}
      <div class="cartao">
        <h3>{a.titulo}</h3>
        <p>{a.texto}</p>
        {#if SITE.contato}<p><CanalContato assunto={a.assunto} /></p>{/if}
      </div>
    {/each}
  </div>

  <h2>Antes de enviar</h2>
  <ul>
    <li>Não mande documentos internos ou confidenciais da sua empresa, nem dados pessoais de outras pessoas.</li>
    <li>
      O app é material de estudo: não dá para responder consultas sobre uma instalação específica. Para isso, procure o
      responsável técnico da sua empresa.
    </li>
    <li>Leia também os <a href={link('termos')}>Termos de uso</a> e a <a href={link('privacidade')}>Política de privacidade</a>.</li>
  </ul>
</Documento>

<style>
  .canal {
    margin-bottom: 1rem;
    font-size: 1.05rem;
  }
  .assuntos {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    margin-bottom: 1rem;
  }
  .assuntos h3 {
    margin-top: 0;
  }
  .assuntos p:last-child {
    margin-bottom: 0;
  }
</style>
