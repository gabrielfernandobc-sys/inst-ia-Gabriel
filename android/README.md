# App Android (Play Store)

Esta pasta é o app Android do Instrumentação Industrial. Ele é um **TWA** (Trusted Web Activity): um app pequeno
que abre o site oficial em tela cheia, pelo Chrome do celular, sem barra de endereço. Todo o conteúdo vem do site,
então **o que for publicado no site aparece no app sem nova versão na loja**. Só é preciso mandar uma versão nova
do app Android quando mudar nome, ícone, endereço, atalhos ou configurações do Android.

O projeto foi gerado com o [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) do Google, a partir de
`twa-manifest.json`. Os arquivos do modelo do Bubblewrap mantêm o cabeçalho da licença Apache 2.0 do Google, e o app
usa a biblioteca Android Browser Helper (Apache 2.0); a página "Direitos, normas e marcas" do app cita as duas.

| Arquivo | Para que serve |
| --- | --- |
| `twa-manifest.json` | Fonte do projeto: nome do pacote, endereço, cores, ícones, atalhos e versão. |
| `app/`, `build.gradle`, `gradle*` | Projeto Android gerado (não edite à mão, exceto a versão; veja abaixo). |
| `gerar.mjs` | Regenera o projeto a partir do `twa-manifest.json`. |
| `assetlinks.modelo.json` | Modelo do arquivo que prova ao Android que o site e o app são do mesmo dono. |
| `loja/` | Ícone, imagem de destaque, capturas de tela e a [ficha da loja](loja/ficha.md) para copiar e colar. |

O workflow `.github/workflows/android.yml` monta o app no GitHub (não precisa de Android Studio).

## Antes de começar: decisões que travam

1. **Nome do pacote** (`packageId`). O provisório é `io.github.gabrielfernandobc_sys.instrumentacao`. Depois do
   primeiro envio para a Play Store, ele **nunca mais muda**. Com domínio próprio, o costume é o domínio ao contrário
   (ex.: `br.com.seudominio.instrumentacao`). Ficou para depois, mas tem de estar decidido antes do primeiro envio.
2. **Endereço**. O Android só abre o app sem barra de endereço se o arquivo `assetlinks.json` estiver na **raiz** do
   domínio (`https://dominio/.well-known/assetlinks.json`). O site hoje está em
   `gabrielfernandobc-sys.github.io/inst-ia-Gabriel/`, que não é raiz. Decidido: o app vai para a Cloudflare Pages,
   onde o endereço `<projeto>.pages.dev` já é a raiz. Faça a mudança (README da raiz, "Publicação") antes do passo 7.
3. **Conta de desenvolvedor na Play Console** (taxa única de US$ 25) e **12 testadores** para o teste fechado.

Mudou o pacote ou o endereço? Veja "Mudar o pacote ou o endereço", no fim.

## 1. Criar a chave de envio (uma vez só)

