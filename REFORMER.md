# Reformer & Co. no fork do Chatwoot

Este fork (`Reformer-co/chatwoot`) segue as releases do [fazer-ai/chatwoot](https://github.com/fazer-ai/chatwoot) e acrescenta poucas mudanças nossas por cima. Este arquivo explica como o fork é organizado e publicado.

## Trunk

- As nossas mudanças ficam em **`reformer/main`**, que é a **branch padrão** do fork. As branches de feature seguem o padrão `reformer/<tema>`, saem de `reformer/main` e voltam para ela por PR.
- O `main` do fork é um espelho do `fazer-ai/main`, sem ninguém mexer, e **nada depende dele**. O `main` do fazer.ai tem código que ainda não virou release, então o trunk nunca recebe esse `main`.
- `gh` no clone: sempre `--repo Reformer-co/chatwoot`, porque o fork tem pai e avô.

## Sync com o fazer.ai

- **Sob demanda**: só quando decidimos subir a versão do fazer.ai em produção. Não existe cadência fixa.
- O trunk recebe **uma tag** do fazer.ai (`vX.Y.Z-fazer-ai.N`), nunca uma branch deles.
- Um PR `chore/merge-fazer-ai-<tag>` → `reformer/main` entra com **`--merge`, nunca squash nem cherry-pick**. Squash quebra a ancestralidade, e o sync seguinte devolve o diff inteiro como conflito. Depois do merge, `git rev-list --count reformer/main..<tag>` tem que dar `0`.
- Nos conflitos, `enterprise/` e `spec/enterprise/` ficam sempre com o lado do fazer.ai.

## Versão

- Formato: **`v<versão do Chatwoot>-fazer-ai.<N do fazer.ai>-reformer.<M>`**. Exemplo: `v4.20.2-fazer-ai.154-reformer.1`.
- `M` **recomeça a cada tag do fazer.ai**. A ordem sai lendo primeiro a base, depois o `M`.
- **`-reformer.0`** é a base sem nenhuma mudança nossa. A primeira é `v4.20.2-fazer-ai.154-reformer.0`.

## Cortar uma versão

1. O que vai sair já está mesclado em `reformer/main`.
2. `gh release create v…-reformer.M --repo Reformer-co/chatwoot --target reformer/main`, como **release normal**. Pre-release não serve, porque só a release normal dispara o `publish_github_docker`.
3. As notas da release são públicas: só o que mudou, nada privado.
4. O `:latest` passa a apontar para a versão nova. **Quem usa a imagem fixa a tag exata, nunca o `:latest`.**

## Imagem

- **`ghcr.io/reformer-co/chatwoot:<tag>`**, publicada pelo `publish_github_docker.yml` do fazer.ai no **GitHub Actions do fork**: runner padrão, grátis em repo público, uns 15–24 min, `amd64` + `arm64`, só com `GITHUB_TOKEN`.
- **Uma diferença nossa no workflow**: o nome da imagem vem de `github.repository` convertido para **minúsculas**, calculado uma vez e usado em todo o arquivo. Não fixamos `reformer-co`. A Docker rejeita `Reformer-co`.
- O pacote é **privado**. Para puxar, é preciso `docker login ghcr.io` com uma credencial `read:packages`.
- Não existe build local nem push manual.

## Workflows

- Um fork nasce com o Actions sem nenhum workflow registrado. É preciso clicar uma vez em "I understand my workflows, go ahead and enable them" na aba Actions. Sem isso, o `gh workflow disable` não acha nada e a release não gera imagem.
- Desligados pela configuração do Actions (`gh workflow disable`, sem mudar código):
  - de publicação: `publish_ee_docker`, `publish_foss_docker`, `publish_github_docker_beta`, `publish_codespace_image`. Os dois primeiros disparam com tag `v*` e tentariam o Docker Hub oficial;
  - agendados, que ficam ativos depois de habilitar o Actions: `lock`, `stale`, `nightly_installer`, `ghsa-linear-sync` e `fazer_ai_whatsapp_contract` (que também roda em PR, mas só quando muda o contrato de sessão do WhatsApp);
  - `deploy_check`: roda em todo PR, espera um review app no Heroku do Chatwoot oficial e sempre falha aqui.
- Ficam ligados: os de PR (`enterprise_parity`, `run_mfa_spec`, `fazer_ai_i18n` etc.), o `frontend-fe` e o `run_foss_spec`, que rodam no push de tag.
- **Specs do backend:** o `run_foss_spec` não roda em PR. Antes de mesclar um PR nosso, roda `gh workflow run run_foss_spec.yml --repo Reformer-co/chatwoot --ref <branch> -f base=reformer/main`. Num sync, roda também com `-f full=true`. O resultado verde é condição para o merge.

## Conector do WhatsApp

- Em 2026-12-07 o WhatsApp passou a recusar o conector 1.2.0 do fazer.ai com `Client outdated (405)`: o whatsmeow dele se apresenta como a versão web `2.3000.1045649367`. Nenhuma release do fazer.ai trazia conector mais novo.
- Por isso o `docker/Dockerfile` **compila o conector** no estágio `whatsapp-connector`, em vez de copiar a imagem `ghcr.io/fazer-ai/whatsapp-connector:1.2.0`. É o mesmo código da tag `v1.2.0`, só com o número da versão web trocado pelo do whatsmeow atual (`WA_VERSION_TO`). O conector se identifica no log como `1.2.0-reformer.wa<versão>`.
- **Quando sair:** assim que o fazer.ai fixar no Dockerfile dele um conector maior que 1.2.0. O sync vai conflitar nesse estágio. Resolve-se ficando com a linha `FROM ghcr.io/fazer-ai/whatsapp-connector:<nova>` deles e apagando esta seção.
- **Se o 405 voltar antes disso:** subir `WA_VERSION_TO` para o `waVersion` do `store/clientpayload.go` do whatsmeow mais recente e cortar uma versão nova.

## `enterprise/`

- A imagem já cumpre a regra sem trabalho extra: o Dockerfile compila com a árvore oficial e a descarta, e o workflow de publicação **não usa cache**.
- **Nenhum commit nosso toca em `enterprise/` nem em `spec/enterprise/`.** O `enterprise_parity` roda em todo PR, inclusive nos PRs para `reformer/main`.
- Se um dia entrar cache de build num registro, ele usa só `mode=min`, nunca `mode=max`.
