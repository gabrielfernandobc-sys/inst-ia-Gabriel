<script lang="ts">
  import CanalContato from '../../components/legal/CanalContato.svelte'
  import Documento from '../../components/legal/Documento.svelte'
  import { link } from '../../lib/rota.svelte'
  import { SITE, TERMOS, contaConfigurada } from '../../lib/site'

  /** Conta opcional ligada (SITE.conta preenchido): os termos falam dela. */
  const comConta = contaConfigurada()

  const secoes = [
    { id: 'aceite', titulo: 'Aceite destes termos' },
    { id: 'quem', titulo: 'Quem oferece o app' },
    { id: 'o-que-e', titulo: 'O que é o app' },
    { id: 'pode', titulo: 'O que você pode fazer' },
    { id: 'nao-pode', titulo: 'O que não é permitido' },
    { id: 'estudo', titulo: 'Material de estudo, não de projeto' },
    { id: 'normas-marcas', titulo: 'Normas e marcas de terceiros' },
    { id: 'direitos', titulo: 'Direitos autorais' },
    { id: 'disponibilidade', titulo: 'Disponibilidade e mudanças no app' },
    { id: 'responsabilidade', titulo: 'Limites de responsabilidade' },
    { id: 'erros', titulo: 'Erros no conteúdo' },
    { id: 'links', titulo: 'Links e serviços de terceiros' },
    { id: 'menores', titulo: 'Menores de idade' },
    { id: 'mudancas', titulo: 'Mudanças nestes termos' },
    { id: 'lei', titulo: 'Lei aplicável e foro' },
  ]
</script>

<Documento
  titulo="Termos de uso"
  resumo="As regras para usar o app: o que pode, o que não pode e os limites de um material de estudo."
  vigencia={TERMOS.vigencia}
  versao={TERMOS.versao}
  {secoes}
