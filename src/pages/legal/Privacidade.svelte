<script lang="ts">
  import CanalContato from '../../components/legal/CanalContato.svelte'
  import DadosAparelho from '../../components/legal/DadosAparelho.svelte'
  import Documento from '../../components/legal/Documento.svelte'
  import { link } from '../../lib/rota.svelte'
  import { SITE, TERMOS } from '../../lib/site'

  const secoes = [
    { id: 'responsavel', titulo: 'Quem é o responsável' },
    { id: 'coleta', titulo: 'O que o responsável coleta' },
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
</script>

<Documento
  titulo="Política de privacidade"
  resumo="Como o app trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018, LGPD)."
  vigencia={TERMOS.vigencia}
  versao={TERMOS.versao}
  {secoes}
>
  <div class="destaque">
    <p>
      <strong>Em resumo:</strong> o app não pede cadastro, não usa cookies, não tem anúncios, não usa ferramentas de
      análise de visitas e não envia ao responsável nenhum dado seu. O que você faz no app fica guardado só no seu
      aparelho, e você pode baixar ou apagar tudo nesta página.
    </p>
  </div>

  <h2 id="responsavel" tabindex="-1">1. Quem é o responsável</h2>
  <p>
    O responsável pelo app, que a LGPD chama de controlador, é <strong>{SITE.titular}</strong>. Para qualquer assunto sobre
    privacidade, escreva para <CanalContato assunto="Privacidade" />. Como o app não coleta dados pessoais, não há um
    encarregado (DPO) nomeado: esse canal atende os pedidos sobre seus dados.
  </p>

  <h2 id="coleta" tabindex="-1">2. O que o responsável coleta</h2>
  <p>
    Nada. O app não tem cadastro, formulário, cookies, pixel de rastreamento, ferramenta de análise de visitas nem
    anúncios. O que você digita, as suas respostas e o seu progresso não são enviados a nenhum servidor do responsável.
  </p>

  <h2 id="aparelho" tabindex="-1">3. O que fica guardado no seu aparelho</h2>
  <p>
    Para lembrar onde você parou, o app usa o armazenamento local do navegador (localStorage). Esses dados ficam só no seu
    aparelho e o responsável não tem acesso a eles. Eles servem apenas para o app funcionar como você espera, por isso não
    pedimos consentimento para guardá-los, mas mostramos aqui tudo o que é guardado:
  </p>
  <DadosAparelho />
  <p>
    O app também guarda uma cópia dos próprios arquivos (páginas, desenhos e código) para funcionar sem internet. Essa
    cópia não tem nenhum dado sobre você. Você também pode apagar tudo pelas configurações do navegador, em “dados do site”,
    ou desinstalando o app.
  </p>

  <h2 id="cookies" tabindex="-1">4. Cookies</h2>
  <p>
    O app não usa cookies, nem próprios nem de terceiros. Por isso ele não mostra um aviso de cookies. Se algum dia passar
    a usar cookies que não sejam necessários para o funcionamento, vai pedir o seu consentimento antes.
  </p>

  <h2 id="hospedagem" tabindex="-1">5. Hospedagem do site</h2>
  <p>
    O site do app fica no {SITE.hospedagem.servico}, serviço da {SITE.hospedagem.empresa} ({SITE.hospedagem.pais}). Como
    acontece com qualquer site, ao abrir o app o seu navegador se conecta aos servidores dessa empresa, que registram o
    endereço IP de quem visita, por segurança. Esses registros ficam com ela, sob a
    <a href={SITE.hospedagem.politica} target="_blank" rel="noopener noreferrer">política de privacidade dela</a>, fora do
    Brasil. O responsável pelo app não tem acesso a eles.
  </p>
  <p>Se o app for instalado pela loja de aplicativos, a loja trata os dados da instalação segundo a política dela.</p>

  <h2 id="terceiros" tabindex="-1">6. Quando você leva algo a outro serviço</h2>
  <p>
    Na busca do app, o botão “Perguntar no Claude” abre o site claude.ai, da Anthropic, com a sua pergunta já escrita. A
    pergunta só sai do seu aparelho se você tocar nesse botão, e daí em diante vale a política de privacidade da
    Anthropic. Não escreva nela dados pessoais nem informações confidenciais da sua empresa. O botão de copiar a pergunta só
    a coloca na área de transferência do seu aparelho.
  </p>
  <p>Links para outros sites seguem as regras desses sites.</p>

  <h2 id="compartilhamento" tabindex="-1">7. Compartilhamento e venda de dados</h2>
  <p>
    O responsável não vende, não aluga e não compartilha dados pessoais, porque não os coleta. Também não há publicidade
    nem perfil de uso.
  </p>

  <h2 id="direitos" tabindex="-1">8. Seus direitos</h2>
  <p>
    A LGPD (art. 18) garante, entre outros, os direitos de confirmar se há tratamento de dados, acessar, corrigir, apagar
    e levar os dados a outro serviço (portabilidade), e de saber com quem eles são compartilhados. Como os seus dados do app
    ficam só com você, você mesmo os exerce na seção 3 desta página: ver o que está guardado, baixar tudo num arquivo ou
    apagar tudo.
  </p>
  <p>
    Para dúvidas, escreva para <CanalContato assunto="Privacidade" />. Você também pode apresentar reclamação à Autoridade
    Nacional de Proteção de Dados (ANPD), em
    <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">gov.br/anpd</a>.
  </p>

  <h2 id="seguranca" tabindex="-1">9. Segurança</h2>
  <p>
    O app é servido só por conexão segura (HTTPS), não carrega código de outros sites e usa uma política de segurança de
    conteúdo que bloqueia scripts de outros endereços. Quem usa o seu aparelho desbloqueado pode ver o que o app guardou
    nele: num aparelho compartilhado, apague os dados ao terminar.
  </p>

  <h2 id="menores" tabindex="-1">10. Crianças e adolescentes</h2>
  <p>
    O app não coleta dados de ninguém, inclusive de crianças e adolescentes. Quem tem menos de 18 anos deve usá-lo com o
    conhecimento dos pais ou responsáveis, como dizem os <a href={link('termos')}>Termos de uso</a>.
  </p>

  <h2 id="mudancas" tabindex="-1">11. Mudanças nesta política</h2>
  <p>
    Se o app passar a coletar algum dado, por exemplo com uma conta para sincronizar o progresso entre aparelhos, esta
    política será atualizada antes, dizendo o que é coletado, para quê, com qual base legal e por quanto tempo, e o app
    pedirá um novo aceite. A versão e a data em que esta política passou a valer ficam no topo da página.
  </p>
</Documento>
