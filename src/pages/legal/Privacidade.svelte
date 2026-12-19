<script lang="ts">
  import CanalContato from '../../components/legal/CanalContato.svelte'
  import DadosAparelho from '../../components/legal/DadosAparelho.svelte'
  import Documento from '../../components/legal/Documento.svelte'
  import { link } from '../../lib/rota.svelte'
  import { SITE, TERMOS, contaConfigurada } from '../../lib/site'

  // Com a conta opcional ligada (SITE.conta preenchido), a política explica o que a conta guarda; sem ela, o app não
  // coleta nada e esses trechos não aparecem.
  const comConta = contaConfigurada()

  const secoes = [
    { id: 'responsavel', titulo: 'Quem é o responsável' },
    { id: 'coleta', titulo: 'O que o responsável coleta' },
    ...(comConta ? [{ id: 'conta', titulo: 'Conta Google (opcional)' }] : []),
    { id: 'aparelho', titulo: 'O que fica guardado no seu aparelho' },
    { id: 'cookies', titulo: 'Cookies' },
    { id: 'hospedagem', titulo: 'Hospedagem do site' },
    { id: 'terceiros', titulo: 'Quando você leva algo a outro serviço' },
    { id: 'compartilhamento', titulo: 'Compartilhamento e venda de dados' },
    { id: 'direitos', titulo: 'Seus direitos' },
    { id: 'seguranca', titulo: 'Segurança' },
    { id: 'menores', titulo: 'Crianças e adolescentes' },
    { id: 'mudancas', titulo: 'Mudanças nesta política' },
  ]
  /** Número da seção no índice ("3."). */
  const n = (id: string) => `${secoes.findIndex((s) => s.id === id) + 1}.`
  const c = SITE.conta
</script>

<Documento
  titulo="Política de privacidade"
  resumo="Como o app trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018, LGPD)."
  vigencia={TERMOS.vigencia}
  versao={TERMOS.versao}
  {secoes}