>
  <div class="destaque">
    <p>
      <strong>Em resumo:</strong> o app é gratuito e serve para estudar. Use à vontade e indique a quem quiser. Ele não
      substitui as normas oficiais, os procedimentos da sua empresa nem os treinamentos obrigatórios. O conteúdo e o
      código têm dono: copiar, republicar ou vender não é permitido.
    </p>
  </div>

  <h2 id="aceite" tabindex="-1">1. Aceite destes termos</h2>
  <p>
    Ao usar o app {SITE.nome} (o “app”), publicado em <a href={SITE.url}>{SITE.url}</a> e nas lojas de aplicativos em
    que estiver disponível, você concorda com estes termos e com a <a href={link('privacidade')}>Política de privacidade</a>.
    Se não concordar, não use o app.
  </p>
  <p>
    Na primeira visita o app pede que você marque que leu e concorda. Quando estes termos mudarem de forma relevante, ele
    pede de novo.
  </p>

  <h2 id="quem" tabindex="-1">2. Quem oferece o app</h2>
  <p>
    O app é criado e mantido por <strong>{SITE.titular}</strong> (o “responsável”). Para falar com o responsável, use
    <CanalContato />. Veja também a página de <a href={link('contato')}>contato</a>.
  </p>

  <h2 id="o-que-e" tabindex="-1">3. O que é o app</h2>
  <p>
    Um material educativo gratuito sobre instrumentação industrial e analítica, com foco em refinarias: lições, animações,
    exercícios, quizzes, simulações de malhas, calculadoras, simuladores de comunicadores de campo, glossário e busca. Ele
    funciona no navegador, pode ser instalado no celular ou no computador e funciona sem internet depois de aberto uma vez.
    Não é preciso criar conta.{#if comConta}
      Se quiser, você pode entrar com a sua conta Google só para guardar o progresso na nuvem e continuar em outro
      aparelho.{/if}
  </p>

  <h2 id="pode" tabindex="-1">4. O que você pode fazer</h2>
  <ul>
    <li>Estudar e praticar com o app quantas vezes quiser, em quantos aparelhos quiser.</li>
    <li>
      Mostrar o app em aulas, treinamentos e reuniões, usando o próprio app (no navegador, projetado na tela ou instalado),
      desde que ninguém pague para ter acesso a ele.
    </li>
    <li>Compartilhar o endereço do app e de qualquer página dele.</li>
    <li>
      Citar trechos curtos em trabalhos, apostilas ou publicações, indicando a fonte (nome do app e endereço), como permite
      a Lei 9.610/1998 (art. 46, III).
    </li>
  </ul>

  <h2 id="nao-pode" tabindex="-1">5. O que não é permitido</h2>
  <p>Sem autorização por escrito do responsável, não é permitido:</p>
  <ul>
    <li>
      copiar, reproduzir, republicar ou hospedar o app, o código ou o conteúdo (textos, desenhos, animações, exercícios,
      perguntas, simulações e cálculos), no todo ou em parte, em outro site, app, apostila, curso ou material;
    </li>
    <li>vender, alugar, sublicenciar ou explorar comercialmente o app ou o conteúdo, inclusive em cursos pagos;</li>
    <li>criar versões modificadas do app ou obras derivadas do conteúdo;</li>
    <li>
      extrair o conteúdo de forma automatizada (robôs, raspagem de dados) ou usá-lo para treinar sistemas de inteligência
      artificial;
    </li>
    <li>remover ou alterar avisos de autoria, de direitos ou de segurança;</li>
    <li>usar o app para fins ilegais ou tentar prejudicar o funcionamento dele ou de quem o hospeda.</li>
    {#if comConta}
      <li>
        usar a conta para guardar outra coisa que não o progresso no app, acessar ou tentar acessar a conta de outra
        pessoa, ou sobrecarregar de propósito o serviço que guarda as contas.
      </li>
    {/if}
  </ul>

  <h2 id="estudo" tabindex="-1">6. Material de estudo, não de projeto</h2>
  <div class="destaque">
    <p>
      O conteúdo é didático e, de propósito, simplificado. Ele <strong>não substitui</strong>:
    </p>
    <ul>
      <li>a edição oficial e em vigor das normas (ISA, IEC, ISO, API, ABNT, NRs, normas Petrobras e outras);</li>
      <li>os procedimentos, os padrões e a análise de riscos da empresa onde você trabalha;</li>
      <li>os manuais e as instruções dos fabricantes dos equipamentos;</li>
      <li>a permissão de trabalho, o bloqueio e a etiquetagem e as demais medidas de segurança da instalação;</li>
      <li>
        os treinamentos e as capacitações exigidos pelas NRs (como NR-10, NR-13, NR-20 e NR-33), que o app não oferece e
        não certifica.
      </li>
    </ul>
    <p>
      As simulações usam modelos simplificados e as calculadoras dão resultados para estudo. Antes de aplicar um valor ou
      um procedimento em equipamento real, confira com a norma, o projeto e o responsável técnico. Trabalho em área
      classificada, em sistema instrumentado de segurança ou em circuito energizado exige profissional habilitado e
      autorizado. A decisão de aplicar qualquer informação do app numa instalação real é de quem a aplica e da empresa
      responsável pela instalação.
    </p>
  </div>

  <h2 id="normas-marcas" tabindex="-1">7. Normas e marcas de terceiros</h2>
  <p>
    O app cita normas técnicas pelo número e pelo título e explica os conceitos com textos e desenhos próprios. Ele não
    reproduz o texto, as tabelas nem as figuras das normas, que pertencem aos órgãos que as publicam.
  </p>
  <p>
    Nomes de produtos e marcas (como HART, FOUNDATION Fieldbus, 475 Field Communicator, AMS Trex e Pepperl+Fuchs)
    pertencem a seus titulares e aparecem só para identificar a tecnologia ou o equipamento estudado. O app não tem
    vínculo com esses órgãos e empresas nem é endossado por eles. Os comunicadores do app são desenhos genéricos, feitos
    para treino. Os detalhes estão em <a href={link('direitos')}>Direitos, normas e marcas</a>.
  </p>

  <h2 id="direitos" tabindex="-1">8. Direitos autorais</h2>
  <p>
    O app, o código e o conteúdo são de {SITE.titular} e estão protegidos pela Lei 9.610/1998 (direitos autorais) e pela
    Lei 9.609/1998 (programas de computador). Estes termos não concedem nenhuma licença além do uso descrito em “O que
    você pode fazer”. Componentes de software livre usados no app seguem as próprias licenças, listadas em
    <a href={link('direitos')}>Direitos, normas e marcas</a>.
  </p>

  <h2 id="disponibilidade" tabindex="-1">9. Disponibilidade e mudanças no app</h2>
  <p>
    O app é oferecido gratuitamente, no estado em que se encontra. O responsável pode mudar, acrescentar ou retirar
    conteúdo e pode suspender ou encerrar o app, sem aviso prévio. Não há garantia de que o app fique sempre no ar, sem
    erros ou compatível com todos os aparelhos.
  </p>
  {#if comConta}
    <p>
      Sem conta, o seu progresso fica salvo só no seu aparelho e se perde se você limpar os dados do navegador, desinstalar
      o app ou trocar de aparelho. Com a conta, uma cópia fica guardada na nuvem, mas ela também é oferecida sem garantia:
      o responsável pode suspender ou encerrar a conta opcional, avisando antes no app sempre que puder, e pode excluir
      contas usadas em desacordo com estes termos.
    </p>
  {:else}
    <p>
      O seu progresso fica salvo só no seu aparelho. Ele se perde se você limpar os dados do navegador, desinstalar o app ou
      trocar de aparelho.
    </p>
  {/if}

  <h2 id="responsabilidade" tabindex="-1">10. Limites de responsabilidade</h2>
  <p>
    Na medida em que a lei permite, o responsável não responde por danos que resultem do uso do conteúdo em instalações
    reais, de decisões tomadas com base no app, de erros ou desatualizações do conteúdo, de períodos fora do ar ou da perda
    dos dados guardados no aparelho{#if comConta} ou na conta{/if}.
  </p>
  <p>
    Nada nestes termos limita direitos que a lei, inclusive o Código de Defesa do Consumidor, garante a você e que não
    possam ser afastados por contrato.
  </p>

  <h2 id="erros" tabindex="-1">11. Erros no conteúdo</h2>
  <p>
    O conteúdo é revisado, mas pode ter erros ou ficar desatualizado quando uma norma muda. Se achar um erro, avise por
    <CanalContato assunto="Erro no conteúdo do app" />, de preferência com o endereço da página. As correções entram nas
    próximas versões.
  </p>

  <h2 id="links" tabindex="-1">12. Links e serviços de terceiros</h2>
  <p>
    Algumas páginas levam a outros sites, como o botão da busca que abre a sua pergunta no claude.ai{#if comConta}, e o
      login da conta opcional acontece na tela do Google{/if}. Esses sites têm termos e políticas próprios. O responsável
    não os controla e não responde por eles.
  </p>

  <h2 id="menores" tabindex="-1">13. Menores de idade</h2>
  <p>
    O app é feito para estudantes e profissionais. Quem tem menos de 18 anos deve usá-lo com o conhecimento dos pais ou
    responsáveis.
  </p>

  <h2 id="mudancas" tabindex="-1">14. Mudanças nestes termos</h2>
  <p>
    Estes termos podem ser atualizados. A versão e a data em que passaram a valer ficam no topo desta página. Mudanças
    relevantes pedem um novo aceite na próxima vez que você abrir o app.
  </p>

  <h2 id="lei" tabindex="-1">15. Lei aplicável e foro</h2>
  <p>
    Estes termos seguem as leis do Brasil. Fica eleito o foro do domicílio de quem usa o app para resolver qualquer
    questão sobre eles.
  </p>
</Documento>
