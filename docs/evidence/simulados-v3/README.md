# Simulados CLF-C02 · resultados e recuperação

Evidência de implementação da [#358](https://github.com/alric-corp/escola-da-nuvem-portal/issues/358) na base `2c4e1b61fcf7a30f45a29d4477ac6dedddeda870`. As imagens mostram uma tentativa sintética local, sem identificação de conta. O antes usa o build da base e o depois usa a mesma sequência de questões e respostas no candidato. A barra fixa de navegação foi ocultada apenas na captura para não cobrir os recortes longos.

## O que mudou para quem estuda

| Antes, 390 px | Depois, 390 px |
| --- | --- |
| ![As duas taxas têm o mesmo tamanho e o plano começa com três temas](antes-resultado-390-1.png) | ![68% em destaque, 44 de 55 entre respondidas e primeiro tema com dois erros relacionados](depois-resultado-390-1.png) |
| ![Peso oficial e desempenho aparecem na mesma grade](antes-dominio-390-1.png) | ![Atalhos para pontos fortes e reforço, aproveitamento de 46% separado do peso de 24%](depois-dominio-390-1.png) |
| ![Letras da escolha e do gabarito na mesma linha](antes-revisao-390-1.png) | ![Escolha e resposta correta identificadas, com atalho à próxima incorreta e explicações](depois-revisao-390-1.png) |

| Recorte adicional | Antes | Depois |
| --- | --- | --- |
| 320 px, Escuro, texto a 200%, resumo | [Abrir](antes-resultado-320-2.png) | [Abrir](depois-resultado-320-2.png) |
| 768 px, Escuro, resumo e plano | [Abrir](antes-resultado-768-1.png) | [Abrir](depois-resultado-768-1.png) |
| 1440 px, Claro, resumo e plano | [Abrir](antes-resultado-1440-1.png) | [Abrir](depois-resultado-1440-1.png) |

Em 390 px, mostrar as contagens aumentou o resumo de 174 para 238 px. A seção de próximas ações passou de 864 para 511 px, e a seção por domínio de 2.577 para 2.177 px. São alturas dos elementos com os complementos fechados, medidas em Chromium. A 320 px com texto a 200%, o resumo ocupa 978 px. A página continua vertical e os controles permanecem disponíveis.

## Percurso e diagnóstico

- Na base, a entrada leva à certificação, ao nível, ao banco e à configuração. A 390 px o atalho de nível intermediário começa a 1.550 px do topo da página de Simulados. O treino filtrado pode entregar menos itens que o limite escolhido. O resumo usa a quantidade efetiva da tentativa. Seleção e configuração ficaram fora da alteração.
- Em prática, a confirmação da resposta libera a explicação. No [exame em andamento](exame.png), a seleção e a marcação não liberam gabarito. O [encerramento](encerramento.png) avisa que incompletas não pontuam. O filtro reúne erros e incompletas, enquanto o resumo discrimina os dois grupos.
- Na base, ao abrir outro exame, a revisão histórica podia manter as alternativas comentadas. O candidato retira a revisão e os apoios quando a guarda existente sinaliza exame ativo. Essa guarda também tem prioridade quando o histórico está incompleto. A atualização entre abas depende dos sinais de sessão e sincronização do portal.
- A revisão permite ir à próxima incorreta sem passar pelas incompletas. Os botões anterior e próxima seguem o filtro. Os atalhos de retorno reposicionam o foco nos filtros e no resultado. O botão de retorno à Jornada continua condicionado à origem válida, com período, lista e foco na tentativa escolhida.

## Como interpretar a tentativa sintética

O primeiro banco tem 65 questões. A fixture `completedModel(idsOf(null))` de `tests/practice-domain-report-browser.mjs` repete quatro acertos, um erro completo e uma questão em branco, na ordem do banco. A variante de regressão também preenche parcialmente uma questão de múltipla escolha.

| Medida | Cálculo ou origem | Exibição |
| --- | --- | --- |
| Resultado principal | 44 acertos em 65 questões | 68% |
| Respondidas | 44 acertos e 11 erros completos | 55 |
| Aproveitamento entre respondidas | 44 acertos em 55 respostas completas | 80% |
| Erros e incompletas | 11 respostas completas incorretas e 10 incompletas | 21 para revisão |
| Conceitos de nuvem | 6 acertos em 13 questões, 3 erros e 4 incompletas | 46% de aproveitamento, peso oficial de 24% |

O resultado vem de `practiceResult`, inclusive quando existe resultado confirmado do servidor. O relatório usa `domainReport`. Os pesos de 24%, 30%, 34% e 12% servem como referência. Não há nova ponderação nem previsão de aprovação. Os títulos, atalhos e nomes acessíveis dos indicadores seguem o catálogo, inclusive “Conceitos de nuvem”.

O critério vigente usa a fração exata e exige pelo menos oito questões avaliadas no domínio. Com 6 de 8 o domínio atende ao critério. Com 5 de 8 precisa de reforço. Com 5 de 7 a evidência é insuficiente. Um domínio sem itens não recebe percentual. Resultados pendentes ou sem associação confiável não recebem classificação pedagógica.

## Critérios de recuperação

O primeiro item de `reviewPlan` define o tema inicial. Cada questão com erro completo conta uma vez por tema. Os demais temas, os apoios individuais e os links por domínio usam os vínculos editoriais existentes. Os temas podem se sobrepor. Somar suas contagens duplicaria erros.

- Sem erros completos, uma tentativa com lacunas leva à primeira questão incompleta. Sem resposta completa, a taxa secundária fica sem cálculo.
- Com todos os acertos, a orientação é consultar as explicações em “Todas”. Sem vínculo editorial, a revisão continua disponível sem inventar destino.
- Quando as contagens ou as identidades das questões incorretas divergem entre resultado e cópia local, o resultado informa a diferença e omite as recomendações por tentativa, domínio e questão, inclusive em “Todas”. A questão divergente identifica que a explicação se refere à seleção local.

## Histórico pendente e exame em outra aba

A [revisão técnica](https://github.com/alric-corp/escola-da-nuvem-portal/issues/358#issuecomment-8175321054) apontou a perda de apoios no primeiro candidato (`0512ed7`). Reproduzi com 24 questões dos três primeiros domínios, 16 acertos, 4 erros completos e 4 em branco. O filtro “Todas” inclui os itens recolhidos nas contagens. As capturas de 390 px mostram apenas as próximas ações.

| Estado | Plano | Apoios por questão | Desses, erros completos | Domínios com apoio | Links de Flashcards |
| --- | --- | --- | --- | --- | --- |
| Base, gravação pausada | Sim | 24 | 4 | 3 | 28 |
| Base, API 503 | Sim | 20 | 0 | 3 | 24 |
| [Primeiro candidato nos dois estados](p2-antes.png) | Não | 0 | 0 | 0 | 0 |
| [Correção, gravação pausada](p2-depois-pausadas.png) | Sim | 24 | 4 | 3 | 28 |
| [Correção, API 503](p2-depois-503.png) | Sim | 20 | 0 | 3 | 24 |

- A classificação por domínio aguarda confirmação nos dois casos. A orientação geral vem das respostas da tentativa concluída. O nome acessível da ação inclui o tema e o aviso de nova aba.
- Com histórico incompleto, a recuperação individual dos erros completos aguarda a leitura do histórico. Os apoios das corretas e incompletas continuam disponíveis. A troca de filtro também foi exercitada com o navegador offline após carregar os recursos. Na reconexão, o mesmo resultado recebe a classificação e os quatro apoios restantes sem recarregar a página.
- Com a lista de tentativas em 503 na aba de revisão, iniciar um exame em outro banco na mesma sessão remove a revisão, o gabarito e os pontos de montagem do conteúdo. Encerrar o exame restaura os apoios permitidos. O teste cobre os sinais conhecidos na sessão. Não simula a descoberta de uma prova iniciada em outro dispositivo desconectado.

## Reprodução

Use as dependências de `package-lock.json` e `requirements-dev.txt`, Chromium do Playwright e o Python com Moto em `LEARNING_TEST_PYTHON`. Os testes de navegador usam sessão fictícia ou servidor local.

```sh
npm run build
npm test
npm run test:browser:check
node --test tests/practice.mjs tests/practice-domain-report.mjs
node --test --test-concurrency=4 tests/practice-browser.mjs tests/practice-domain-report-browser.mjs tests/learning-practice-browser.mjs tests/aws-learning-browser.mjs tests/mobile-legibility-browser.mjs tests/study-journey-browser.mjs tests/aws-flashcards-browser.mjs tests/integrated-learning-flow-browser.mjs
```

A matriz inclui 320, 390, 768 e 1440 px com texto normal e a 200%, aparência Clara, Escura e Sistema, teclado e toque emulado. Inclui 65 questões com desempenho alto, baixo, perfeito e nenhum acerto, treinos de 10 e 20 questões, divergências, troca de conta e exame em outra aba. A verificação cobre a revisão expandida em 320 px a 200%. Não houve validação com alunos ou dispositivos físicos. A revisão independente do SHA final permanece pendente.
