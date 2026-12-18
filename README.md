# Instrumentação Industrial — App de Aprendizado

App interativo para aprender, testar e tirar dúvidas de instrumentação industrial e analítica, com foco em técnicos e no contexto de refinaria (simbologia ISA 5.1, P&ID, normas ISA/IEC/API/NR/Petrobras e animações).

Funciona no navegador e pode ser instalado no celular (PWA), inclusive offline.

## Rodar localmente

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run check    # checagem de tipos
npm test         # testes (cálculos, quizzes, busca, Fieldbus, comunicadores, simulações)
npm run indice   # regenera o índice de lições da busca depois de criar ou renomear uma lição
npm run build    # gera dist/
npm run e2e      # testes de tela (Playwright): percorre todas as páginas no desktop e no celular
```

Antes do primeiro `npm run e2e`, rode `npm run build` e `npx playwright install chromium`.

## Publicação

Cada push na branch `main` publica no GitHub Pages pelo workflow `.github/workflows/deploy.yml`.
Na primeira vez, ative em **Settings › Pages › Build and deployment › Source: GitHub Actions**.

### Mudança para a Cloudflare Pages com o repositório privado

Decidido em 17/12/2026: o código fica privado e o app passa a ser publicado pela Cloudflare Pages (gratuita: 500
publicações por mês). O plano gratuito do GitHub não publica Pages de repositório privado, então a ordem importa:

1. Crie uma conta gratuita em [dash.cloudflare.com](https://dash.cloudflare.com/sign-up).
2. No painel: **Workers & Pages › Create › Pages › Connect to Git**. Autorize o app da Cloudflare no GitHub só para
   este repositório e escolha-o.
3. Nome do projeto: `instrumentacao-industrial` (o endereço vira `instrumentacao-industrial.pages.dev`; se o nome
   estiver ocupado, a Cloudflare acrescenta letras).
4. Build: framework **None**, comando `npm run build`, pasta de saída `dist`, branch de produção `main`. O Node 22
   vem do arquivo `.node-version`. Salve e espere a primeira publicação.
5. Abra o endereço novo. Até o passo 6, ele mostra o aviso vermelho de cópia não oficial: é esperado.
6. Em `src/lib/site.ts`: `url` e `hostsOficiais` com o endereço novo e `hospedagem: HOSPEDAGENS.cloudflarePages`
   (a política de privacidade passa a citar a Cloudflare). No app Android, troque o endereço (veja
   `android/README.md`, "Mudar o pacote ou o endereço").
7. Só então: **Settings › General › Danger Zone › Change visibility › Private**. O endereço do github.io sai do ar,
   e o `deploy.yml` passa a ser pulado sozinho (ele só roda com o repositório público).

Na Cloudflare, o build gera também `_headers` (a mesma política de segurança da página, mais o bloqueio de abrir o
app dentro de outro site) e o `robots.txt` da raiz, que bloqueia os robôs de treinamento de IA. Com o repositório
privado, as Actions (testes e app Android) gastam da cota gratuita do GitHub, de cerca de 2.000 minutos por mês.

Cada pull request roda `.github/workflows/testes.yml`: checagem de tipos, `npm test`, build e os testes de tela
(`e2e/telas.e2e.ts`), que abrem todas as páginas do app no desktop e no celular e falham com erro no console,
página estourando a largura, texto `NaN`/`undefined` ou página vazia. Se falhar, as capturas ficam no artefato
`playwright` da execução.

## Lançamento: termos, privacidade, direitos e Play Store

- `src/lib/site.ts` é a fonte única dos dados públicos do app: nome, descrição, endereço oficial, endereços onde o
  app é oficial, responsável (titular), e-mail de contato e hospedagem. O rodapé, as páginas legais, o termo de
  aceite, o aviso de cópia e as etiquetas de SEO do `index.html` (via `vite.config.ts`) leem dali.
- **Termo de aceite**: na primeira visita, `src/components/TermoAceite.svelte` pede o aceite dos Termos de uso e da
  Política de privacidade (`#/termos`, `#/privacidade`). Nessas páginas o termo vira uma barra, para dar para ler
  antes de aceitar. O aceite fica no aparelho (`instrumentacao:aceite:v1`). Mudou algo que a pessoa precisa saber?
  Suba `TERMOS.versao` e `TERMOS.vigencia` em `site.ts`: todo mundo vê o termo de novo.
