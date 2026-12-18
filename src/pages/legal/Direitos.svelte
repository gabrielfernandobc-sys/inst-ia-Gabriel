<script lang="ts">
  import CanalContato from '../../components/legal/CanalContato.svelte'
  import Documento from '../../components/legal/Documento.svelte'
  import { link } from '../../lib/rota.svelte'
  import { SITE, TERMOS, anosDireitos } from '../../lib/site'

  const secoes = [
    { id: 'autoria', titulo: 'Autoria e direitos autorais' },
    { id: 'uso', titulo: 'O que pode e o que não pode' },
    { id: 'codigo', titulo: 'Código-fonte' },
    { id: 'normas', titulo: 'Normas técnicas citadas' },
    { id: 'marcas', titulo: 'Marcas de terceiros' },
    { id: 'software', titulo: 'Software livre usado no app' },
    { id: 'avisar', titulo: 'Achou seu conteúdo aqui, ou uma cópia deste app?' },
  ]

  const MARCAS = [
    { marca: 'HART e FOUNDATION Fieldbus', titular: 'FieldComm Group' },
    { marca: '475 Field Communicator e AMS Trex', titular: 'Emerson' },
    { marca: 'Pepperl+Fuchs', titular: 'Pepperl+Fuchs' },
    { marca: 'PROFIBUS', titular: 'PROFIBUS & PROFINET International' },
    { marca: 'Petrobras', titular: 'Petróleo Brasileiro S.A.' },
  ]

  const NORMAS = [
    { orgao: 'ISA (International Society of Automation)', exemplos: 'ISA-5.1 (simbologia), ISA-84, ISA-18.2' },
    { orgao: 'IEC (International Electrotechnical Commission)', exemplos: 'IEC 61511, IEC 61508, IEC 60751, IEC 60584-1, IEC 61158-2, IEC 60079-14' },
    { orgao: 'ISO (International Organization for Standardization)', exemplos: 'ISO 5167 (medição de vazão por pressão diferencial)' },
    { orgao: 'API (American Petroleum Institute)', exemplos: 'API RP 551 a 556, API Std 520, 521, 526, 670 e 2350' },
    { orgao: 'ABNT', exemplos: 'ABNT NBR 14105' },
    { orgao: 'Petrobras', exemplos: 'N-1882, N-2595, N-1883, N-1710, N-858 e outras' },
    { orgao: 'Ministério do Trabalho e Emprego', exemplos: 'NR-10, NR-13, NR-15, NR-20 (normas regulamentadoras, de acesso público)' },
  ]

  const licencas = `${import.meta.env.BASE_URL}licencas-terceiros.txt`
</script>

<Documento
  titulo="Direitos, normas e marcas"
  resumo="Quem é o autor do app, o que você pode fazer com o conteúdo e como o app trata normas e marcas de terceiros."
  vigencia={TERMOS.vigencia}
  {secoes}
>
  <h2 id="autoria" tabindex="-1">1. Autoria e direitos autorais</h2>
  <p>
    <strong>© {anosDireitos()} {SITE.titular}. Todos os direitos reservados.</strong>
  </p>
  <p>
    Os textos, as ilustrações, as animações, os exercícios, as perguntas, as simulações, as calculadoras e o código do app
    são obras protegidas pela Lei 9.610/1998 (direitos autorais) e pela Lei 9.609/1998 (programas de computador). A
    proteção existe desde a criação e não depende de registro.
  </p>

  <h2 id="uso" tabindex="-1">2. O que pode e o que não pode</h2>
  <ul>
    <li><strong>Pode:</strong> estudar, mostrar o app em aulas sem cobrar pelo acesso, compartilhar o endereço e citar trechos curtos com a fonte.</li>
    <li>
      <strong>Não pode, sem autorização por escrito:</strong> copiar, republicar ou hospedar o app ou o conteúdo, vender,
      usar em curso pago, criar versões modificadas, extrair o conteúdo com robôs ou usá-lo para treinar inteligência
      artificial.
    </li>
  </ul>
  <p>Os detalhes estão nos <a href={link('termos')}>Termos de uso</a>. Para pedir uma autorização, escreva para <CanalContato assunto="Pedido de autorização de uso" />.</p>

  <h2 id="codigo" tabindex="-1">3. Código-fonte</h2>
  <p>
    O código do app não é software livre. A licença do repositório reserva todos os direitos ao autor. Se o repositório
    estiver público no GitHub, os Termos de Serviço do GitHub permitem ver o código e criar uma cópia (fork) dentro do
    próprio GitHub, mas não permitem usar o código em outro lugar, publicar outra versão do app nem tirar dele qualquer
    parte do conteúdo.
  </p>

  <h2 id="normas" tabindex="-1">4. Normas técnicas citadas</h2>
  <p>
    O app cita normas pelo número e pelo título, para estudo, e explica os conceitos com palavras e desenhos próprios. Ele
    não reproduz o texto, as tabelas nem as figuras das normas. Os direitos sobre cada norma são do órgão que a publica.
    Para projeto, compra, inspeção ou qualquer uso profissional, consulte a edição oficial e em vigor.
  </p>
  <div class="tabela-rolagem">
    <table class="tabela">
      <thead><tr><th scope="col">Órgão</th><th scope="col">Normas citadas no app (exemplos)</th></tr></thead>
      <tbody>
        {#each NORMAS as n (n.orgao)}<tr><td>{n.orgao}</td><td>{n.exemplos}</td></tr>{/each}
      </tbody>
    </table>
  </div>

  <h2 id="marcas" tabindex="-1">5. Marcas de terceiros</h2>
  <p>
    As marcas abaixo pertencem a seus titulares. Elas aparecem no app só para identificar a tecnologia ou o equipamento
    estudado. O app não tem vínculo com essas empresas e organizações e não é patrocinado nem endossado por elas.
  </p>
  <div class="tabela-rolagem">
    <table class="tabela">
      <thead><tr><th scope="col">Marca</th><th scope="col">Titular</th></tr></thead>
      <tbody>
        {#each MARCAS as m (m.marca)}<tr><td>{m.marca}</td><td>{m.titular}</td></tr>{/each}
      </tbody>
    </table>
  </div>
  <p>
    Os comunicadores de campo da aba Comunicadores são desenhos genéricos, sem logotipos, com menus simplificados de um
    transmissor genérico. Servem para treinar a navegação e não reproduzem o software de nenhum fabricante.
  </p>

  <h2 id="software" tabindex="-1">6. Software livre usado no app</h2>
  <p>
    O app usa componentes de software livre com licença MIT, como Svelte (interface), Workbox (funcionamento sem
    internet) e Vite (montagem do app). A lista completa, com o texto de cada licença, está em
    <a href={licencas} target="_blank" rel="noopener">licencas-terceiros.txt</a>.
  </p>
  <p>
    A versão para Android foi gerada com o Bubblewrap e usa a biblioteca Android Browser Helper e componentes AndroidX,
    todos do Google, com a
    <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener">licença Apache 2.0</a>.
  </p>

  <h2 id="avisar" tabindex="-1">7. Achou seu conteúdo aqui, ou uma cópia deste app?</h2>
  <p>
    Se você tem direitos sobre algo que aparece no app e acha que o uso não está correto, ou se encontrou uma cópia deste
    app em outro endereço, escreva para <CanalContato assunto="Direitos autorais" /> com o link e os detalhes. O pedido
    será analisado e, se for o caso, o conteúdo será corrigido ou retirado.
  </p>
  <p>O endereço oficial do app é <a href={SITE.url}>{SITE.url}</a>.</p>
</Documento>
