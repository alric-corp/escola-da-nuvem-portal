# Laboratório Well-Architected · #327

**[Ondas B e C · capturas, fontes AWS e roteiro de revisão dos 24 casos](ondas-b-c.md)**

## Onda A

Na Biblioteca AWS, abra CLF-C02 → Fundamentos → Well-Architected → Laboratório de arquitetura. O primeiro caso fica aberto. Cada caso permite escolher uma mudança, verificar e comparar o resultado com as outras duas decisões. Mudar a seleção recolhe o retorno anterior.

[Decisão no desktop](desktop.jpg) · [Comparação após um erro](revisao.jpg) · [Celular em tema escuro](mobile.jpg) · [Primeira tela de um fluxo a 320 × 256](reflow.jpg)

## Cobertura

A [matriz editorial do #329](https://github.com/alric-corp/escola-da-nuvem-portal/blob/e41be0159291b36742960d91ad658edbd0347a00/docs/well-architected-v2-matriz-editorial.md) fundamenta seis decisões com 18 consequências e 19 percursos. A [liberação dos seis casos](https://github.com/alric-corp/escola-da-nuvem-portal/issues/327#issuecomment-8096077697) inclui o dimensionamento por zona de A05.

| Caso | Decisão e princípios | Objetivo a distinguir | Ensaio |
| --- | --- | --- | --- |
| A01 | Automação por lote · OP2, REL5 | Excelência operacional e Confiabilidade | 60 importadores em 30 min. Interromper novas execuções na segunda falha acumulada. |
| A02 | Mudança reversível · OP1, OP3, REL5 | Excelência operacional e Confiabilidade | Cronometrar rejeições e reversão, com clientes antigos. |
| A03 | Contas distintas e função de importação · SEG1, SEG4, SEG6 | Segurança e Confiabilidade | Enviar, tentar ler e tentar acessar a prática. |
| A04 | Proteção por camada · SEG3, SEG5 | Segurança e Confiabilidade | Comparar inscrição legítima, requisição bloqueada e acesso direto ao ALB. |
| A05 | Perda de uma zona · REL1, REL2, REL3 | Confiabilidade, operação e desempenho | Repetir o pico com uma zona por vez fora de serviço. Medir tempo e reconciliar comprovantes. |
| A06 | Fila e gravação idempotente · REL3 | Confiabilidade e desempenho | Interromper após gravar, antes de excluir a mensagem. Conferir resultados únicos. |

Os diagramas representam arquiteturas de estudo. Os prazos são metas dos casos. Os testes operam no portal local, sem provisionar recursos AWS.

## Contrato das três ondas

A especificação de dados segue a [proposta de Carbon OP 1](https://github.com/alric-corp/escola-da-nuvem-portal/issues/327#issuecomment-8096024600). O registro de exploração usa a ficha e o componente `architectureFlow` existentes. Rádios nativos mantêm a seleção única e as setas de navegação. A ação usa o controlador da ficha e a guarda de exame, inclusive durante a carga inicial do histórico e em mudanças de outra aba.

- `frontend/data/aws-library/visual/well-architected-v2.js` reúne os IDs da V1, 36 nomes PT/EN e seus links. `editorial` distingue traduções da redação da AWS. `validateWellArchitectedScenarios` confere os módulos em Node.
- `well-architected.js` fornece `wellArchitectedWaveAScenarios`. Cada `ScenarioSpec` traz `id`, `wave`, `reviewedAt`, `title`, `requirement`, `premises` e `options`. O aluno escolhe uma opção. `accepted` enumera todos os IDs que atendem ao requisito. As justificativas pertencem às próprias opções.
- `primaryPillars` e `principles` usam IDs. `applications` relaciona cada princípio ao caso. `secondaryEffects` explica a diferença entre objetivos. `tradeoff`, `sources` e `relatedRefs` completam o retorno. O DOM inicial omite esses dados, o resultado e a revisão.
- `well-architected-flows.js` fornece `beforeArchitecture` e `afterArchitecture`. Cada percurso traz `caption`, `summary`, `nodes` com rótulo e referência visual, e `steps` textuais. `continuations` separa caminhos como consulta DNS e tráfego HTTPS. `verification` explica o ensaio da revisão.
- `wellArchitectedScenarios` reúne A, B e C por ID. Os módulos `well-architected-wave-b.js` e `well-architected-wave-c.js` têm percursos próprios em arquivos com o sufixo `-flows.js`. C05, C07, C09 e C11 compartilham o mesmo objeto de partida, que também identifica as decisões relacionadas na revisão.
- Em C08 e C12, `pilot.columns` e `pilot.rows` alimentam a tabela responsiva da Biblioteca. Em C12, `accepted` reconhece duas escolhas e `primaryPillars` preserva os dois objetivos de mesmo peso. O aluno seleciona uma alternativa por tentativa.

## Reprodução da Onda A

Com as dependências do projeto instaladas, rode os comandos a partir da raiz. Reserve a trava compartilhada `browser-heavy` durante o teste com Chromium.

```sh
npm run build --silent
node --test tests/aws-well-architected.mjs tests/aws-fundamentals.mjs tests/aws-visual.mjs tests/aws-challenges-well-architected.mjs
npm run test:browser:check
WA_EVIDENCE_DIR=test-results/well-architected-327 node --test tests/aws-well-architected-browser.mjs
```

O coletor usa a distribuição construída, perfil sintético e servidor em loopback. Requisições externas falham no teste. Os recortes de desktop usam 1366 px de largura. A captura móvel usa 390 px com altura ampliada para incluir o cartão inteiro. A navegação por toque é testada em 390 × 844. A captura de reflow registra uma tela de 320 × 256 com DPR 4. O menu inferior permanece visível enquanto o conteúdo rola verticalmente.

O teste de texto ampliado verifica a raiz de 32 px em largura de 320 px. A suíte cobre os seis casos antes e depois da decisão, incluindo tema escuro, movimento reduzido e fonte alternativa. Em uma passagem local adicional, o zoom de aba do Chromium foi ajustado a 400% com `chrome.tabs.setZoom` em perfil descartável. A área útil passou de 1280 × 937 para 320 × 234 pixels CSS, com DPR de 1 para 4. Os seis casos passaram pela verificação de largura. A inspeção da árvore de acessibilidade comprova a presença e a configuração do anúncio antes da primeira ação. A leitura por tecnologia assistiva requer avaliação própria.
