# ADR: Integração Incremental do Ciclo de Aprendizagem CLF-C02 sobre o Grafo Canônico `s:`/`f:`/`c:`

- **Status:** Aceito — Implementado na fatia inicial `#328` (Refs `#190`)
- **Data:** 2026-12-26
- **Contexto operacional:** Rodada 12 / Rodada 13 (`#65` · Carbon OP 1, ratificado na `OWNER_DECISION — RODADA 13` D4)
- **Documento arquitetural completo:** [arquitetura-aprendizagem-integrada-clf-c02.md](arquitetura-aprendizagem-integrada-clf-c02.md)

---

## 1. Contexto e Problema

O Portal Escola da Nuvem já conta com recursos maduros para a certificação **AWS Certified Cloud Practitioner (CLF-C02)**: Biblioteca de serviços (`s:`), Fundamentos (`f:`), Comparador com prática de decisão O1 (`c:`), Animações interativas com modo de previsão O2, Flashcards (`274` cartões), Desafios conceituais (`22` cenários), Simulados (`24` bancos / `1.560` questões), Revisão com contraste de confusões O3, Confirmação espaçada O4, Relatório por domínio, Learning Analytics, Trilhas de recuperação e Minha Jornada de Estudos.

Apesar da riqueza individual de cada módulo, a auditoria empírica do fluxo do estudante revelou rupturas concretas de continuidade — sobretudo em **Redes e Segurança**:

1. Fundamentos e comparações de alta incidência em prova (`f:vpc-e-rotas`, `f:seguranca-de-redes`, `f:conectividade-e-dns`, `c:direct-connect-vpn`, `c:guardduty-inspector-macie-security-hub`, `c:shield-waf`, `f:auditoria-e-observabilidade`) não possuíam vínculo com os Desafios conceituais já publicados;
2. O grafo entre `s:ec2`, `s:vpc`, `f:vpc-e-rotas` e as comparações de segurança/conectividade de rede apresentava assimetrias que escondiam comparações críticas (`Security Groups × Network ACLs`, `NAT Gateway × Internet Gateway`, `Gateway Endpoint × Interface Endpoint`) nos pontos de dúvida mais comuns;
3. Ao terminar uma leitura na Biblioteca ou validar um Desafio conceitual, o estudante não dispunha de rota canônica para praticar questões no **domínio CLF-C02 correspondente** via `Treino rápido` (apenas links para simulados completos de 65 questões ou `Treino rápido` genérico sem filtro) nem de ação contextualizada para retornar diretamente à `Minha jornada de estudos`.

Precisávamos decidir **como** conectar essas etapas respeitando as restrições do produto: zero novos frameworks, sem gamificação competitiva, sem níveis artificiais de domínio, sem FSRS, sem telemetria adicional, sem alterar backend/flags de produção e sem colidir com frentes paralelas (`#106`, `#120`/`#320`, `#186`, `#241`, `#277`, `#315`/`#317`).

---

## 2. Decisão

Adotamos uma **arquitetura incremental de integração por contratos e rotas canônicas**, reutilizando integralmente os catálogos e índices existentes, composta por quatro decisões técnicas:

1. **Vocabulário único de referências canônicas (`s:<slug>`, `f:<id>`, `c:<id>`) e domínios oficiais CLF-C02 (`"1"` a `"4"`):**
   - Nenhuma tabela paralela de equivalência entre módulos é criada.
   - As conexões faltantes em Redes, Segurança e Auditoria são resolvidas enriquecendo `related` em [../frontend/data/aws-challenges/catalog.js](../frontend/data/aws-challenges/catalog.js) (e [../frontend/data/aws-challenges/modules/security-center.js](../frontend/data/aws-challenges/modules/security-center.js)), `relatedServices` em `platform.js` e `relatedRefs` em [../frontend/aws-comparisons/network-security.js](../frontend/aws-comparisons/network-security.js), preservando `firstDestinationsOnMain` e a coerência com `recovery-content.js` (`#165`).
