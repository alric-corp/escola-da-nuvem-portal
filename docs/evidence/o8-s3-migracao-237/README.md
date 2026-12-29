# O8 · Caso resolvido e pistas em classes do S3 e estratégias de migração (#237)

Evidência da Claude Code OP 1 para a terceira fatia da O8, depois de mensagens (#256) e criptografia (#309).

## Como reproduzir

Na raiz do repositório, com o build feito (`npm run build`):

```sh
node docs/evidence/o8-s3-migracao-237/medir.mjs <caminho para frontend/dist> antes|depois
```

- **Antes:** build da main `2c4e1b61`.
- **Depois:** build da branch `feat/o8-s3-migracao-237`.
- **Dados:** sessão sintética. No cenário de exame, há um simulado em modo exame em andamento.
- Cada captura recorta só a seção de prática. As medidas ficam em `medicoes.json`.

## Medidas

Altura da seção de prática, em pixels. Não houve rolagem horizontal em nenhuma das capturas.

| Cenário | S3 antes | S3 depois | 7 Rs antes | 7 Rs depois |
| --- | --- | --- | --- | --- |
| 1440 px, Claro | 704 | 898 | 1671 | 2364 |
| 390 px, Claro | 891 | 1108 | 2529 | 3247 |
| 320 px com texto a 200%, Escuro | 2178 | 2760 | 7865 | 9297 |
| Exame ativo, 1440 px, Claro | 704 | 678 | 1671 | 1307 |

As capturas `depois-*-caso-aberto-*` e `depois-*-pistas-e-retorno-*` mostram os estados que só existem depois.

## O que mudou

- **Caso resolvido, um por tema:** recolhido, com outro cenário, cinco etapas e uma fonte oficial.
  - S3: etiquetas pequenas que vivem 20 dias. A decisão é manter S3 Standard e expirar com S3 Lifecycle.
  - Migração: 40 aplicações sem inventário. A decisão é levantar uso e dependências antes de escolher o R.
- **Duas pistas por cenário:** oito no S3 e sete na migração. A segunda só aparece depois que a primeira é aberta.
- **Cenários:** situações, opções, ordem, respostas e retornos iguais aos da main.
- **Exame ativo ou histórico ainda não confirmado:** nas duas práticas, caso, pistas, botão de verificação e retorno ficam ocultos, como em mensagens e criptografia (#309, opção B). Antes, o botão respondia durante o exame.

## Correção de foco após a revisão (29/12)

Os pareceres do primeiro head apontaram um P2: no S3, cujos cenários recolhem, o teclado caía no `body` quando o exame começava em outra aba, e o resumo focado podia ficar fora da tela quando o caso voltava. A correção fica no trecho de foco de `refreshChallengeLinks()`, em `frontend/app.js`:

- o destino é a opção marcada à vista; se a escolha, ou a primeira opção, está num cenário fechado, é o resumo desse cenário, sem abri-lo;
- o resumo de um cenário passa a ser acompanhado quando o caso e as pistas voltam, como já acontecia com a opção;
- para acompanhar, basta o elemento ainda aparecer na tela, porque o aviso de sincronização pode crescer antes e deixá-lo só em parte visível.

O teste `#237: exame em outra aba com cenário do S3 recolhido…`, em `tests/aws-challenges-browser.mjs`, falha sem a correção nas três larguras.

## Fontes AWS, consultadas em 29/12/2026

- [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html)
- [S3 Intelligent-Tiering](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html)
- [Transições do S3 Lifecycle](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html)
- [Expiração de objetos](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-expire-general-considerations.html)
- [Opções de restauração de objetos arquivados](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html)
- [AWS Application Discovery Service](https://docs.aws.amazon.com/application-discovery/latest/userguide/what-is-appdiscovery.html), fechado a novos clientes
- [AWS Transform](https://docs.aws.amazon.com/transform/latest/userguide/what-is-service.html)
- [Dados para avaliar o portfólio de aplicações](https://docs.aws.amazon.com/prescriptive-guidance/latest/application-portfolio-assessment-guide/understanding-initial-assessment-data-requirements.html)
- [Estratégias de migração, os 7 Rs](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html)

## Limites

- **Foco no S3:** se o aviso de sincronização empurrar o elemento focado inteiro para fora da janela antes de o caso voltar, a rotina não o busca, como quando a pessoa rola para longe.
- Durante o exame, a introdução continua citando o caso e as pistas, como nas práticas já publicadas.
- Na migração, trocar a opção depois de verificar não apaga o retorno anterior. No S3, apaga. Os dois comportamentos já existiam.
- Testes só em Chromium. Fala de leitor de tela fora da prova.