- **Páginas legais** em `src/pages/legal/` (Termos, Privacidade, Direitos, normas e marcas, Contato), listadas em
  `ROTAS_LEGAIS` de `src/lib/rota.svelte.ts`. Os textos citam `SITE`, então não precisam de edição ao trocar nome,
  endereço ou contato.
- **Dados no aparelho**: `src/lib/dados-locais.ts` lista tudo o que o app guarda no `localStorage`, para a política
  de privacidade e para os botões "Baixar meus dados" e "Apagar tudo deste aparelho". O teste
  `dados-locais.test.ts` falha se surgir uma chave `instrumentacao:*` nova fora da lista: inclua ela lá (e na
  política, se for um tipo de dado novo).
- **Cópia não oficial**: fora dos endereços de `SITE.hostsOficiais` (e de `localhost`), ou dentro de um quadro de
  outro site, o app mostra um aviso vermelho com o link oficial (`src/components/AvisoCopia.svelte`).
- **Licença**: `LICENSE` reserva todos os direitos (o código é público para leitura, não para cópia). O build gera
  `licencas-terceiros.txt` com as licenças dos componentes de software livre.
- **Segurança e SEO**: o build põe no `index.html` uma política de segurança de conteúdo (CSP) por `<meta>` (o
  GitHub Pages não permite cabeçalhos), etiquetas Open Graph e dados estruturados (JSON-LD).
- **Imagens**: `npm run imagens` (depois de `npm run build`) gera a imagem de compartilhamento, os ícones dos atalhos,
  as capturas de tela do manifest e as imagens da Play Store a partir do app de verdade.
- **Testes**: `e2e/lancamento.e2e.ts` (aceite, rodapé, dados, SEO) e `e2e/acessibilidade.e2e.ts` (WCAG 2.1 AA com
  axe, tema claro e escuro). Os demais testes de tela aceitam o termo antes de abrir as páginas (`e2e/apoio.ts`).
- **Play Store**: o app Android (TWA) fica em `android/`, montado pelo workflow `.github/workflows/android.yml`. O
  passo a passo completo, da chave de assinatura ao teste fechado, está em [`android/README.md`](android/README.md),
  e os textos da loja em [`android/loja/ficha.md`](android/loja/ficha.md).

## Login com o Google (opcional)

Quem quiser entra com a conta Google na página Progresso e o progresso passa a valer em todos os aparelhos em que
entrar. Quem não entra não percebe nada: o app funciona igual e nem baixa o código da conta. O código está pronto e
fica desligado enquanto `SITE.conta` (em `src/lib/site.ts`) estiver vazio.

**Como funciona**

- `src/lib/conta/conta.svelte.ts` é a parte leve, sempre carregada: o estado da conta e os botões. O cliente do
  Supabase fica em `src/lib/conta/nuvem.ts`, num arquivo à parte (`nuvem-*.js`, ~60 kB comprimido), baixado só por
  quem entra ou já tem sessão. Ele fica fora do cache offline inicial e é guardado na primeira vez que é usado.
- Login com o Google pelo fluxo PKCE: o Google devolve `?code=` no endereço, sem brigar com as rotas por `#`. Depois
  do login o app volta à página em que a pessoa estava.
- Sincronização (`src/lib/conta/sincronia.ts` e `mesclar.ts`): ao entrar, ao abrir o app e alguns segundos depois de
  cada mudança, o app lê a conta, junta com o aparelho e grava a junção nos dois lados. Nada se perde: lições,
  notas (vale a maior), dias de estudo, abas vistas e desafios vencidos se somam; "Continuar de onde parou" vem do
  aparelho que estudou por último. Vão para a conta o progresso, as simulações e as perguntas já vistas; os valores
  das calculadoras e o aceite dos termos ficam só no aparelho. "Zerar progresso" zera também a conta.
- Banco: `supabase/schema.sql`, uma linha por pessoa (`progresso`), com Row Level Security: cada conta só lê e grava a
  própria linha. "Excluir minha conta" chama `excluir_minha_conta()`, que apaga a conta e a linha junto.