2. **Derivação determinística de domínio CLF-C02 no índice de aprendizagem (`relatedDomains(ref)`):**
   - [../frontend/aws-learning.js](../frontend/aws-learning.js) passa a expor `relatedDomains(key)`, calculado diretamente a partir das questões ativas já vinculadas a `key` em `learning-index.json` e dos domínios oficiais de `practice-content.js`, ordenado por contagem de questões decrescente e ID de domínio crescente.
3. **Rota canônica compartilhável para `Treino rápido` por domínio (`clf-c02/treino-rapido/dominio/<domainId>`):**
   - [../frontend/practice-navigation.js](../frontend/practice-navigation.js) estende `practiceModePath(certificationId, mode, domainId)` e `resolvePracticeRoute(path)` com validação *fail-closed* sobre `certification.domains`.
   - [../frontend/handlers/practice.js](../frontend/handlers/practice.js) inicializa `modeSettings.domain` com `route.quickDomainId ?? "all"`, reutilizando o motor existente `trainingBanks` de [../frontend/practice-shortcuts.js](../frontend/practice-shortcuts.js) sem duplicar regras de seleção ou exclusão de bancos ocupados.
4. **Ações contextualizadas de continuidade e retorno nas superfícies existentes (sem novo dashboard ou menu global):**
   - Em [../frontend/pages/aws-learning.js](../frontend/pages/aws-learning.js), fichas de Serviço, Fundamentos e Comparador ganham acesso direto ao `Treino rápido` pré-filtrado no domínio predominante do tema e atalho canônico `Abrir minha Jornada de estudos` (`data-view="study-journey"`), mantendo intacta a seção existente *Simulados que incluem este tema*.
   - Em [../frontend/pages/aws-challenges.js](../frontend/pages/aws-challenges.js), a validação do Desafio passa a exibir próximos passos para **Flashcards relacionados** e **Treino rápido no domínio do desafio** (protegidos por `data-challenge-hints` durante simulado em modo exame ativo) e botão `Abrir minha Jornada de estudos` (`data-view="study-journey"`).
   - **Precedência estrita da `#241 R08-2`:** nenhum segundo mecanismo de retorno contextual (histórico paralelo, `sessionStorage` ou manipulador próprio em `app.js`) é criado. Quem chega diretamente ou encerra uma prática aciona a rota canônica da Jornada via `data-view="study-journey"`, enquanto a restauração contextual de período, seções, posição e foco permanece sob responsabilidade única do contrato central da `#241 R08-2`.

---

## 3. Alternativas Consideradas e Rejeitadas

### Alternativa A — Criar um novo motor/orquestrador central de trilhas (`learning-flow-engine.js`) com estado próprio no `localStorage`
- **Por que foi rejeitada:**
  - Duplicaria responsabilidades já cumpridas por `study-journey.js` (próxima ação recomendada), `recovery-track.js` (`#165`) e `study-confirmation.js` (O4).
  - Exigiria nova chave de armazenamento local/sincronização por estudante, aumentando a superfície de falha em troca de conta e conflitos multi-aba sem ganho pedagógico real.

### Alternativa B — Criar uma nova página, menu global ou dashboard "Trilha Integrada CLF-C02"
- **Por que foi rejeitada:**
  - Contraria a diretriz *Product First* e o Design System atual: o estudante já tem a `Minha jornada de estudos` como ponto focal de acompanhamento e a `Biblioteca AWS` / `Simulados` como áreas de estudo e prática.
  - A fricção real estava na **transição contextual no final de cada atividade**, não na falta de mais uma tela inicial.

### Alternativa C — Criar um filtro de `Treino rápido` por micro-tópico `s:`/`f:`/`c:` arbitrário na URL nesta primeira fatia
- **Por que foi rejeitada:**
  - Várias referências canônicas possuem apenas `1` a `4` questões distribuídas em bancos distintos (e `4` fichas possuem `0` questões diretas), enquanto o `Treino rápido` opera sobre um banco livre por vez (`10` ou `20` questões) para não bloquear nem contaminar vários simulados simultaneamente.
  - Filtrar pelo **domínio oficial CLF-C02** predominante do tema garante estoque amplo em qualquer nível de dificuldade, alinha-se ao guia oficial do exame e mantém fronteira limpa com a Confirmação Espaçada O4 (`study-confirmation.js`) e com o Simulado Personalizado (`#106`).

