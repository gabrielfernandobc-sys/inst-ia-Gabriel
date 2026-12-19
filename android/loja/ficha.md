# Ficha da Play Store (copiar e colar na Play Console)

Tudo aqui é sugestão: revise antes de enviar. As respostas marcadas com **(decisão sua)** dependem da lista de
decisões e não podem ser preenchidas por outra pessoa.

## Detalhes do app (Presença na loja > Página principal da loja)

**Nome do app** (até 30 caracteres)

```
Instrumentação Industrial
```

**Descrição curta** (até 80 caracteres)

```
Aprenda instrumentação de refinaria: P&ID, malhas, HART, Fieldbus e normas.
```

**Descrição completa** (até 4.000 caracteres)

```
Estude instrumentação industrial e analítica do jeito que ela é usada no campo, com foco em refinaria. Lições curtas com animações, exercícios para montar e ligar malhas, simulações, calculadoras e quizzes, tudo em português.

O QUE TEM NO APP
• P&ID e simbologia ISA 5.1: leia e monte diagramas, com símbolos, letras de identificação e linhas de sinal.
• Malhas de controle: ações do PID, sintonia, cascata, razão, feedforward e split range, com a malha respondendo na tela.
• Medição: pressão, vazão, nível, temperatura e analisadores, do princípio físico à instalação.
• Válvulas de controle: tipos de corpo, atuadores e falha segura, posicionadores e dimensionamento (Cv).
• Segurança funcional: SIS, SIL e o ciclo de vida da IEC 61511 (ISA-84).
• Normas usadas em refinaria: ISA, API RP, NR-10, NR-13 e normas Petrobras N-, com o que cada uma pede na prática.
• Simulações: monte um P&ID, ligue os instrumentos e veja a malha funcionando, com sintonia PID.
• Cálculos de campo: 47 calculadoras animadas (placa de orifício, coluna de líquido, termopar e RTD, 4 a 20 mA e outras).
• Foundation Fieldbus H1: blocos de função, segmento, barreiras, aterramento e diagnóstico de problemas.
• Comunicadores de campo: simuladores educativos de comunicadores HART e Fieldbus para treinar menus, ligação e configuração.
• Glossário e busca no app inteiro.

FEITO PARA ESTUDAR
• Funciona sem internet depois de aberto pela primeira vez.
• Sem cadastro e sem anúncios.
• Seu progresso fica só no seu aparelho. O app não coleta seus dados.
• Tema claro e escuro, no celular, no tablet e no computador.

AVISO
Este é um material de estudo. Ele não substitui as normas oficiais, os manuais dos fabricantes, os procedimentos da sua empresa nem o treinamento e a habilitação exigidos pelas NRs. As simulações são educativas e não representam aparelhos reais. Marcas citadas pertencem aos seus donos.
```

**Ícone**: `loja/icone-512.png` (512 × 512, PNG 32 bits com transparência).

**Recurso gráfico**: `loja/imagem-destaque-1024x500.png`.

**Capturas de tela do celular** (de 2 a 8, nesta ordem): `loja/telas/1-inicio.png` a `loja/telas/6-comunicador.png`
(1080 × 1920). Tablets: as mesmas servem; se a Play Console pedir capturas de tablet à parte, use também as do
celular ou gere novas com `npm run imagens` (na raiz do repositório).

## Categoria e contato (Presença na loja > Configurações da loja)

- **Tipo**: App. **Categoria**: Educação.
- **Tags**: Educação, Referência (escolha as que a Play Console oferecer).
- **E-mail de contato** (decidido): `instrumentacao.facilitada@gmail.com`, o mesmo do app (`SITE.contato` em
  `src/lib/site.ts`). Fica público na página da loja.
- **Site**: o endereço oficial do app (`SITE.url`).

## Conteúdo do app (Política > Conteúdo do app)

**Política de privacidade**

```
https://gabrielfernandobc-sys.github.io/inst-ia-Gabriel/#/privacidade
```

(Se o app mudar de endereço, troque aqui também.)

**Acesso ao app**: "Todas as funcionalidades estão disponíveis sem acesso especial" (não há login).

**Anúncios**: "Não, meu app não contém anúncios".

**ID de publicidade**: "Não" (o app não usa o ID de publicidade; o projeto Android não pede essa permissão).

**Classificação do conteúdo** (questionário da IARC): categoria "Referência, notícias ou educação". Responda "Não" a
violência, medo, sexo, linguagem imprópria, drogas, jogos de azar e compras. Interação entre usuários: "Não" (não há
chat, perfis nem conteúdo enviado por usuários). Compartilha localização: "Não". Compras digitais: "Não". Deve sair
Livre (L) no Brasil.

