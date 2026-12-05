# Recuperação da publicação integrada CLF-C02

## Estado na abertura

A recuperação parte da `main` em `40c312fe87efba80547186319270a01d32642b0b`, árvore `1e96d59001368454c05365b430543e1db9b6d038`. Esse commit integra as modalidades de treino e os desafios conceituais. O cálculo local da combinação dos heads `41a97a260d720d04e7f8a8dab8c68c94fbf62dff` e `5453aeac4f48a55d176558e2ed9f33d532e58a2a` produziu a mesma árvore. [PR #50](https://github.com/alric-corp/escola-da-nuvem-portal/pull/50) · [PR #51](https://github.com/alric-corp/escola-da-nuvem-portal/pull/51)

| Entrega | Checkout aprovado pelo CI do PR | Árvore testada | Árvore do merge na `main` |
| --- | --- | --- | --- |
| Modalidades de treino · [CI #50](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47560277616) | `02da68916fe546b28f43c5fb19d4bf233b292ad8` | `4f65221b60ae4f738674ab0e01c4ee6b199a4f6d` | `4f65221b60ae4f738674ab0e01c4ee6b199a4f6d` |
| Desafios conceituais · [CI #51](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47558768406) | `22815a10d255e6ce243e25192401a5b98624aaee` | `7595ea7080e79ed550862e6182a8ca2137ffa365` | `1e96d59001368454c05365b430543e1db9b6d038` |

- O deploy #53 começou com `f34bef8f036777ef8288fa70d780b3def2336601`. Na revalidação imediatamente antes da escrita do ponteiro, encontrou a `main` em `40c312f` e recusou a ativação. [Log da ativação](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47574122831/job/145843815588)
- O deploy #54 encontrou as árvores diferentes na linha do PR #51 e parou nas pré-condições do repositório. O teste local da combinação confirma o comportamento do conjunto. A aprovação oficial da árvore vem dos quatro jobs do PR de recuperação, na mesma tentativa do CI. [Log do gate](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47574314655/job/145844492262) · [Regra de aprovação](ci-pr-evidence.md)
- A consulta pública confirmou a release `f3d704f03de9-596e76b48cf1` ativa na abertura. A raiz respondeu HTTP 200 com `Cache-Control: no-cache` e apontou para essa release. O `app.js` versionado respondeu HTTP 200 com `Cache-Control: public, max-age=31536000, immutable`. [Deploy #52](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47546906792)

## Experiência combinada

| Superfície | Comportamento a conferir | Evidências anteriores |
| --- | --- | --- |
| Simulados e Jornada | Treino por domínio em um banco, prática ou exame sem limite de tempo, revisão pelo histórico disponível e identificação de simulados completos pelos IDs da versão. A Jornada conta bancos distintos com um simulado completo concluído na meta semanal. | [Modalidades](simulados-clf-c02.md#modalidades-clf-c02) · [Jornada](minha-jornada-estudos-clf-c02.md) · [Capturas e matriz](evidence/clf-c02-practice-modes/README.md) |
| Biblioteca e desafios | Armazenamento e custos (3.6) e Integração de aplicações (3.8) oferecem feedback por requisito. O registro do desafio é participação local por conta, certificação e versão. A Biblioteca e a Jornada recolhem sugestões de desafios durante um exame ativo, inclusive um treino em modo exame. | [Cenários e matrizes](desafios-conceituais-clf-c02.md) · [Capturas e auditoria da OP 5](evidence/aws-challenges-clf-c02/README.md) |
| Sessão, sincronização e Flashcards | A sessão mantém a identidade da conta, o progresso sincronizado e as operações pendentes. A Jornada usa a agenda remota confirmada e sinaliza as avaliações pendentes separadamente. As suítes existentes cobrem reconexão, isolamento por conta, expiração e revisão confirmada. | [Sessão #45](https://github.com/alric-corp/escola-da-nuvem-portal/pull/45) · [Sincronização #46](https://github.com/alric-corp/escola-da-nuvem-portal/pull/46) · [Agenda #49](https://github.com/alric-corp/escola-da-nuvem-portal/pull/49) |

A regressão conjunta abre a ficha do Amazon SQS e valida Integração de aplicações. Depois inicia um treino em modo exame com `learningSync` habilitado. Um segundo contexto retoma a mesma pergunta na Jornada com resposta, marcação e prazo preservados. O teste também confere que a validação do desafio grava participação apenas no navegador original e não cria uma operação de sincronização. [Teste combinado](../tests/learning-practice-browser.mjs)

Na base `40c312f`, o segundo contexto apresentava uma sugestão na Jornada enquanto a leitura de tentativas da conta estava retida. Uma prática local já tornava os indicadores disponíveis e a Jornada tratava essa disponibilidade como confirmação para sugerir o desafio. A sugestão passa a aguardar a carga de tentativas, como na Biblioteca. O teste mantém a retomada da prática local disponível e confirma a sequência da sugestão durante a leitura retida, depois de o exame remoto ser conhecido e após sua conclusão confirmada. Os resultados esperados são zero, zero e uma sugestão, respectivamente.

Com Chromium e o ambiente Python de desenvolvimento instalado, reproduza a regressão a partir da raiz do repositório. A sessão e o serviço de progresso da verificação são sintéticos.

```sh
npm ci
npm run build
node --test --test-name-pattern='^CLF-C02 integrado' tests/learning-practice-browser.mjs
```

## Aceite e publicação automática

1. No PR de recuperação, compare o head da `main`, o head do PR e os dois pais do merge temporário. Os passos **Verifica checkout testado** dos quatro jobs devem apontar para esse mesmo merge temporário, na mesma tentativa do workflow. Compare a árvore inteira com a que o GitHub prepara para integração. Registre os SHAs e os links dos jobs no PR.
2. Depois de o Owner integrar o PR, acompanhe o deploy disparado pelo novo push na `main`. Confira se o gate aceitou a árvore integrada, se a ativação gravou o ponteiro, se a invalidação terminou e se o smoke público passou. Aguarde a conferência da release ativa antes de outra integração.
3. Verifique no domínio público se a raiz aponta para a release do novo merge e se o `app.js` versionado é servido com cache imutável. Registre o ID da release e o resultado do deploy. A verificação do ponteiro e do manifesto cobre a publicação estática. O aceite funcional autenticado usa os fluxos da tabela acima. [Procedimento de releases](../infra/FRONTEND-RELEASES.md#falhas-e-diagnóstico)
