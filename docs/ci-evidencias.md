# Evidências medidas da CI e da publicação (06 e 07/12/2026)

Registro dos tempos e das decisões observados em execuções reais do GitHub Actions. O funcionamento está descrito em
[ci-paralelizacao.md](ci-paralelizacao.md). Aqui ficam apenas os resultados medidos, com o link de cada execução.

## Tempo de certificação de um PR

Tempo de parede: do primeiro job criado ao último concluído. Runner-minutes faturáveis: soma, por job executado,
da duração arredondada para cima ao minuto.

| Arquitetura | Execuções | Tempo de parede | Runner-minutes faturáveis |
|---|---|---|---|
| Serial, quatro jobs (antes do PR #74) | 7 runs verdes de 05 e 06/12 | 18,8 a 29,3 min | 30 a 43 |
| Paralela, 11 jobs (PR #74) | [47711621631](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47711621631), tentativas 1 e 2 | 6,1 e 6,3 min | 46 e 44 |
| Classificada, `FULL_CI` (PR #83) | [47717044266](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47717044266) | 6,6 min | 52 |

No `FULL_CI`, o caminho crítico passou a ser o job do Backend, com 6 a 7,7 min. O custo em runner-minutes subiu entre
15% e 25%, porque cada um dos jobs paralelos repete o checkout e a instalação.

## Desperdício que motivou o fast path documental

O [PR #73](https://github.com/alric-corp/escola-da-nuvem-portal/pull/73) alterou apenas `AGENTS.md` e
`docs/ai-operations/README.md`. O [CI 47707144553](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47707144553)
rodou a suíte completa: 24,3 min e 39 runner-minutes. O [deploy 47710267510](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47710267510)
publicou uma release nova, embora o conteúdo publicável fosse o mesmo.

## Recusas corretas do gate de publicação

- [Deploy #68](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47727309370), commit do PR #85: recusado
  porque a `main` avançou durante a execução. O commit mais novo tem o próprio deploy.
- [Deploy #69](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47727334899), merge do PR #83: recusado
  porque a árvore integrada diferia do checkout testado. O PR #85 tinha sido integrado 15 s antes, e nada foi publicado.
- A certificação voltou com o PR #87, testado e integrado sobre a mesma base. O
  [deploy #70](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47734889918) passou no gate. O Selective
  CD decidiu publicar porque os arquivos diferiam da release ativa, e a release `a8945fedd6bb-8b6b4c69247b` foi
  ativada com smoke aprovado.

## Deploys #71 e #72: um `NO_DEPLOY` e uma recusa correta

- [Deploy #71](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47746475817), merge do PR #88 (`fe12ac5`):
  passou no gate. O Selective CD decidiu `NO_DEPLOY`, porque o conteúdo publicável era idêntico ao da release ativa. A
  linha do log: `NO_DEPLOY: nenhuma publicação necessária - conteúdo publicável idêntico ao da release ativa
  a8945fedd6bb-8b6b4c69247b (origem a8945fedd6bb) e bytes servidos conferidos: nada a enviar, ativar ou invalidar`.
- [Deploy #72](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47753516403), merge do PR #89 (`1edab20`):
  recusado no gate com "A base mudou entre teste e integração". Nada foi publicado.

Causa do #72. O CI do PR #89 ([run 47738579217](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47738579217))
testou o checkout `2f6a79d` (árvore `a4c92b6`), merge de `67c7c2b` sobre `a8945fe`. Depois disso o PR #88 foi integrado
como `fe12ac5`, e o #89 entrou sobre ele em `1edab20` (pais `fe12ac5` e `67c7c2b`, árvore `6b8ad70`). A árvore integrada
passou a conter as mudanças do #88, ausentes do checkout testado, e o gate recusou a diferença. O ruleset está com
`strict_required_status_checks_policy=false`, então o GitHub não exigiu atualizar a branch antes do merge.

Recuperação: um PR documental novo, testado sobre `1edab20`, sem merge de outro PR na janela entre o teste e a integração.
Esperado no deploy: `NO_DEPLOY` contra a release `a8945fedd6bb-8b6b4c69247b`.

## Instabilidade conhecida

O caso "tela de 390 px com toque permite montar, arrastar pelo ícone, trocar, remover e validar", de
`tests/aws-challenges-browser.mjs`, falhou de forma intermitente duas vezes: no run 47708905690 (tentativa 1) e no
[run 47736429869](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47736429869) (tentativa 1). Nos
dois casos o PR não alterava o frontend, e a tentativa seguinte, com todos os jobs reexecutados, passou. A asserção
não foi relaxada. A recertificação pode usar **Re-run all jobs** ou **Re-run failed jobs**: o gate aceita o rerun parcial legítimo e prova a procedência de cada job reaproveitado (ver [docs/ci-pr-evidence.md](ci-pr-evidence.md)).