A Play Store guarda a chave que assina o app para os usuários (Play App Signing). Você só cria a **chave de envio**,
que prova que o arquivo enviado veio de você. Precisa do `keytool`, que vem com o Java (instale o
[Temurin 17](https://adoptium.net/pt-BR/temurin/releases/?version=17), se não tiver).

```sh
keytool -genkeypair -v -keystore upload.keystore -storetype PKCS12 -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

No Windows (PowerShell), o mesmo comando numa linha só, sem as barras invertidas. Ele pede uma senha e seus dados
(nome, cidade, país). Guarde **o arquivo `upload.keystore` e a senha** num lugar seguro e fora do repositório (um
gerenciador de senhas, por exemplo). Se perder, a Play permite trocar a chave de envio pelo suporte, mas demora.

**Nunca faça commit do `.keystore`**: o `.gitignore` desta pasta bloqueia, mas confira antes de enviar.

## 2. Guardar a chave nos segredos do GitHub

Transforme o arquivo em texto (base64):

```sh
base64 -w0 upload.keystore > upload.txt          # Linux
base64 -i upload.keystore -o upload.txt          # macOS
```

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.keystore")) | Out-File upload.txt -NoNewline   # Windows
```

No GitHub: repositório > **Settings > Secrets and variables > Actions > New repository secret**. Crie:

| Segredo | Valor |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | o conteúdo de `upload.txt` |
| `ANDROID_KEYSTORE_SENHA` | a senha que você escolheu |
| `ANDROID_CHAVE_SENHA` | a mesma senha (no formato PKCS12 a chave usa a senha do keystore) |
| `ANDROID_CHAVE_ALIAS` | `upload` (opcional: é o padrão) |

Depois apague o `upload.txt`.

## 3. Montar o app

No GitHub: **Actions > App Android (Play Store) > Run workflow**. Em uns 5 minutos a execução termina. No resumo
dela aparecem a versão, o pacote e a **impressão digital SHA-256** da chave de envio (vai no passo 7). No fim da
página, baixe **app-android**: dentro há o `app-release.aab` (para a Play Store) e o `app-release.apk` (para
instalar direto no celular). O arquivo fica disponível por 30 dias; dá para montar de novo quando quiser.

Em todo PR que mexe nesta pasta, o mesmo workflow monta o app com uma chave descartável, só para conferir que o
projeto compila.

## 4. Testar no seu celular (opcional)

Passe o `.apk` para o celular e abra (o Android pede para permitir a instalação de apps dessa origem). Enquanto o
passo 7 não estiver feito, o app abre com uma barra de endereço do Chrome no topo: é normal.

## 5. Criar o app na Play Console

1. Em [play.google.com/console](https://play.google.com/console), **Criar app**: nome "Instrumentação Industrial",
   idioma português (Brasil), App, Gratuito. Atenção: **app gratuito nunca pode virar pago** depois.
2. Preencha **Presença na loja** e **Conteúdo do app** com a [ficha da loja](loja/ficha.md) e as imagens de `loja/`.
3. Em **Teste e lançamento > Testes > Teste fechado**, crie uma versão, envie o `app-release.aab` e aceite a
   **Assinatura de apps do Google Play** (é o padrão).

## 6. Teste fechado (contas pessoais novas)

Conta pessoal criada depois de 13/11/2023 precisa de um teste fechado com **pelo menos 12 testadores inscritos por
14 dias seguidos** antes de pedir acesso à produção. Cadastre os e-mails (contas Google) em Testadores, mande o link
de inscrição e peça que eles instalem e usem o app. Passados os 14 dias, peça acesso à produção no Painel.

## 7. Ligar o site ao app (assetlinks.json)

Na Play Console, na página **Integridade do app** (aba Assinatura de apps), copie a
impressão digital **SHA-256 da chave de assinatura do app**. Copie também a da **chave de envio** (do resumo do
passo 3 ou da mesma página). Preencha `assetlinks.modelo.json` com as duas e com o nome do pacote, e publique o
arquivo como `/.well-known/assetlinks.json` na raiz do domínio. Os caminhos:

- **Cloudflare Pages** (o caminho decidido) ou domínio próprio: o site fica na raiz, e o arquivo vai em
  `public/.well-known/assetlinks.json` do app. O endereço do app Android tem de ser o mesmo (veja "Mudar o pacote
  ou o endereço", abaixo).
- **Se o site continuasse no github.io**: seria preciso um repositório público chamado
  `gabrielfernandobc-sys.github.io` (o "site de usuário" do GitHub Pages) só com `.well-known/assetlinks.json` e um
  arquivo vazio `.nojekyll` (sem ele o GitHub Pages esconde pastas que começam com ponto).

Para conferir: abra o endereço do arquivo no navegador e use a
[ferramenta do Google](https://developers.google.com/digital-asset-links/tools/generator). Com o arquivo no ar, o
app abre sem a barra de endereço (pode levar alguns minutos; reinstale o app se preciso).

## Nova versão do app Android

Só é preciso quando mudar algo do próprio app Android (o conteúdo vem do site). Suba `appVersionCode` (sempre +1) e
`appVersionName` em `twa-manifest.json` e regenere (abaixo), ou mude à mão os mesmos números em `versionCode` e
`versionName` de `app/build.gradle`. O workflow confere que os dois arquivos batem. Depois, monte (passo 3) e envie
o `.aab` novo.

## Mudar o pacote ou o endereço

1. Em `twa-manifest.json`, troque `packageId` (só antes do primeiro envio para a Play) e/ou `host`, `startUrl`,
   `iconUrl`, `maskableIconUrl`, `webManifestUrl`, `fullScopeUrl` e as URLs dos `shortcuts`.
2. No app, troque `SITE.url` e `SITE.hostsOficiais` em `src/lib/site.ts`, e o `BASE_PATH` do deploy se o site for
   para a raiz de um domínio.
3. Regenere o projeto e faça commit do que mudar:

   ```sh
   cd android
   npm install
   npm run gerar                                       # baixa ícones e manifest do site publicado
   npm run gerar -- --origem http://localhost:4173/    # ou do `npm run preview` local, antes de publicar
   ```

4. Atualize o nome do pacote em `assetlinks.modelo.json`.