### Alternativa D — Alterar `frontend/app.js` ou `frontend/pages/study-journey.js` para passar estado imperativo de navegação
- **Por que foi rejeitada:**
  - `app.js` já delega globalmente `a[data-practice-route]`, `a[data-aws-library-route]` e `button[data-view="study-journey"]` com suporte completo a `history.pushState` e `popstate`.
  - Evitar edições em `app.js` e `study-journey.js` elimina acoplamento desnecessário e preserva isolamento total em relação às reservas ativas da Rodada 12 (`#230`, `#241`, `#317`, `#319`, `#320`).

---

## 4. Consequências e Trade-offs

### Benefícios
- **Zero duplicação de catálogo ou estado:** um único vínculo adicionado em `catalog.js` ou `network-security.js` ilumina simultaneamente a ficha da Biblioteca, o Comparador, os *Outros apoios* da revisão de erros O3, os *Conceitos relacionados* do Desafio e o conjunto de Flashcards pós-desafio.
- **Percurso flexível e resiliente:** todas as transições são links/rotas canônicas (`?biblioteca=...`, `?simulados=clf-c02/treino-rapido/dominio/<id>`, `?jornada=clf-c02`), funcionando com clique, teclado (`Tab`/`Enter`), abertura em nova aba e botões Voltar/Avançar do navegador.
- **Segurança em modo exame e isolamento entre contas:** reutiliza integralmente `hasActiveChallengeExam` (`data-challenge-hints`), a guarda de avaliação ativa em Simulados/Jornada e o particionamento por `userId`/`sub`.
- **Baixo acoplamento e fácil integração na `main`:** nenhuma dependência de backend, infraestrutura ou flags de produção.

### Trade-offs Conscientes
- **Granularidade do `Treino rápido` por domínio (e não por ficha individual):** quando o estudante clica em *Treino rápido* a partir de `f:vpc-e-rotas`, o treino é pré-filtrado no **Domínio 3 — Tecnologia e serviços da nuvem** (que inclui VPC/redes junto aos demais serviços do domínio no banco escolhido). A prática estritamente restrita ao conceito recém-estudado já é atendida pelas etapas imediatamente anteriores (Prática de decisão O1 no Comparador, Flashcards filtrados pela referência exata e Desafio conceitual da tarefa `3.5`), tornando o `Treino rápido` por domínio uma ponte realista para o formato da prova CLF-C02.
- **Ordem determinística de `challengeForReference`:** como `challengeForReference(ref)` retorna um único desafio prioritário para superfícies compactas, referências transversais como `f:conectividade-e-dns` precisam respeitar a precedência dos desafios da primeira onda (`clf-infraestrutura-global` antes de `clf-redes-conectividade`) para preservar contratos existentes de recuperação (`#165`), enquanto `challengesForReference(ref)` e os *Conceitos relacionados* de ambos os desafios expõem a relação completa.

---

## 5. Verificação e Critérios Arquiteturais

A decisão é validada continuamente por:
1. **Invariantes contratuais unitários** (`tests/aws-challenges-contract.mjs`, `tests/recovery-content.mjs`, `tests/aws-learning.mjs` e `tests/integrated-learning-flow.mjs`): validam 100% das referências `s:`/`f:`/`c:`, preservação de `firstDestinationsOnMain`, resolução *fail-closed* de `clf-c02/treino-rapido/dominio/<id>`, cálculo de `relatedDomains` e fallbacks para conteúdos sem vínculo.
2. **Testes ponta a ponta em navegador real** (`tests/integrated-learning-flow-browser.mjs`): verificam o percurso de Redes e Segurança, temas Claro e Escuro, larguras `1440 px`, `390 px` e `320 px` com texto a `200%`, navegação por teclado e toque, movimento reduzido, isolamento entre duas contas sintéticas e proteção durante simulado em modo exame ativo.