- A sessão fica no aparelho em `instrumentacao:sessao:v1` (listada na política, fora do arquivo "Baixar meus dados").
- Com `SITE.conta` preenchido, a política de privacidade, os termos, o termo de aceite e a página Sobre passam a falar
  da conta, e a CSP libera o endereço do Supabase.

**Para ligar (uma vez, uns 30 minutos)**

Use o endereço definitivo do app (`SITE.url`) nos passos abaixo. Se for mudar para a Cloudflare, faça a mudança antes.

1. **Supabase**: crie uma conta em [supabase.com](https://supabase.com) e um projeto (New project) no plano Free,
   com o nome `instrumentacao-industrial` e a região **South America (São Paulo)**. Guarde a senha do banco num lugar
   seguro; o app não usa.
2. No projeto, abra **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication > Sign In / Providers**: desligue **Email** (assim ninguém cria conta com e-mail e senha) e
   abra **Google**. Deixe a página aberta: ela mostra a **Callback URL**, que vai no passo 5.
4. **Google**: em [console.cloud.google.com](https://console.cloud.google.com), crie um projeto e abra **Google Auth
   Platform**:
   - **Branding**: nome do app "Instrumentação Industrial", e-mail de suporte, página inicial (`SITE.url`), política
     de privacidade (`SITE.url` + `#/privacidade`), termos (`SITE.url` + `#/termos`) e, em domínios autorizados, o
     domínio do app (por exemplo `instrumentacao-industrial.pages.dev`). Não envie logo por enquanto: logo exige
     verificação do Google.
   - **Audience**: tipo **External** e clique em **Publish app** (fica "In production"). Em "Testing", só os e-mails
     de teste conseguem entrar.
   - **Data Access**: os escopos padrão (`openid`, `email`, `profile`) bastam e não precisam de verificação.
5. Ainda no Google, em **Clients > Create client**: tipo **Web application**; em **Authorized JavaScript origins**,
   o endereço do app sem caminho (por exemplo `https://instrumentacao-industrial.pages.dev`; para testar no
   computador, também `http://localhost:5173`); em **Authorized redirect URIs**, a Callback URL do passo 3. Clique em
   **Create** e copie o **Client ID** e o **Client secret**.
6. De volta ao Supabase, na página do Google (passo 3): ligue, cole o Client ID e o Client secret e salve.
7. Em **Authentication > URL Configuration**: **Site URL** = `SITE.url`; em **Redirect URLs**, acrescente `SITE.url`
   seguido de `**` (por exemplo `https://instrumentacao-industrial.pages.dev/**`) e, para testar no computador,
   `http://localhost:5173/**`.
8. Em **Project Settings > API Keys**, copie a **Publishable key** (`sb_publishable_...`); o **Project URL**
   (`https://<id>.supabase.co`) aparece em **Project Settings > Data API** e no botão **Connect**. Esses dois podem
   ficar no código. Nunca coloque no código nem envie a ninguém a **Secret key** (`sb_secret_...`) nem o Client secret.
9. Em `src/lib/site.ts`: preencha `SITE.conta.supabaseUrl` e `SITE.conta.chavePublica`; suba `TERMOS.versao` para
   `'2'` e `TERMOS.vigencia` para a data do dia (o teste `site.test.ts` cobra isso: todo mundo aceita a política
   nova); confira se `SITE.contato` está preenchido, porque com a conta a política precisa de um canal para pedidos
   sobre os dados.
   Depois do deploy, atualize a ficha da Play (`android/loja/ficha.md`, "Com o login do Google ligado").

**Bom saber**

- No plano Free, o projeto do Supabase é pausado depois de uma semana sem nenhum acesso; com gente usando, não pausa.
  Pausado, o login falha e o app segue com o progresso no aparelho; dá para reativar no painel.
- A tela do Google mostra `<id>.supabase.co` como destino. Trocar por um domínio próprio exige plano pago no Supabase.
- Teste o login no iPhone com o app instalado na tela de início: no iOS, sites instalados às vezes abrem o login
  numa janela à parte. Se a sessão não voltar para o app, entre pelo Safari.

## Estrutura

- `src/lib/modulos.ts` — catálogo de trilhas e módulos.
- `src/lib/progresso.svelte.ts` — progresso salvo no aparelho (localStorage): lições e quizzes dos módulos,
  o que foi visto nas abas práticas (`registrarAba`) e a última página aberta (`registrarPagina`, usada no
  "Continuar de onde parou" do Início).
- `src/lib/abas.ts` — abas do menu (nome, rótulo, ícone e descrição usada nos atalhos do Início).
- `src/lib/rota.svelte.ts` — rotas por hash (`#/modulo/...`), compatível com o Pages.
- `src/pages/` — telas (Início, Módulos, Módulo, Progresso, Sobre).
- `src/components/AnimacaoMalha.svelte` — exemplo de animação SVG de malha de controle.

Stack: Vite + Svelte 5 + TypeScript + vite-plugin-pwa. As animações 3D (Three.js) entram nos próximos módulos.

## Módulos com conteúdo

- `pid-isa-5-1`: P&ID e simbologia ISA 5.1 (modelo).
- `sis-iec-61511`: segurança funcional (ISA-84 / IEC 61511 / N-2595), com calculadora LOPA e simulador de votação.
- `api-rp`: práticas API (RP 551–556, Std 520/521, 2350), com prática de montagem de tomadas de impulso.
- `nrs`: NR-10 (incluindo a nova redação de 2026) e NR-13, com classificador de vasos e sequência de desenergização.
- `petrobras-n`: mapa das normas Petrobras de instrumentação, com o fluxo de documentos do P&ID ao campo.
- `vazao`, `nivel`, `temperatura`, `analisadores`: medição, com simuladores (placa de orifício, nível DP, Pt100 a 2/3/4 fios, cromatograma e tempo de atraso).
- `malhas-controle`: malha fechada, ações PID, cascata/razão/feedforward e sintonia, com simulador PID em tempo real.
- `pressao`: unidades e referências (com conversor), transmissores, manifolds e calibração, com manifold de 3 vias e bancada de calibração.
- `valvulas`: corpos, atuadores e falha segura, posicionadores, Cv e característica, com atuador animado e curva instalada.

Toda lição termina com "Verifique o que entendeu": perguntas rápidas com retorno na hora, em `verificacao.ts` de cada
módulo (helper `q()` de `src/conteudo/verificacao-util.ts`, a primeira alternativa é a correta e a ordem é sorteada na tela).

### Perguntas geradas na hora

Além das perguntas fixas, cada módulo tem `geradores.ts`: modelos que montam perguntas novas a cada rodada, sem internet
e sem IA. Há três tipos:

- **Contas com valores sorteados** (4–20 mA, LRV/URV, Pt100, placa de orifício, LOPA, Cv/Kv, queda de tensão no
  segmento FF...): a resposta é calculada, as alternativas erradas vêm dos erros típicos (esquecer o zero vivo, inverter
  a escala, contar um condutor só) e a explicação mostra a conta.
- **Catálogos** (`geradorCatalogo`): normas, tipos de medidor, blocos FF, erros com comunicador. Sorteia um item e usa
  as respostas de outros itens como alternativas erradas.
- **Combinações** (tags ISA, balões, linhas de sinal, modos de bloco numa malha FF): monta o caso e calcula a resposta
  com o mesmo modelo das cenas do app.

O quiz do módulo mistura metade de perguntas geradas com metade do banco fixo, priorizando as que a pessoa ainda não viu
(histórico em `localStorage`, chave `instrumentacao:perguntas-vistas:v1`; "Zerar progresso" limpa). O "Verifique o que
entendeu" traz as perguntas fixas da lição e até duas geradas; no fim, "Novas perguntas ↻" monta outra rodada só com
geradas. As abas Fieldbus e Comunicadores usam `src/lib/fieldbus/geradores.ts` e `src/lib/comunicadores/geradores.ts`.
O motor fica em `src/lib/quiz` e `npm test` roda cada modelo com 300 sementes (texto sem `NaN`, alternativas distintas,
resposta válida, variedade).

## Glossário e tira-dúvidas

- `#/glossario`: termos em `src/conteudo/glossario/termos.ts` (campo `modulo` liga o termo ao módulo).
- `#/duvidas` (lupa no topo): é a busca do app inteiro, tudo no aparelho. `busca.ts` procura nas perguntas
  frequentes (`perguntas.ts`), no glossário e no índice de páginas (`paginas.ts`): módulos, lições e práticas,
  calculadoras, seções, blocos e problemas do Fieldbus, lições e simuladores dos comunicadores, exemplos e desafios das
  simulações. Quase tudo vem direto das listas de cada aba (`src/lib/fieldbus/secoes.ts`,
  `src/lib/comunicadores/secoes.ts`, `CALCULADORAS`, `EXEMPLOS`, `DESAFIOS`); as lições dos módulos carregam sob demanda,
  então os títulos, resumos e pontos-chave delas ficam em `indice-licoes.ts`, gerado por `npm run indice`.
  `indice.test.ts` falha quando esse arquivo fica desatualizado e `busca.test.ts` confere que toda aba está no índice,
  que todo link abre uma página que existe e que perguntas típicas acham a página certa.
- Termos do glossário apontam para um módulo (`modulo`) ou para uma página de aba (`aba`, ex.: `'fieldbus/barreiras'`).
  O app não embute IA porque uma chave de API num site estático ficaria pública; o tira-dúvidas oferece abrir a
  pergunta, já com contexto, no Claude ou copiá-la para qualquer assistente. Um assistente embutido exigiria um
  servidor intermediário que guarde a chave e limite o uso.

## Simulações (editor de diagramas)

`#/simulacoes`: o usuário monta um P&ID com peças do almoxarifado, liga tubulação e fiação e põe a malha para rodar.

- `src/lib/simulacao/catalogo.ts`: peças do almoxarifado (portas, tamanho, textos de ajuda), faixas e sintonias típicas.
- `src/lib/simulacao/diagrama.ts`: regras de ligação (com mensagens que explicam o erro), tags ISA automáticas e traçado das linhas.
- `src/lib/simulacao/motor.ts`: simulação didática. A rede hidráulica é resolvida como um circuito (vazão ∝ ΔP), com
  tanques, trocador a vapor, transmissores, PID com anti-windup e válvulas com posição de falha.
- `src/lib/simulacao/modelos.ts`: exemplos prontos e desafios guiados (`avaliarDesafio`).
- `src/lib/simulacao/validar.ts`: botão "Verificar" (o que está solto ou incoerente).
- `src/components/simulacao/`: editor (toque e mouse: arrastar, pinça para zoom), almoxarifado, painel/faceplate e tendência.
- Diagramas e desafios concluídos ficam no aparelho (`instrumentacao:simulacoes:v1`).

### Comunicador na malha simulada

No modo Simular, o botão "Comunicador" (ou "Ligar o comunicador neste transmissor", no painel do transmissor) prende
um comunicador tipo 475 ou tipo Trex num transmissor da planta. O comunicador conversa com o mesmo objeto que o motor
usa, então range, unidade, damping, loop test e modo dos blocos FF valem na malha na hora.

- Cada transmissor é HART (4–20 mA) ou FOUNDATION Fieldbus (`protocolo` na peça, escolhido no modo Montar ou no painel do
  comunicador). O SDCD lê a corrente com o range dele (`FAIXA` do catálogo): re-range só no transmissor faz o SDCD ler
  errado, como na planta. Corrente fora de 3,6–21 mA ou status Bad viram BAD e o controlador segura a saída.
- `src/lib/simulacao/instrumentos.ts`: transmissores da planta (HART e FF), ruído, leitura do SDCD (NE 43), display e
  corrente da malha. `campo.svelte.ts` guarda a instrumentação reativa (transmissores, segmento FF, cabo/jumper e o
  defeito em treino) e sobrevive ao "Reiniciar", como a configuração de um transmissor real.
- `src/lib/simulacao/defeitos.ts`: defeitos para diagnosticar (sensor aberto, cabo aberto, jumper no resistor, saída
  fixada, range, damping, raiz dupla, blocos FF em OOS/Man, escala do AI), com como achar e como corrigir.
- `src/components/simulacao/ComunicadorMalha.svelte` (painel), `MalhaCampo.svelte` (desenho ao vivo da malha),
  `PainelSdcd.svelte` (transmissor × SDCD e experimentos), `DefeitosMalha.svelte` e `TesteMalha.svelte` (roteiro de
  teste de malha 4/12/20 mA e válvula 0/50/100 %).
- `src/lib/simulacao/simulacao.test.ts`: re-range, unidade, damping, falhas, loop test pelo comunicador e defeitos.

## Comunicadores (HART e Foundation Fieldbus)

`#/comunicadores`: lições animadas sobre como ligar o comunicador de campo e dois simuladores com desenhos genéricos
(tipo 475 e tipo Trex), em que os botões do próprio aparelho percorrem os menus. É uma simulação educativa: os menus são
simplificados e não reproduzem o software de nenhum fabricante.

- Rotas: `#/comunicadores/475`, `#/comunicadores/trex` (simuladores) e `#/comunicadores/<lição>` (sinal, ligacao,
  resistor, erros, fieldbus).
- `src/lib/comunicadores/ligacao.ts`: regras de ligação (onde estão as garras, qual borne, resistor, polaridade) e a
  conta do resistor (mínimo de 230 Ω para o HART, máximo pela tensão da fonte).
- `src/lib/comunicadores/hart.ts`: transmissor HART simulado (range, unidade, damping, zero trim, trim do sensor e do D/A).
- `src/lib/comunicadores/ff.ts`: segmento FF com PT-201 (RB, TB, AI) e FV-201 (RB, TB, PID, AO): modos, status,
  parâmetros que só mudam em OOS e o PID rodando no posicionador. Usa os tipos de `src/lib/fieldbus/blocos.ts`.
- `src/lib/comunicadores/menus*.ts` e `aparelhos.ts`: árvore de menus (itens, valores editáveis, métodos passo a passo e
  painéis); `navegador.svelte.ts` cuida da pilha de telas, das edições pendentes e do SEND.
- `src/components/comunicadores/`: os dois aparelhos (corpo, bornes e tela), a bancada animada, a cadeia de blocos FF
  (reaproveita `src/components/fieldbus/BlocoFF.svelte`) e as lições.
- `src/lib/comunicadores/comunicadores.test.ts`: ligações, resistor, trims, modos FF e navegação nos menus.

## Cálculos (fórmulas de campo animadas)

`#/calculos`: o usuário digita as medidas de campo, toca em "Calcular e animar" e vê a montagem funcionando, a conta
passo a passo e o resultado, com unidade escolhida em cada campo e em cada resultado. `#/calculos/<grandeza>` filtra a lista
e `#/calculos/<id>` abre uma calculadora.

- `src/lib/calculos/<grandeza>.ts` (nivel, vazao, pressao, temperatura, analisadores, sinais): funções físicas e as
  calculadoras (entradas, hipóteses, passos, resultados, cena e mostradores). Catálogo em `src/lib/calculos/index.ts`.
- `src/lib/calculos/unidades.ts`: unidades e conversões; tudo é calculado no SI.
- Vazão por deprimogênio segue a ISO 5167 (Reader-Harris/Gallagher, Venturi, bocais, expansibilidade). Termopares usam os
  coeficientes NIST ITS-90 (`nist-termopar.ts`) e o Pt100 a IEC 60751.
- `src/lib/calculos/calculos.test.ts`: confere contra tabelas NIST, IEC 60751 e uma implementação independente da
  ISO 5167, e roda todas as calculadoras com os valores padrão.
- `src/components/calculos/`: tela da calculadora e as cenas animadas (tanque, tubo, temperatura, pressão, analisador, malha).
- Os últimos valores digitados ficam no aparelho (`instrumentacao:calculos:v1`).

## Fieldbus (Foundation Fieldbus H1)

`#/fieldbus`: como funciona e como diagnosticar uma rede FF H1, com animações e exercícios. Seções:
`#/fieldbus` (visão geral), `/fisica` (cabo, condicionador, terminadores, Manchester, topologias e projeto do segmento),
`/barreiras` (área classificada com barreira de campo, saída Ex ia de ~13 V que cai com o consumo),
`/aterramento` (blindagem, laço de terra, aterramento capacitivo e como testar),
`/las` (LAS, live list, endereços e macrociclo), `/blocos` (biblioteca, ligação de blocos, modos e status;
`/blocos/<id>` abre a ficha de um bloco), `/diagnostico` (roteiro, valores de referência e bancada com defeitos, em
rede com device couplers ou com barreira Ex; `/diagnostico/<caso>` abre a bancada já num defeito) e `/problemas`
(assistente do sintoma à causa e cartões de problemas típicos; `/problemas/<id>` rola até o cartão).

- `src/lib/fieldbus/blocos.ts`: conteúdo canônico dos blocos FF (RB, TB, AI, AO, PID…), modos e qualidades de status.
  Também usado pela aba Comunicadores. Não renomeie os ids: outras telas linkam `#/fieldbus/blocos/<id>`.
- `src/lib/fieldbus/segmento.ts` (projeto do segmento), `modos.ts` (modo atual e status de AI/PID/AO),
  `diagnostico.ts` (faixas de leitura e casos de defeito, com couplers e com barreira), `perguntas.ts` (verificação
  de cada seção), `barreira.ts` (saída da barreira de campo e consumo no tronco, calibrados com a folha de dados
  Pepperl+Fuchs FieldBarrier), `aterramento.ts` (laço de terra) e `problemas.ts` (problemas típicos e o assistente).
- `src/components/fieldbus/`: `BlocoFF.svelte` (desenho de bloco reutilizável, com `desenho.ts` para ligar blocos),
  cenas animadas e a bancada de diagnóstico; `secoes/` tem o texto de cada seção.
- `src/lib/fieldbus/fieldbus.test.ts`: testes da lógica (`npm test`).

## Navegação

Menu do topo (desktop) e barra de baixo (celular) usam o mesmo array `ABAS` de `src/lib/abas.ts`. Busca (lupa),
Progresso e Sobre ficam como ícones no canto do topo; a barra do celular se ajusta ao número de abas (campo `curto` para rótulo reduzido).

As abas grandes (Simulações, Cálculos, Fieldbus, Comunicadores, Glossário, Busca e Progresso) carregam sob demanda:
`src/App.svelte` tem o mapa `PAGINAS` com `import()` de cada uma e `src/components/Carregar.svelte` mostra
"Carregando…" enquanto o pedaço chega. Uma aba nova grande deve entrar nesse mapa, não no import do topo.

## Sobre as normas

O conteúdo explica as normas com textos e animações próprios, sem reproduzir o texto delas. Consulte sempre a edição oficial.

## Como criar um módulo com conteúdo

O módulo "P&ID e simbologia ISA 5.1" é o modelo. Cada módulo tem lições, práticas e um quiz:

1. Crie `src/conteudo/<id-do-modulo>/index.ts` exportando um `ConteudoModulo` (veja `src/conteudo/tipos.ts`).
2. Escreva cada lição como um componente Svelte em `licoes/`, usando os blocos de `src/components/aula`
   (`Destaque`, `Figura`, `Tag`) e os símbolos de `src/components/isa` (`Balao`, `LinhaSinal`, `Valvula`, `DecomporTag`).
3. Práticas interativas (diagramas, simulações) são componentes livres; o P&ID da destilação
   (`src/conteudo/pid-isa-5-1/diagrama`) mostra como desenhar a partir de dados.
4. Crie `verificacao.ts` com duas perguntas rápidas por lição (chave = `id` da lição) e envolva as lições com
   `comVerificacao([...], verificacao)`.
5. Crie `geradores.ts` exportando `geradores: GeradorPergunta[]`, com pelo menos um modelo por lição (`licao` = `id` da
   lição), e passe a lista no `geradores` do quiz. O teste confere que toda lição tem modelo.
6. Registre o módulo em `src/conteudo/index.ts` e mude o `status` dele para `'disponivel'` em `src/lib/modulos.ts`.
7. Rode `npm run indice` para as lições novas entrarem na busca e faça commit de `src/conteudo/duvidas/indice-licoes.ts`.

As rotas, a navegação entre etapas, o quiz (sorteio, correção explicada, nota) e o progresso já são genéricos.