**Público-alvo** (decidido: 16 anos ou mais): marque "16 e 17" e "18 ou mais". Não marque faixas abaixo de 13 anos:
isso coloca o app na política de Famílias, com regras extras.

**Apps de notícias, governo, finanças, saúde**: "Não" em todas.

**Segurança dos dados**: sugestão abaixo.

| Pergunta | Resposta sugerida | Por quê |
| --- | --- | --- |
| O app coleta ou compartilha algum dos tipos de dados exigidos? | Não | O progresso, as simulações e o aceite dos termos ficam só no aparelho (armazenamento local do navegador) e nunca são enviados ao responsável pelo app. |
| Os dados são criptografados em trânsito? | (não aparece se a resposta acima for "Não") | O app só abre o site por HTTPS. |
| A pessoa pode pedir para apagar os dados? | (idem) | A página Privacidade do app tem "Apagar tudo deste aparelho". |

Dois pontos que você deve conhecer antes de responder "Não coleta":

1. O site fica no GitHub Pages, e o GitHub registra o endereço IP de quem acessa, por conta própria e para segurança
   do serviço. O responsável pelo app não recebe nem usa esses registros. A política de privacidade do app explica
   isso. Pela definição da Play, coleta é o que o app ou bibliotecas dele enviam para fora do aparelho para você ou
   para terceiros a seu pedido; o registro de acesso do servidor de hospedagem costuma ficar fora disso, mas a
   resposta é sua.
2. O botão "Perguntar no Claude" (busca do app) abre o claude.ai com o texto da pergunta, só quando a pessoa toca
   nele, e o app avisa isso antes. É uma ação da pessoa para outro serviço, que tem a própria política.

### Com o login do Google ligado

O login opcional com a conta Google (decisão 1) já está no código, mas só liga quando `SITE.conta` estiver preenchido
em `src/lib/site.ts` (passo a passo no README). Enquanto estiver vazio, valem as respostas acima. Depois de ligar, troque
na descrição completa a linha "Seu progresso fica só no seu aparelho. O app não coleta seus dados." por "Seu progresso
fica no seu aparelho. Se quiser, entre com a sua conta Google para continuar em outro aparelho." e responda assim:

| Pergunta | Resposta sugerida | Por quê |
| --- | --- | --- |
| O app coleta ou compartilha algum dos tipos de dados exigidos? | Sim | Quem entra com o Google tem nome, e-mail e progresso guardados no Supabase. |
| Os dados são criptografados em trânsito? | Sim | Tudo vai por HTTPS. |
| Quais métodos de criação de conta? | "Login com o Google" (OAuth) | É o único jeito de entrar. |
| Link para pedir a exclusão da conta | `<endereço do app>#/progresso` | A Play exige um link na web, que funcione sem o app instalado: a pessoa entra no site e toca em "Excluir minha conta". Diga também que pode pedir pelo e-mail de contato. |
| A pessoa pode pedir para apagar os dados? | Sim | "Excluir minha conta" apaga na hora a conta e o progresso guardado nela. |
| Informações pessoais | Nome, Endereço de e-mail, IDs de usuário: coletados, não compartilhados, opcionais; finalidades "Funcionalidade do app" e "Gerenciamento da conta" | Vêm da conta Google ao entrar. |
| Atividade no app | Interações com o app e Outros conteúdos gerados pelo usuário: coletados, não compartilhados, opcionais; finalidade "Funcionalidade do app" | Lições vistas, notas dos quizzes, diagramas montados e desafios vencidos. |

"Não compartilhados" porque, pela definição da Play, enviar dados a um prestador que os processa em nome do app (o
Supabase) não conta como compartilhamento. Os dados ficam no app só para a função de sincronizar o progresso.

## Países e conta

- **Países e regiões** (em Produção e em cada teste): só **Brasil** (decidido).
- **Conta de desenvolvedor**: pessoal (decidido). A Play mostra na página da loja o nome do desenvolvedor e o e-mail
  de contato.

## Versão (Teste e lançamento)

**Nome da versão**: `1.0.0 (1)`

**Notas da versão** (até 500 caracteres)

```
<pt-BR>
Primeira versão: lições com animações, P&ID e simbologia ISA, malhas de controle, medição, válvulas, SIS, normas de refinaria, simulações, 47 calculadoras de campo, Foundation Fieldbus e simuladores de comunicadores. Funciona sem internet e sem cadastro.
</pt-BR>
```

## Teste fechado (contas pessoais novas)

Conta pessoal criada depois de 13/11/2023 só libera a produção depois de um teste fechado com pelo menos 12
testadores inscritos por 14 dias seguidos. Crie uma lista de e-mails (contas Google) em Teste fechado > Testadores,
mande o link de inscrição para eles e peça que fiquem inscritos e abram o app nesse período. Depois, peça acesso à
produção em Painel.
