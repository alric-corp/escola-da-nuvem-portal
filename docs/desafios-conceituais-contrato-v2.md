# Desafios conceituais CLF-C02: contrato de autoria V2

Base da expansão dos Desafios (issue #138). Este contrato não cria desafios novos e não altera os dois V1 (`clf-armazenamento-custos`, 3.6, e `clf-integracao-aplicacoes`, 3.8). Sem backend, persistência nova, sincronização ou recursos AWS.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `frontend/data/aws-challenges/catalog.js` | Só metadados: domínios, as 19 tarefas, resumos e ordem. Não importa módulos. |
| `frontend/data/aws-challenges/registry.js` | Único ponto que importa catálogo e módulos. A página usa só o registro. Elimina o ciclo catálogo ↔ módulo. |
| `frontend/data/aws-challenges/modules/<slug>.js` | Um módulo por desafio. Importa só `challengeSummary` de `catalog.js`. |
| `frontend/data/aws-challenges/contract.js` | Validador, validador do registro e helper de matriz. Ferramenta de teste, fora do build. |
| `tests/fixtures/aws-challenges/modelo.mjs` | Módulo-modelo e fixture válidos. Copie, não importe, ao criar um módulo. |
| `tests/aws-challenges-contract.mjs` | Testes do contrato, do registro, da ordem e das consultas 1:N. |

## Resumo do catálogo

Cada desafio tem uma entrada em `catalog.js`:

- `id`: `clf-<slug>` (minúsculas, números e hífens), estável para sempre. A rota é `clf-c02/desafios/<id>`.
- `version`: inteiro a partir de 1. O histórico local usa conta, certificação, ID e versão; mudar o sentido de um requisito exige nova versão.
- `task`: tarefa principal (uma das 19: 1.1–1.4, 2.1–2.4, 3.1–3.8, 4.1–4.3). `secondaryTasks`: demais tarefas tocadas, sem repetir a principal.
- `domainId`: `conceitos-da-nuvem`, `seguranca-conformidade`, `tecnologia-servicos` ou `cobranca-suporte`. Deve ser o domínio da tarefa principal. O texto `domain` acompanha.
- `title`, `description`, `icon` (`[família, slug]` de um ícone que já exista) e `related` (`s:`, `f:` ou `c:` que resolvam na Biblioteca).
- `legacy: true` só nos dois V1. Define a ordem.

## Definição (módulo)

O módulo estende o resumo (`...challengeSummary("clf-<slug>")`) com: `factsCheckedAt` (AAAA-MM-DD, não futura; é a data da fonte por módulo), `taskDescription`, `scenario`, `assumptions`, `layout`, `options`, `slots`, `requirements`, `hints`, `explanations`, `references` (somente `https://*.aws.amazon.com/`) e, quando houver, `advanced`.

Regras verificadas por `validateChallengeDefinition`:

- Cada requisito usado tem critério determinístico: `checks` sobre `facts` da opção ou `assessments` por posição, nunca texto livre.
- Toda posição tem pelo menos uma opção que atende. Requisitos sem uso e referências a requisitos ou opções inexistentes falham.
- O cenário é original, com premissas explícitas, alternativas plausíveis e todas as soluções válidas aceitas pelo motor (o resultado lista as opções que atendem).
- A matriz requisito × escolha de cada módulo é testada com `challengeMatrix(definition)` (mesmo formato das matrizes dos V1 em `tests/aws-challenges.mjs`). `challengeSolutions` lista as opções válidas por posição.

## Mecânicas

- `layout.kind: "cards"`: conjuntos de itens, cada um com uma posição.
- `layout.kind: "diagram"`: fluxo ou diagrama com posições nos passos (`layout.steps`, `diagramLabel`); cobre fluxo linear e ramificado.
- Lista: todo desafio tem "Responder por lista" (um `select` por posição). É a alternativa a arrastar e ao toque.
- Um `layout.kind` novo exige reserva na #138 e mudança em `pages/aws-challenges.js` e no CSS.
- Ícones: use os existentes em `assets/aws-icons/catalog.js` ou só texto. Ícone novo exige reserva compartilhada (catálogo de ícones, build e pacote).

## Disponibilidade das peças

Todo módulo declara `layout.pieceUse`. A regra se aplica à montagem inteira e aparece na paleta e em **Responder por lista**. `availableChallengeOptions`, em `frontend/aws-challenges.js`, usa esse campo e as colocações atuais. O texto do cenário, `scenarioRequirements` e as escolhas aceitas por posição são independentes da disponibilidade em tempo de execução. [Auditoria dos 30 desafios](evidence/aws-challenges-348/README.md)

- **`"single"`** representa uma montagem de peças com uso exclusivo. Só a colocação efetiva consome a peça, mesmo quando a escolha está errada. A peça colocada sai da paleta e fica desabilitada nas outras listas. A lista da própria posição mantém a escolha. Remoção e substituição devolvem a peça que saiu à ordem original. Mover, trocar ou cancelar conserva as peças efetivamente alocadas, e reiniciar devolve todas. O estado vazio da paleta apenas informa que todas as peças foram posicionadas.
- **`"reusable"`** permite usar a mesma peça em várias posições. Escolha essa política quando uma solução válida exige repetição ou quando comparar casos de forma independente faz parte do cenário. A peça continua disponível depois da colocação. `layout.reuseNote` pode acrescentar contexto pedagógico ao cenário e só se aplica a módulos reutilizáveis.
- O autor compara todas as alternativas aceitas de cada posição. Se a mesma peça puder compor uma solução válida em mais de uma posição, `"single"` impediria essa montagem mesmo que outra solução ainda funcionasse. O teste `tests/aws-challenges-palette.mjs` verifica as opções válidas separadamente da regra de disponibilidade. O teste `tests/aws-challenges-palette-browser.mjs` verifica paleta, lista, mouse, toque, teclado, foco e anúncios nos dois layouts.
- Os cenários publicados usam uma política para a montagem inteira. Um futuro cenário com quantidades diferentes por peça exige uma premissa explícita e uma revisão do contrato.

## Nomes das peças

O nome por extenso das peças vem da Biblioteca AWS (#103), e o módulo não guarda expansão própria. `challengeOptionService` e `challengeOptionName`, em `frontend/aws-challenges.js`, ligam a peça ao serviço da ficha e devolvem o título dela, como "Amazon SQS (Simple Queue Service)". A página usa `serviceTitle`, de `pages/aws-library.js`, com a expansão em `lang="en"`. Esse nome aparece na paleta, na peça posicionada, na prévia do arrasto, em "Responder por lista", no nome acessível da posição, nos anúncios e no retorno da validação.

- Só a peça que é o próprio serviço recebe o título. Há três casos:
  - o `name` é igual ao nome curto da Biblioteca (`Amazon SQS`);
  - o `name` é esse nome sem a marca, com `icon` do mesmo serviço (`S3` com `["services", "s3"]`);
  - o `name` já é o nome oficial por extenso com a sigla entre parênteses (`AWS Certificate Manager (ACM)`).
- Uma peça que só cita um serviço, um conceito ou um recurso fica como o módulo escreveu ("Role IAM da instância", "S3 Standard-IA", "SSE-KMS"). Um serviço sem `fullName` na Biblioteca também fica como está ("AWS Lambda", "AWS WAF").
- `name`, `id`, critérios e respostas aceitas não mudam. Para uma peça nova receber o título, escreva o `name` com o nome curto da ficha.
- `tests/aws-challenges-names.mjs` fixa as peças com nome por extenso, e `tests/aws-challenges-names-browser.mjs` cobre os pontos em que o nome aparece e a legibilidade em 320, 390, 1024 e 1440 px.

## Filtros do catálogo

- Domínio e tarefa são links da própria rota: `clf-c02/desafios/dominio/<domainId>[/<tarefa>]`. Domínio ou tarefa inexistente, ou tarefa de outro domínio, mostra a página "indisponível".
- Estado de URL: o filtro está no endereço; recarregar e voltar o preservam.
- Foco: como toda navegação da Biblioteca, o foco vai ao título da página. A opção atual leva `aria-current`.
- Contagem: o parágrafo com `role="status"` informa quantos desafios o filtro mostra; "Todos" mostra o catálogo completo.
- Estado vazio: domínio ou tarefa sem desafio mostra o aviso e o link "Ver todos os desafios".
- O catálogo mostra participação e última validação por desafio. Não mostra porcentagem de domínio nem nota do exame.

## Consultas 1:N

`challengeForReference` e `challengeForTask` continuam no singular e devolvem o primeiro resultado na ordem determinística (V1 primeiro, depois ID), com uma regra de preservação: um desafio já publicado (`challengePublishedIds`, em `catalog.js`) vem antes de um mais novo, então o primeiro destino que o aluno já tinha não muda e um desafio novo só é o primeiro onde a referência ou a tarefa não tinha nenhum. Entre os mais novos, o desempate segue a ordem de publicação de `challengeNewerIds` (segunda onda, terceira onda, O6), não o ID. `challengesForReference`, `challengesForTask` e `filterChallenges` devolvem todos. A consulta por tarefa inclui desafios com a tarefa como secundária. As funções não aceitam parâmetro extra, porque `study-journey.js` as usa em `.map(...)`.

## Dicas e recomendações durante o exame

- V1: nada muda. A página mostra "Ver dicas" e os links de sugestão seguem `hasActiveChallengeExam`.
- Módulos novos (sem `legacy`): o "Ver dicas" fica oculto (`hidden`, `data-challenge-hints`) durante exame ativo ou enquanto o histórico de tentativas não carregou, e volta quando o exame termina; o conteúdo das dicas não muda. A atualização vale também se o exame começa em outra aba. Os links de sugestão seguem a regra vigente.

## Acessibilidade e limites

`tests/aws-challenges-browser.mjs` cobre, para todo desafio registrado: abertura e resolução pela lista a 320 px com texto a 200% em Claro e Escuro, e (para os novos) teclado com Tab e Enter, foco no título, `aria-live` e dicas durante exame ativo. O teste de axe é opt-in (`AWS_CHALLENGES_AXE` com o caminho do `axe.min.js`) e também percorre todo o registro. Arrastar e toque seguem cobertos só nos V1, porque os componentes são os mesmos. Teclado, toque, 1440/390 px, troca de conta e armazenamento indisponível dos V1 continuam nos testes existentes. Os desafios são simulações educacionais, sem equivalência com arquitetura real nem promessa de aprovação.