>
  <div class="destaque">
    {#if comConta}
      <p>
        <strong>Em resumo:</strong> o app funciona sem cadastro, não usa cookies, não tem anúncios e não usa ferramentas de
        análise de visitas. Sem entrar numa conta, o que você faz no app fica guardado só no seu aparelho. Se você quiser,
        pode entrar com a sua conta Google para levar o progresso a outros aparelhos: só então o app guarda o seu nome, o
        seu e-mail e o seu progresso, e você pode excluir a conta quando quiser.
      </p>
    {:else}
      <p>
        <strong>Em resumo:</strong> o app não pede cadastro, não usa cookies, não tem anúncios, não usa ferramentas de
        análise de visitas e não envia ao responsável nenhum dado seu. O que você faz no app fica guardado só no seu
        aparelho, e você pode baixar ou apagar tudo nesta página.
      </p>
    {/if}
  </div>

  <h2 id="responsavel" tabindex="-1">{n('responsavel')} Quem é o responsável</h2>
  <p>
    O responsável pelo app, que a LGPD chama de controlador, é <strong>{SITE.titular}</strong>. Para qualquer assunto sobre
    privacidade, escreva para <CanalContato assunto="Privacidade" />.
    {#if comConta}
      Como agente de tratamento de pequeno porte, o responsável não é obrigado a nomear um encarregado (DPO), conforme a
      Resolução CD/ANPD nº 2/2022, art. 11: esse canal atende os pedidos sobre seus dados.
    {:else}
      Como o app não coleta dados pessoais, não há um encarregado (DPO) nomeado: esse canal atende os pedidos sobre seus
      dados.
    {/if}
  </p>

  <h2 id="coleta" tabindex="-1">{n('coleta')} O que o responsável coleta</h2>
  {#if comConta}
    <p>
      Sem entrar na conta, nada. O app não tem formulário, cookies, pixel de rastreamento, ferramenta de análise de visitas
      nem anúncios, e o que você digita e as suas respostas não são enviados a nenhum servidor do responsável.
    </p>
    <p>
      Se você escolher entrar com a sua conta Google, o app passa a guardar os dados descritos na seção
      {n('conta').slice(0, -1)}, e só eles.
    </p>
  {:else}
    <p>
      Nada. O app não tem cadastro, formulário, cookies, pixel de rastreamento, ferramenta de análise de visitas nem
      anúncios. O que você digita, as suas respostas e o seu progresso não são enviados a nenhum servidor do responsável.
    </p>
  {/if}

  {#if comConta}
    <h2 id="conta" tabindex="-1">{n('conta')} Conta Google (opcional)</h2>
    <p>
      Na página <a href={link('progresso')}>Progresso</a>, o botão “Continuar com o Google” leva você à tela de login do
      Google. Entrar é opcional: o app inteiro funciona sem conta.
    </p>
    <ul>
      <li>
        <strong>O que é guardado:</strong> o nome, o e-mail e o endereço da foto do perfil da sua conta Google (o app não
        mostra a foto), um número que identifica a conta, e o seu progresso: módulos e lições vistos, notas dos quizzes, o
        que foi visto nas abas práticas, dias de estudo, última página aberta, perguntas já vistas, diagramas que você
        montou e desafios vencidos. Os valores digitados nas calculadoras não vão para a conta. Por segurança, o serviço
        de login registra também o endereço IP, o navegador e o horário de cada entrada.
      </li>
      <li>
        <strong>Para quê:</strong> manter você conectado e levar o seu progresso aos aparelhos em que você entrar. Nada
        mais: sem perfil de uso, sem publicidade, sem e-mails de propaganda.
      </li>
      <li>
        <strong>Base legal:</strong> execução do serviço que você pediu ao entrar (LGPD, art. 7º, V).
      </li>
      <li>
        <strong>Onde fica:</strong> no {c.servico}, serviço da {c.empresa} ({c.pais}), que guarda os dados para o app
        (operador, na LGPD), em servidores na região {c.regiao}, sob a
        <a href={c.politica} target="_blank" rel="noopener noreferrer">política de privacidade dela</a>. O login em si
        acontece na tela do Google, sob a
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política do Google</a>,
        que informa ao app só o nome, o e-mail e a foto do perfil, nunca a sua senha.
      </li>
      <li>
        <strong>Por quanto tempo:</strong> enquanto a conta existir. “Excluir minha conta”, na página Progresso, apaga na
        hora a conta e tudo o que estava guardado nela; cópias de segurança do serviço podem levar alguns dias para sumir.
        Sair da conta não apaga nada dela.
      </li>
    </ul>
  {/if}

  <h2 id="aparelho" tabindex="-1">{n('aparelho')} O que fica guardado no seu aparelho</h2>
  <p>
    Para lembrar onde você parou, o app usa o armazenamento local do navegador (localStorage). Esses dados ficam no seu
    aparelho e o responsável não tem acesso a eles{#if comConta}, a não ser a cópia do progresso que vai para a sua conta,
      se você entrar{/if}. Eles servem apenas para o app funcionar como você espera, por isso não pedimos consentimento
    para guardá-los, mas mostramos aqui tudo o que é guardado:
  </p>
  <DadosAparelho />
  <p>
    O app também guarda uma cópia dos próprios arquivos (páginas, desenhos e código) para funcionar sem internet. Essa
    cópia não tem nenhum dado sobre você. Você também pode apagar tudo pelas configurações do navegador, em “dados do site”,
    ou desinstalando o app.
  </p>

  <h2 id="cookies" tabindex="-1">{n('cookies')} Cookies</h2>
  <p>
    O app não usa cookies, nem próprios nem de terceiros. Por isso ele não mostra um aviso de cookies.
    {#if comConta}A tela de login do Google, que é um site do Google, usa os cookies do Google.{/if}
    Se algum dia o app passar a usar cookies que não sejam necessários para o funcionamento, vai pedir o seu consentimento
    antes.
  </p>

  <h2 id="hospedagem" tabindex="-1">{n('hospedagem')} Hospedagem do site</h2>
  <p>
    O site do app fica no {SITE.hospedagem.servico}, serviço da {SITE.hospedagem.empresa} ({SITE.hospedagem.pais}). Como
    acontece com qualquer site, ao abrir o app o seu navegador se conecta aos servidores dessa empresa, que registram o
    endereço IP de quem visita, por segurança. Esses registros ficam com ela, sob a
    <a href={SITE.hospedagem.politica} target="_blank" rel="noopener noreferrer">política de privacidade dela</a>, fora do
    Brasil. O responsável pelo app não tem acesso a eles.
  </p>
  <p>Se o app for instalado pela loja de aplicativos, a loja trata os dados da instalação segundo a política dela.</p>

  <h2 id="terceiros" tabindex="-1">{n('terceiros')} Quando você leva algo a outro serviço</h2>
  <p>
    Na busca do app, o botão “Perguntar no Claude” abre o site claude.ai, da Anthropic, com a sua pergunta já escrita. A
    pergunta só sai do seu aparelho se você tocar nesse botão, e daí em diante vale a política de privacidade da
    Anthropic. Não escreva nela dados pessoais nem informações confidenciais da sua empresa. O botão de copiar a pergunta só
    a coloca na área de transferência do seu aparelho.
  </p>
  <p>Links para outros sites seguem as regras desses sites.</p>

  <h2 id="compartilhamento" tabindex="-1">{n('compartilhamento')} Compartilhamento e venda de dados</h2>
  {#if comConta}
    <p>
      O responsável não vende, não aluga e não compartilha dados pessoais. Os dados da conta ficam só no {c.servico}, que os
      guarda para o app, e o login passa pelo Google, como explica a seção {n('conta').slice(0, -1)}. Não há publicidade
      nem perfil de uso. Os dados só seriam entregues a uma autoridade se a lei ou uma ordem judicial obrigasse.
    </p>
  {:else}
    <p>
      O responsável não vende, não aluga e não compartilha dados pessoais, porque não os coleta. Também não há publicidade
      nem perfil de uso.
    </p>
  {/if}

  <h2 id="direitos" tabindex="-1">{n('direitos')} Seus direitos</h2>
  <p>
    A LGPD (art. 18) garante, entre outros, os direitos de confirmar se há tratamento de dados, acessar, corrigir, apagar
    e levar os dados a outro serviço (portabilidade), e de saber com quem eles são compartilhados.
    {#if comConta}
      Você mesmo os exerce no app: os dados do aparelho, na seção {n('aparelho').slice(0, -1)} desta página (ver, baixar
      num arquivo ou apagar); os da conta, na página <a href={link('progresso')}>Progresso</a>, que mostra a conta
      conectada e tem o botão “Excluir minha conta”. Ao entrar, o progresso da conta vem para o aparelho, e daí pode ser
      baixado aqui. O nome e o e-mail vêm da sua conta Google: corrija-os lá, e eles se atualizam na próxima vez que você
      entrar.
    {:else}
      Como os seus dados do app ficam só com você, você mesmo os exerce na seção {n('aparelho').slice(0, -1)} desta
      página: ver o que está guardado, baixar tudo num arquivo ou apagar tudo.
    {/if}
  </p>
  <p>
    Para dúvidas{#if comConta} ou pedidos que você não consiga fazer pelo app{/if}, escreva para
    <CanalContato assunto="Privacidade" />. Você também pode apresentar reclamação à Autoridade Nacional de Proteção de
    Dados (ANPD), em <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">gov.br/anpd</a>.
  </p>

  <h2 id="seguranca" tabindex="-1">{n('seguranca')} Segurança</h2>
  <p>
    O app é servido só por conexão segura (HTTPS), não carrega código de outros sites e usa uma política de segurança de
    conteúdo que bloqueia scripts de outros endereços. Quem usa o seu aparelho desbloqueado pode ver o que o app guardou
    nele: num aparelho compartilhado, apague os dados ao terminar{#if comConta} e saia da conta{/if}.
  </p>
  {#if comConta}
    <p>
      Na conta, cada pessoa só consegue ler e gravar o próprio progresso: o banco de dados confere isso em cada acesso. A
      conexão com o {c.servico} também é criptografada, e o app nunca recebe a sua senha do Google.
    </p>
  {/if}

  <h2 id="menores" tabindex="-1">{n('menores')} Crianças e adolescentes</h2>
  {#if comConta}
    <p>
      O app é feito para quem tem 16 anos ou mais. Quem tem menos de 18 anos deve usá-lo, e entrar com a conta, com o
      conhecimento dos pais ou responsáveis, como dizem os <a href={link('termos')}>Termos de uso</a>. Crianças (menos de
      12 anos) não devem entrar com conta no app. Se um pai, mãe ou responsável souber que uma criança entrou, pode pedir
      a exclusão pelo canal da seção {n('responsavel').slice(0, -1)}.
    </p>
  {:else}
    <p>
      O app não coleta dados de ninguém, inclusive de crianças e adolescentes. Quem tem menos de 18 anos deve usá-lo com o
      conhecimento dos pais ou responsáveis, como dizem os <a href={link('termos')}>Termos de uso</a>.
    </p>
  {/if}

  <h2 id="mudancas" tabindex="-1">{n('mudancas')} Mudanças nesta política</h2>
  <p>
    {#if comConta}
      Se o app passar a coletar outros dados ou a usá-los para outra finalidade, esta política será atualizada antes,
      dizendo o que muda, e o app pedirá um novo aceite.
    {:else}
      Se o app passar a coletar algum dado, por exemplo com uma conta para sincronizar o progresso entre aparelhos, esta
      política será atualizada antes, dizendo o que é coletado, para quê, com qual base legal e por quanto tempo, e o app
      pedirá um novo aceite.
    {/if}
    A versão e a data em que esta política passou a valer ficam no topo da página.
  </p>
</Documento>
