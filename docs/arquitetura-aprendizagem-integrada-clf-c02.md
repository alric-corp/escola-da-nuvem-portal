# Arquitetura e Evolução da Aprendizagem Integrada CLF-C02

- **Iniciativa:** `#190` (*Active Learning & Interactive Experiences*)
- **Entrega funcional inicial (Onda 1):** `#328` / PR `#335` (Redes e Segurança + continuidade Biblioteca → Desafio → Treino rápido por domínio → Minha Jornada)
- **Continuidade pedagógica (Onda 2):** `#361` (cobertura residual nos quatro domínios CLF-C02, `34/34` fundamentos com desafio, `24/30` comparações com desafio, `111/111` serviços conectados a fundamentos e validação dos percursos A a E — ver [evidence/integrated-learning-v2-361/README.md](evidence/integrated-learning-v2-361/README.md))
- **ADR relacionado:** [adr-aprendizagem-integrada-clf-c02.md](adr-aprendizagem-integrada-clf-c02.md)
- **Base auditada:** `main` (`c9aba186f03b46c603ab4fbc08fd9efac517b3dc`, já com `#328`/`#335`, `#338`/`#347`, `#348`/`#349`, `#350`/`#354`, `#351`/`#355` `#352`/`#353`, `#363` e `#359` integrados)

---

## 1. Visão Geral e Princípio Diretor

O Portal Escola da Nuvem consolidou onze subsistemas educacionais para a preparação **AWS Certified Cloud Practitioner (CLF-C02)**. Cada superfície resolve uma etapa cognitiva distinta — compreensão conceitual, diferenciação entre serviços próximos, visualização de tráfego/arquitetura, recordação ativa, montagem orientada por requisitos e avaliação simulada.

O objetivo desta arquitetura é conectar essas superfícies em um **percurso flexível e não linear**, guiado pelas **referências canônicas `s:`/`f:`/`c:`** e pelos **quatro domínios oficiais da CLF-C02**, sem criar catálogos paralelos, motores duplicados de recomendação, níveis artificiais de domínio ou novos menus globais:

```text
Diagnóstico de dificuldade (Jornada, Revisão de erros O3, Relatório por domínio, Confirmação O4, Trilha #165)
    ↓
Conteúdo direcionado da Biblioteca (Fichas de Serviço s: e Fundamentos f:)
    ↓
Experiência visual ou animação interativa (Animações #186, Exploradores visuais e Topologias NIV1)
    ↓
Comparação entre serviços e mecanismos (Comparador c: + Prática de decisão O1)
    ↓
Flashcards relacionados (Recordação ativa filtrada por referências canônicas #120)
    ↓
Desafio interativo (Montagem conceitual por tarefa/domínio CLF-C02 #190)
    ↓
Treino rápido no domínio ou reavaliação disponível (Simulados / Treino rápido pré-filtrado por domínio)
    ↓
Retorno contextual à Minha Jornada de Estudos
```

O estudante **não precisa cumprir todas as etapas**: temas sem animação ou sem ambiguidade de comparação saltam naturalmente para Flashcards, Desafio ou Treino rápido, e qualquer etapa permite retornar à `Minha jornada de estudos` ou ao ponto anterior do histórico do navegador.

---

## 2. Inventário Arquitetural Atualizado (Fase 1)

### 2.1 Catálogos, Motores e Quantitativos na `main`

| Subsistema | Módulos principais | Volume auditado na #361 | Chave / Contrato de integração |
|---|---|---|---|
| **Referências canônicas** | [../scripts/build-learning-index.mjs](../scripts/build-learning-index.mjs), [../frontend/aws-learning.js](../frontend/aws-learning.js) | **175** referências (`111` `s:`, `34` `f:`, `30` `c:`), sendo `171` mapeadas diretamente nas questões ativas | Identificador `s:<slug>`, `f:<id>`, `c:<id>` validado no build estático |
| **Biblioteca AWS (Serviços)** | [../frontend/aws-library-navigation.js](../frontend/aws-library-navigation.js), `frontend/data/aws-library/clf-c02/*` | **111** fichas de serviço em 19 categorias + diagramas SVG claro/escuro e camadas progressivas | Rota `?biblioteca=clf-c02/<slug>`; `relatedServices` |
| **Fundamentos AWS** | `frontend/data/aws-library/clf-c02/fundamentals/*`, `frontend/pages/aws-fundamentals.js` | **34** fichas nos 4 domínios CLF-C02; **6** com prática de decisão; exploradores visuais (criptografia, IAM, teto de SCP, endereçamento NIV1) | Rota `?biblioteca=clf-c02/fundamentos/<id>`; `domain`, `services` |
| **Comparador de Serviços** | [../frontend/aws-comparisons/index.js](../frontend/aws-comparisons/index.js), [../frontend/aws-comparisons/network-security.js](../frontend/aws-comparisons/network-security.js) | **30** comparações em 10 categorias; **29** com prática de decisão O1 (`#189`) | Rota `?biblioteca=clf-c02/comparador/<id>`. A seleção de participantes pode ser incluída no caminho. `participants[].ref` + `relatedRefs` (resolução bidirecional via `comparisonsForReference`) |
| **Animações Interativas** | [../frontend/aws-animations-catalog.js](../frontend/aws-animations-catalog.js), `frontend/aws-animations-machine.js` | **5** animações (`elastic-load-balancing`, `ec2-auto-scaling`, `route-53-dns-failover`, `vpc-internet-gateway`, `vpc-nat-gateway`) com modo *Prever o caminho* O2 (`#195`) | `animationsForReference(ref)` sobre `relatedRefs` (`s:`, `f:`, `c:`), com equivalente estático acessível e respeito a `prefers-reduced-motion` |
| **Flashcards** | [../scripts/build-flashcards.mjs](../scripts/build-flashcards.mjs), [../frontend/aws-flashcards-navigation.js](../frontend/aws-flashcards-navigation.js) | **339** cartões cobrindo **175/175** referências canônicas (`references.json`, `schedule.json`, `deck.json`) | Rotas `?biblioteca=clf-c02/flashcards` e `?biblioteca=clf-c02/flashcards/relacionados/<refs>` (`cleanFlashcardHref`, `flashcardRoute`) |
| **Desafios Interativos** | [../frontend/data/aws-challenges/catalog.js](../frontend/data/aws-challenges/catalog.js), [../frontend/aws-challenges-navigation.js](../frontend/aws-challenges-navigation.js), [../frontend/pages/aws-challenges.js](../frontend/pages/aws-challenges.js) | **30** desafios conceituais (**63** montagens válidas; `13` uso único e `17` reutilizáveis) cobrindo todas as **19** tarefas e **4** domínios oficiais CLF-C02 (**140/175** referências canônicas associadas: `82/111` serviços, `34/34` fundamentos e `24/30` comparações) | Rota `?biblioteca=clf-c02/desafios/<id>`; `challengeForReference(ref)` preserva primeiros destinos históricos (`challengePublishedIds` vs. `challengeNewerIds`) |
| **Simulados, Treino Rápido e Revisão** | [../frontend/practice-navigation.js](../frontend/practice-navigation.js), [../frontend/practice-shortcuts.js](../frontend/practice-shortcuts.js), [../frontend/practice-domain-report.js](../frontend/practice-domain-report.js) | **24** bancos ativos (**1.560** questões em 4 níveis); `Treino rápido` (10/20 questões, filtro por domínio e nível); `Revisar erros`; contraste editorial O3 (`#191`: `65` questões / `16` pares em `clf-confusion-choices.js`) | Rota `?simulados=clf-c02/...`; `learning-index.json` conecta cada questão versionada (`bankId/questionId`) a referências `primary` e `supplementary` |
| **Learning Analytics e Confirmação O4** | [../frontend/learning-analytics.js](../frontend/learning-analytics.js), [../frontend/study-confirmation.js](../frontend/study-confirmation.js) | Pontos de atenção recorrentes por referência canônica, tendências por domínio e fila de confirmação espaçada (`1–3` questões inéditas ou menos recentes após erro + leitura) | `buildLearningAnalytics`, `buildStudyConfirmation` (opera sobre tentativas concluídas + leituras marcadas) |
| **Minha Jornada de Estudos e Recuperação** | [../frontend/study-journey.js](../frontend/study-journey.js), [../frontend/recovery-content.js](../frontend/recovery-content.js), [../frontend/recovery-track.js](../frontend/recovery-track.js) | Visão unificada por conta, próxima ação recomendada (`D-1` retomar tentativa → erros → confirmação O4 → flashcards → leitura), relatório por domínio (`#241`) e trilhas prescritivas de recuperação (`#165`) | Rota `?jornada=clf-c02`; prescrição por tópico `ler → praticar (desafio ou flashcards) → verificar` |

### 2.2 Identidade, Isolamento por Estudante e Contratos de Persistência

O portal adota isolamento estrito por identidade autenticada (`userId` / `sub` do Cognito, com fallback controlado e vinculado por `bindingKey` para migração explícita de legado local):

1. **Simulados (`handlers/practice.js` + `practice-sync.js`):**
   - Com `learningSync` ativo: registros remotos `kind: "attempt"` na sessão `learningSession(state.me.userId)`, combinados com tentativas locais `avanca.practice.v2.<sub-encoded>.<examId>.<attemptId>` e fila otimista versionada (`expectedVersion`).
   - Sem `learningSync`: chave isolada por `sub` (`avanca.practice-sub.v1.<sub-encoded>.<examId>`); chaves legadas por e-mail só são lidas se `avanca.practice-owner.v1.<email>` não pertencer a outro `userId`.
   - Em `?demo=1`, `state.studentView` (visão do professor) ou `state.classReport`: nenhuma gravação vaza para o armazenamento de outro estudante.
2. **Progresso de Leitura e Favoritos da Jornada (`study-journey-storage.js`):**
   - Chave local escopada por proprietário e certificação + sincronização `kind: "reading"` em `learning-sync.js`.
3. **Flashcards (`aws-flashcards-storage.js`):**
   - Progresso e agendamento (`again`/`hard`/`good`/`easy`, sem FSRS ativo) escopados por `userId` e sincronizados via `learning-sync.js`.
4. **Desafios Conceituais (`aws-challenges-storage.js`):**
   - Histórico local por `ownerId` (`me.userId || me.email`) e certificação (`avanca:challenges:v1:<certification>:<ownerId>`), em memória quando `demo` ou sem `userId`, com coordenação entre abas via `navigator.locks`.
5. **Trilha de Recuperação (`recovery-track.js`):**
   - Estado e origem (`recovery-source.js`) isolados por `userId`, sem expor planos privados no bundle público quando indisponíveis.
6. **Guarda de Simulado em Modo Exame Ativo (`hasActiveChallengeExam` / `D-1` / `N5` / `#309`):**
   - Quando há tentativa ativa em `mode === "exam"` dentro do prazo (`remainingSeconds > 0`) ou criação pendente na fila de sincronização:
     - `hasActiveChallengeExam` oculta dicas, prática pós-validação e atalhos pedagógicos marcados com `[data-challenge-hints]` nos Desafios (inclusive em abas paralelas via evento `storage` e `syncChanged`);
     - `reviewGuidance` bloqueia a exibição de recomendações de revisão de erros (`guidance = "exam"`);
     - Na `Minha jornada de estudos`, a regra `D-1` prioriza retomar a tentativa em andamento antes de sugerir novas frentes.

---

## 3. Mapeamento das Funcionalidades Existentes e Frentes em Andamento (Deliverable D)

### 3.1 Estado por Iniciativa / Issue Investigada

| Issue / Frente | Status na `main` (`b8bbe401`) | Em Draft / Fila da Rodada 12 | Lacuna residual identificada |
|---|---|---|---|
| **#190** — Active Learning & Interactive Experiences | O1 (`#189`, 29 práticas no Comparador), O2 (`#195`, previsão em animações), O3 (`#191`, contraste de confusões), O4 (`#192`, confirmação espaçada), O5 (cobertura flashcards) e O6 (`#203`, desafio *Encontre o risco*) integrados | `#286` (O7 multi-conta/SCPs), `#321`–`#324` (refinamentos de animações `#186`), `#328` (esta entrega) | Fechar pontes diretas entre Biblioteca/Desafios, `Treino rápido` por domínio e retorno à Jornada; completar vínculos de desafios em Redes e Segurança |
| **#165** — Personalized Learning Paths (Recuperação) | Contrato `recovery-contract.js`, `recovery-content.js` e `recovery-track.js` integrados; etapa operacional encerrada | Sem reabertura operacional (limite expresso) | Tópicos de Redes e Segurança fora da trilha privada precisavam da mesma continuidade orgânica na navegação livre da Biblioteca |
| **#105** — Learning Analytics | `learning-analytics.js` e `study-domain-trends.js` integrados na Jornada | — | Reutilizar sinais por domínio sem criar painel analítico paralelo |
| **#120** — Flashcards e recomendações | Links de Flashcards em fichas, revisão de simulados e Jornada integrados | **PR #320** (recomendações de Flashcards por tema na Jornada e no resumo da sessão) | Pós-validação de um Desafio conceitual não oferecia atalho direto para praticar os Flashcards das referências `related` do desafio |
| **#164** — Navegação contextual da Biblioteca | Rotas `?biblioteca=`, breadcrumbs, drawer responsivo e preservação de filtros em memória integrados | **PR #319** (`#304`, preservação do controle focado quando o corpo da ficha carrega) | Faltava ação explícita de retorno à `Minha jornada de estudos` ao concluir estudo/prática dentro de Fundamentos, Comparador e Desafios |
| **#186** — Animações interativas | 5 animações integradas em fichas, fundamentos e comparador (`ELB`, `Auto Scaling`, `Route 53`, `IGW`, `NAT`) | **PRs #321, #323, #322, #324** (diagnóstico de rota NAT, foco no resultado, equivalente estático sem spoiler antes da tentativa) | Animações de `IGW` e `NAT` já aparecem em `s:vpc`, `f:vpc-e-rotas` e `c:nat-internet-gateway`; respeitar integralmente os gates das `#70` e `#72` sem expandir catálogo de animações |
| **#241** — Relatório por domínio | `practice-domain-report.js` integrado nos resultados de simulado e na Jornada | [R08-2](https://github.com/alric-corp/escola-da-nuvem-portal/pull/334): retorno da tentativa ao controle de origem | Estender o mesmo retorno aos percursos iniciados na Jornada e encerrados no resumo de Flashcards ou no resultado do Treino rápido |
| **#315** — Retorno contextual do Comparador | Links de entrada no Comparador com seleção no sufixo da rota, como `/guardduty,inspector` | **PR #317** (usa `flashOrigin` no histórico para preservar a seleção ao voltar dos Flashcards relacionados ao Comparador) | `s:ec2` e `f:vpc-e-rotas` não listavam todas as comparações pertinentes de rede/segurança por falta de `relatedRefs` simétricos |
| **#277 / #276** — IAM Policy × SCP | `#285` recém-publicado na `main` (`aws-iam-explorer.js`) | **PR #286** em janela de integração (`aws-scp-ceiling.js` + árvore de Organizations) e fase 2 com **Codex OP 1** | Escopo reservado à Codex OP 1; não duplicar |
| **#106** — Simulado Personalizado | Módulos base `adaptive-*` presentes com **opt-in fechado** em produção (`config.json` sem `adaptiveLearning`) | Arquitetura com **Astra (Codex OP 4)** e suíte **PR #326** (**Codex OP 3**) | Definir contrato explícito de fronteira para que a aprendizagem integrada use `Treino rápido` tradicional hoje e se conecte sem acoplamento quando o opt-in for autorizado |

---

## 4. Auditoria Empírica do Percurso de Redes e Segurança e Matriz de Lacunas (Deliverable E)

Testamos ponta a ponta o cenário de referência: **estudante com dificuldade em conectividade de instância EC2 em sub-rede privada** (Domínio 3 — *Tecnologia e serviços da nuvem*, conectado ao Domínio 2 — *Segurança e conformidade*).

### 4.1 O que já funcionava na `main`
- Revisão de `s:vpc` e `f:vpc-e-rotas` com topologias visuais NIV1 e leitura em camadas;
- Animações interativas `vpc-internet-gateway` e `vpc-nat-gateway` integradas diretamente em `s:vpc`, `f:vpc-e-rotas` e `c:nat-internet-gateway`;
- Prática de decisão O1 em `c:nat-internet-gateway`, `c:security-groups-network-acls`, `c:gateway-interface-endpoint` e `c:direct-connect-vpn`;
- Flashcards relacionados disponíveis para 100% das referências de Redes e Segurança;
- Desafios `clf-redes-conectividade` (Tarefa 3.5) e `clf-central-seguranca` (Tarefa 2.4).

### 4.2 Matriz de Lacunas Reais e Prioridades de Produto

| ID | Lacuna identificada na `main` | Impacto para o estudante CLF-C02 | Dependência arquitetural | Prioridade | Tratamento |
|---|---|---|---|---|---|
| **L1** | **7 referências centrais de Redes, Segurança e Auditoria sem Desafio vinculado (`challengeForReference === undefined`):** `f:vpc-e-rotas` (19 questões primárias), `f:seguranca-de-redes` (28), `f:conectividade-e-dns` (29), `c:direct-connect-vpn`, `c:guardduty-inspector-macie-security-hub` (alvo de 6/16 pares O3!), `c:shield-waf` e `f:auditoria-e-observabilidade` | Ao estudar VPC/rotas, segurança de redes ou cair no comparador GuardDuty×Inspector×Macie×Security Hub após um erro O3, o estudante **não vê link para o Desafio conceitual existente** nem na ficha nem em *Outros apoios* da revisão de erros | Baixa — apenas metadados canônicos em `catalog.js` e `security-center.js`, respeitando `firstDestinationsOnMain` e `#165` | **P1 — Alta** | **Implementado nesta entrega (`#328`)** |
| **L2** | **Assimetria no grafo EC2 ↔ VPC ↔ Rotas ↔ Endpoints/Filtros:** `s:ec2` não referencia `s:vpc` em `relatedServices` nem exibe comparações de rede/segurança; `f:vpc-e-rotas` não exibe `c:security-groups-network-acls` nem `c:gateway-interface-endpoint` | Estudante que parte de `s:ec2` (onde nasce a dúvida "minha EC2 privada não acessa a internet ou o S3") não encontra a ponte direta para `s:vpc`, `SG × NACL`, `NAT × IGW` ou `Gateway × Interface Endpoint` | Baixa — `relatedServices` em `platform.js` e `relatedRefs` bidirecionais em `network-security.js` | **P1 — Alta** | **Implementado nesta entrega (`#328`)** |
| **L3** | **Falta de rota canônica e ponte direta da Biblioteca e dos Desafios para `Treino rápido` pré-filtrado no domínio CLF-C02** | Na Biblioteca, *Simulados que incluem este tema* só abre bancos completos de 65 questões (misturando todos os 4 domínios); `Treino rápido` sempre abre em `Todos os domínios`, exigindo reconfiguração manual | Baixa — rota `clf-c02/treino-rapido/dominio/<id>` em `practice-navigation.js` + `relatedDomains` em `aws-learning.js` | **P1 — Alta** | **Implementado nesta entrega (`#328`)** |
| **L4** | **Fim de curso sem continuidade pedagógica na tela de resultado dos Desafios conceituais e falta de retorno explícito à `Minha jornada de estudos`** | Após validar um desafio (ex.: `Redes e conectividade`), o estudante só tem *Revisar escolhas*, *Conceitos relacionados* e *Voltar aos desafios*, sem saída direta para **Flashcards relacionados**, **Treino rápido no domínio** ou **Minha jornada de estudos** | Baixa — ações em `pages/aws-challenges.js` e `pages/aws-learning.js` usando atributos SPA globais já existentes e guarda `data-challenge-hints` | **P1 — Alta** | **Implementado nesta entrega (`#328`)** |
| **L5** | **Retorno contextual de 1 clique para a origem exata no Comparador (`#315`) e nos Flashcards (`#120`) e da Jornada (`#241`)** | Preservar seleção anterior ao ir e voltar em fluxos curtos | Média — toca `app.js`, `aws-flashcards.js` e `study-journey.js` (reservados na Rodada 12) | **P1 — Alta** | Em integração via **PRs `#317`, `#320`** e frente **`#241` (Codex OP 2)** |
| **L6** | **Cobertura residual de `challengeForReference` e pontes `relatedRefs`/fundamentos nos Domínios 1, 2, 3 e 4** | Fundamentos (`f:beneficios-da-nuvem`, `f:elasticidade-e-resiliencia`, `f:bancos-e-cache`, `f:analytics-e-ia`, `f:machine-learning-e-ia`), comparações (`c:containers-na-aws`, `c:bancos-gerenciados`, `c:analytics-aws`, `c:escala-elasticidade-e-agilidade`) e 5 serviços sem fundamento (`api-gateway`, `directory-service`, `ram`, `service-catalog`, `service-quotas`) tinham lacunas de navegação | Baixa — curadoria editorial loteada preservando os 131 primeiros destinos de desafio | **P2 — Média** | **Implementado na Onda 2 (`#361`)** |
| **L7** | **Micro-treino por referência canônica específica (`1–5` questões fora da fila O4)** | Hoje `study-confirmation.js` (O4) já entrega 1–3 questões do tema após erro + leitura na Jornada, mas na exploração livre sem erro prévio o treino é por domínio (`Treino rápido`), não por `ref` isolada | Média — exige curadoria de estoque mínimo por `ref` para não esgotar bancos de simulado nem colidir com `#106` | **P2 — Média** | Onda 3 do Roadmap (após estabilização dos contratos `#106`) |

---

## 5. Arquitetura Proposta e Decisões de Projeto (Fase 2 · Deliverable C)

### 5.1 Avaliação: Precisamos de Novos Componentes Arquiteturais?

**Não.** A análise do código comprova que introduzir um "Orquestrador Global de Trilhas", um novo motor de recomendações, um segundo catálogo de vínculos ou um histórico paralelo de etapas violaria a simplicidade do portal (ES Modules estáticos sem bundler/framework) e criaria divergência entre o que a Jornada recomenda e o que a Biblioteca exibe.

Em vez disso, toda a sequência de aprendizagem integrada é resolvida **estendendo contratos determinísticos já existentes**:
1. **Grafo canônico `s:`/`f:`/`c:`** como vocabulário único entre Biblioteca, Comparador (`relatedRefs`), Animações (`animationsForReference`), Flashcards (`flashcardRoute`), Desafios (`challengeCatalog[].related`), Revisão de erros (`learning-index.json`) e Jornada (`learning-analytics.js` / `study-confirmation.js`).
2. **Derivação de domínio CLF-C02 no `createLearningIndex` (`relatedDomains(ref)`):** calculada diretamente sobre as questões ativas já associadas a `ref` em `learning-index.json`, ordenada por volume de questões no domínio e desempate determinístico por ID do domínio (`"1"` a `"4"`), sem tabela manual duplicada.
3. **Rota canônica de `Treino rápido` por domínio (`clf-c02/treino-rapido/dominio/<domainId>`):** URL compartilhável, restaurável no carregamento inicial e validada em modo *fail-closed* contra `certification.domains`.
4. **Atributos de navegação SPA (`data-practice-route`, `data-aws-library-path`):** apresentam rotas canônicas ao roteador. `data-study-journey-origin` identifica os controles elegíveis da Jornada e `data-study-journey-return` aciona o retorno no mesmo roteador.

### 5.2 Diagrama 1 — Arquitetura Atual dos Módulos (`main`)

```mermaid
flowchart TD
  subgraph Diagnostico["Diagnóstico e Planejamento"]
    SJ["Minha Jornada de Estudos (study-journey.js)"]
    LA["Learning Analytics (learning-analytics.js)"]
    SC["Confirmação Espaçada O4 (study-confirmation.js)"]
    DR["Relatório por Domínio (practice-domain-report.js)"]
    RT["Trilhas de Recuperação (recovery-track.js)"]
  end

  subgraph Conteudo["Biblioteca e Experiências Visuais"]
    SV["Fichas de Serviço s: (aws-library.js)"]
    FD["Fundamentos f: (aws-fundamentals.js)"]
    AN["Animações Interativas (aws-animations-catalog.js)"]
    CP["Comparador c: + Prática O1 (aws-comparisons/index.js)"]
  end

  subgraph PraticaAtiva["Recordação e Aplicação Conceitual"]
    FC["Flashcards 339 cartões (aws-flashcards.js)"]
    CH["Desafios Conceituais 30 cenários (aws-challenges.js)"]
  end

  subgraph Avaliacao["Simulados e Revisão"]
    LI["Índice Canônico s:/f:/c: (learning-index.json)"]
    EX["24 Simulados CLF-C02 (handlers/practice.js)"]
    QM["Treino Rápido e Revisar Erros (practice-shortcuts.js)"]
    O3["Contraste de Confusões O3 (clf-confusion-choices.js)"]
  end

  EX -->|"tentativas concluídas"| SJ
  EX -->|"erros e acertos"| LA
  LA --> SJ
  SC --> SJ
  DR --> SJ
  RT --> SJ

  LI -->|"recomendações por questão"| EX
  O3 -->|"pares confundidos"| CP
  SJ -->|"leituras e ações"| SV
  SJ -->|"leituras e ações"| FD
  SV <-->|"relatedRefs"| AN
  FD <-->|"relatedRefs"| AN
  CP <-->|"relatedRefs parciais"| SV
  CP <-->|"participants.ref"| FD
  SV -->|"flashcardRoute"| FC
  FD -->|"flashcardRoute"| FC
  CP -->|"flashcardRoute"| FC
  SV -->|"challengeForReference"| CH
  LI -->|"apenas simulados completos"| SV
  LI -->|"apenas simulados completos"| FD
  LI -->|"apenas simulados completos"| CP
```

### 5.3 Diagrama 2 — Arquitetura Incremental Proposta (Aprendizagem Integrada)

```mermaid
flowchart LR
  subgraph NucleoCanonico["Núcleo Canônico Compartilhado (Sem Duplicação)"]
    REF["Referências Canônicas (s:<slug>, f:<id>, c:<id>)"]
    IDX["createLearningIndex (relatedExams + relatedDomains)"]
    GUARD["Guarda de Exame Ativo (hasActiveChallengeExam + D-1)"]
    SYNC["Isolamento por Conta (userId / sub + learning-sync.js)"]
  end

  subgraph CicloEstudo["Superfícies Conectadas"]
    DIAG["1. Diagnóstico (Jornada, O3, Domínio, O4)"]
    BIB["2. Biblioteca (Serviço s: / Fundamento f:)"]
    VIS["3. Visual e Animação (IGW, NAT, Topologias, Exploradores)"]
    COMP["4. Comparador c: (Tabela + Prática de Decisão O1)"]
    FLASH["5. Flashcards Relacionados (Sessão filtrada por refs)"]
    DES["6. Desafio Conceitual (Validação por requisitos CLF-C02)"]
    QUICK["7. Treino Rápido por Domínio (?simulados=clf-c02/treino-rapido/dominio/N)"]
  end

  REF --> IDX
  DIAG -->|"link contextual"| BIB
  DIAG -->|"contraste O3"| COMP
  BIB <-->|"relatedRefs simétricos"| COMP
  BIB -->|"animationsForReference"| VIS
  COMP -->|"animationsForReference"| VIS
  BIB -->|"flashcardRoute([ref])"| FLASH
  COMP -->|"flashcardRoute([ref])"| FLASH
  BIB -->|"challengeForReference(ref) ampliado"| DES
  COMP -->|"challengeForReference(ref) ampliado"| DES
  DES -->|"pós-validação (guardado por exame ativo)"| FLASH
  DES -->|"pós-validação (domínio da tarefa)"| QUICK
  IDX -->|"relatedDomains(ref)[0]"| QUICK
  BIB -->|"Treino rápido no domínio + Voltar à Jornada"| QUICK
  COMP -->|"Treino rápido no domínio + Voltar à Jornada"| QUICK
  BIB -->|"data-view=study-journey"| DIAG
  COMP -->|"data-view=study-journey"| DIAG
  DES -->|"data-view=study-journey"| DIAG
  QUICK -->|"tentativa concluída atualiza sinais"| DIAG

  GUARD -.->|"oculta apoios durante mode=exam"| DES
  GUARD -.->|"bloqueia revisão durante mode=exam"| DIAG
  SYNC -.->|"isola progresso A vs B"| CicloEstudo
```

### 5.4 Diagrama 3 — Fluxo Flexível do Estudante (Cenário Redes & Segurança: EC2 em Sub-rede Privada)

```mermaid
sequenceDiagram
  autonumber
  actor Aluno as "Estudante CLF-C02"
  participant Jornada as "Minha Jornada / Revisão O3"
  participant Bib as "Biblioteca (s:ec2, s:vpc, f:vpc-e-rotas)"
  participant Anim as "Animação Interativa (IGW / NAT)"
  participant Comp as "Comparador (NAT×IGW, SG×NACL, Endpoints)"
  participant Flash as "Flashcards Relacionados"
  participant Des as "Desafio (Redes e conectividade · Tarefa 3.5)"
  participant Treino as "Treino Rápido (Domínio 3 pré-filtrado)"

  Aluno->>Jornada: Identifica dificuldade em conectividade privada / erro em simulado
  Jornada->>Bib: Abre ficha s:ec2 ou fundamento f:vpc-e-rotas
  Bib->>Anim: Explora animação "Saída privada com NAT Gateway" (com modo Prever)
  Anim-->>Bib: Compreende rota 0.0.0.0/0 -> NAT público -> IGW
  Bib->>Comp: Abre comparação "Security Groups × Network ACLs" ou "Gateway × Interface Endpoint"
  Comp->>Comp: Responde prática de decisão O1 com feedback imediato
  Note over Aluno,Comp: Percurso flexível: o aluno pode ir aos Flashcards, ao Desafio ou direto ao Treino rápido
  Comp->>Flash: Pratica cartões filtrados pelas referências do tema
  Comp->>Des: Abre desafio "Redes e conectividade" (agora vinculado a f:vpc-e-rotas e f:seguranca-de-redes)
  Aluno->>Des: Monta a arquitetura da loja virtual e aciona "Validar solução"
  Des->>Treino: Aciona "Treino rápido · Tecnologia e serviços da nuvem" (Domínio 3 pré-selecionado)
  Aluno->>Treino: Conclui até 10 questões de estudo sem limite de tempo
  Treino->>Jornada: Retorna à Minha Jornada com leitura, desafio e tentativa atualizados na própria conta
```

---

## 6. Especificação de Contratos, Fallbacks e Fronteira com a `#106` (Astra)

### 6.1 Responsabilidades e Contratos dos Módulos Alterados

1. **`createLearningIndex` ([../frontend/aws-learning.js](../frontend/aws-learning.js)):**
   - Novo método `relatedDomains(key)`:
     - Percorre os bancos ativos de `practiceExams` e conta quantas questões distintas associadas à referência canônica `key` (`primary` ou `supplementary`) pertencem a cada domínio oficial (`question.domain`).
     - Resolve os metadados oficiais do domínio em `practiceCertificationById(exam.certificationId).domains` (`id`, `title`, `weight`).
     - Ordena por `count` decrescente e `id` crescente.
     - **Fallback:** retorna `[]` se a referência não possuir questões mapeadas ou for desconhecida.
2. **Roteamento de Simulados ([../frontend/practice-navigation.js](../frontend/practice-navigation.js) e [../frontend/handlers/practice.js](../frontend/handlers/practice.js)):**
   - `practiceModePath(certificationId, mode, domainId)`:
     - Sem `domainId` (ou `domainId === "all"`): mantém exatamente `clf-c02/treino-rapido` (100% retrocompatível).
     - Com `mode === "quick"` e `domainId` específico: produz `clf-c02/treino-rapido/dominio/<domainId>`.
   - `resolvePracticeRoute(path)`:
     - Aceita `clf-c02/treino-rapido/dominio/<domainId>` somente quando `rest` tem exatamente 1 segmento após `"dominio"` e o valor existe em `certification.domains`.
     - Retorna `{ ...certificationPage, screen: "quick", path: practiceModePath(certification.id, "quick", domain.id), quickDomainId: domain.id }`.
     - **Fallback *fail-closed*:** qualquer segmento extra ou domínio inexistente (ex.: `clf-c02/treino-rapido/dominio/99`) retorna à página da certificação com `message: "Domínio não encontrado para treino rápido."`.
   - `handlers/practice.js` (`navigate(path)`):
     - Inicializa `modeSettings.domain = route.quickDomainId || "all"`, preservando a liberdade do estudante para trocar o seletor de domínio na interface depois de abrir a tela.
3. **Painéis de Continuidade na Biblioteca ([../frontend/pages/aws-learning.js](../frontend/pages/aws-learning.js)):**
   - Preserva **intacta** a seção `Simulados que incluem este tema` (tanto na variante compacta `layout === "service"` quanto no painel `learning-reverse` em Fundamentos e Comparador).
   - Quando `learning.relatedDomains(ref)` retorna ao menos um domínio principal:
     - Na ficha de serviço (`layout === "service"`): adiciona um item irmão `.aws-practice-item` na grade `#aws-service-practice` para `Treino rápido no domínio`, apontando para `practiceModePath(certificationId, "quick", primaryDomain.id)`.
     - Em Fundamentos e Comparador (`layout === ""`): adiciona um painel irmão `.learning-panel.learning-continue` com link para o `Treino rápido` filtrado no domínio predominante e um botão para a Jornada.
   - **Retorno contextual:** a `#328` usa o estado em memória do [R08-2](https://github.com/alric-corp/escola-da-nuvem-portal/pull/334). Em percursos de várias etapas, a Navigation API permite retornar à entrada da Jornada registrada no início. O roteador confere a conta, a guarda de exame e o link de origem. A rota canônica atende acessos diretos e casos sem uma entrada verificável.
   - **Fallback para conteúdo sem questões mapeadas:** quando `relatedExams(ref)` é vazio (ex.: `4` fichas sem questões diretas no banco atual), `renderRelatedPractice` continua retornando `""`, sem exibir links quebrados ou contagens zero; a ficha de serviço já exibe automaticamente `.aws-practice-empty` quando não há itens de prática, e Fundamentos/Comparador continuam exibindo Flashcards e leituras relacionadas.
4. **Continuidade Pós-Desafio ([../frontend/pages/aws-challenges.js](../frontend/pages/aws-challenges.js)):**
   - Na tela de resultado (`resultContent`), adiciona:
     - Bloco `.aws-challenge-next` marcado com `data-challenge-hints` (oculto automaticamente se `hintsVisible === false`, isto é, quando há simulado em **modo exame ativo** em qualquer aba da conta), contendo links contextuais para **Flashcards relacionados** (`flashcardRoute(challengeCertification, definition.related)`) e **Treino rápido** pré-filtrado no domínio oficial do desafio (`challengeDomain(definition.domainId).number`). Sem elementos `<li>` dentro de `[data-challenge-hints]` para preservar a semântica exclusiva da lista numerada de dicas.
     - Ação para a Jornada (`data-study-journey-return`) na barra `.aws-challenge-actions`, ao lado de `Revisar escolhas` e `Voltar aos desafios`.

### 6.2 Contratos de Integração e Fronteira com o Simulado Personalizado (`#106` · Astra / Codex OP 4)

Para garantir evolução independente e zero acoplamento prematuro com a arquitetura do Simulado Personalizado (`#106`):

| Aspecto | Contrato acordado na arquitetura integrada |
|---|---|
| **Opt-in e flags de produção** | Esta arquitetura **não lê nem ativa** `adaptiveLearning` em `config.json`. Com opt-in fechado, toda reavaliação rápida acionada pela Biblioteca ou pelos Desafios resolve para o `Treino rápido` tradicional (`practice-shortcuts.js`). |
| **Vocabulário compartilhado** | Qualquer integração futura entre páginas de estudo e `#106` utilizará exclusivamente: (a) `certificationId` (`"clf-c02"`), (b) `domainId` oficial (`"1"` a `"4"`), e (c) chaves canônicas `s:<slug>`, `f:<id>`, `c:<id>` presentes em `learning-index.json`. Nenhum identificador interno de módulo visual ou slug não prefixado atravessa a fronteira. |
| **Isolamento de estoque e não exposição de gabarito** | A Biblioteca e os Desafios **nunca** instanciam `adaptive-selection.js` nem consultam `adaptive-exposure.js` diretamente; apenas navegam por rota declarativa (`practiceHref(...)` / `data-practice-route`). A reserva de itens inéditos e a proteção de gabarito permanecem encapsuladas na camada de Simulados/`#106`. |
| **Exclusividade durante exame ativo (`D-1`)** | Se uma tentativa em modo exame (tradicional ou, futuramente, personalizado) estiver ativa, `hasActiveChallengeExam` e a guarda da tela de `Treino rápido` impedem desvios pedagógicos indevidos e priorizam a retomada da avaliação em curso. |
| **Fallback determinístico** | Mesmo quando `#106` estiver habilitado para coortes autorizadas, caso o estudante não tenha opt-in ativo ou não haja estoque elegível para um recorte adaptativo, `clf-c02/treino-rapido/dominio/<domainId>` permanece como destino universal sempre disponível. |

---

## 7. Roadmap Incremental de Próximas Entregas (Deliverable H)

As próximas fatias foram ordenadas por **valor pedagógico por unidade de complexidade** e respeito às frentes já atribuídas:

### Onda 1 — Redes, Segurança e Fechamento do Ciclo Biblioteca → Desafio → Treino por Domínio → Jornada (`#328` · Esta Entrega)
- Conexão das 7 referências de Redes, Segurança e Auditoria aos desafios conceituais existentes (`clf-redes-conectividade`, `clf-infraestrutura-global`, `clf-central-seguranca`, `clf-auditoria-governanca-conformidade`);
- Simetrização `s:ec2` ↔ `s:vpc` e `relatedRefs` em `c:security-groups-network-acls`, `c:nat-internet-gateway` e `c:gateway-interface-endpoint`;
- Rota canônica `clf-c02/treino-rapido/dominio/<id>` com validação *fail-closed*;
- Ações de continuidade para `Treino rápido` por domínio e retorno à `Minha jornada de estudos` na Biblioteca e no pós-Desafio.

### Onda 2 — Continuidade Pedagógica nos Quatro Domínios e Percursos A a E (`#361` · Implementado)
- **Base:** integração prévia de `#328`/`#335`, `#338`/`#347`, `#348`/`#349` e `#350`–`#352` na `main`.
- **Escopo entregue ([evidence/integrated-learning-v2-361/README.md](evidence/integrated-learning-v2-361/README.md)):**
  1. Cobertura de **34/34 fundamentos (`100%`)** e **24/30 comparações (`80%`)** por desafios conceituais semanticamente aderentes (`131/175` → `140/175` referências canônicas com desafio), preservando 100% dos `131` primeiros destinos existentes (`firstDestinationsOnMain`, `firstDestinationsOnMainWave2` e destinos V3 da `#338`);
  2. Eliminação de serviços órfãos de fundamentos (**106/111 → 111/111 serviços** ligados a pelo menos um fundamento: `s:api-gateway`, `s:directory-service`, `s:ram`, `s:service-catalog`, `s:service-quotas`) e ampliação de fundamentos com comparador (**21/34 → 29/34**, cobrindo **7/7** fundamentos do Domínio 2);
  3. Fechamento e validação automatizada (unitária e em navegador real) dos cinco percursos representativos: **Percurso A (Computação)**, **Percurso B (Bancos de dados)**, **Percurso C (Armazenamento)**, **Percurso D (Migração)** e **Percurso E (Custos)**, sem forçar vínculos artificiais nas `35` referências cujo conceito específico não é exercitado em montagem de desafio.

### Onda 3 — Reavaliação Curta por Tema e Convergência Opcional com `#106`
- **Dependências:** conclusão da validação arquitetural do Astra (`#106`) e suíte `#326` (Codex OP 3), mediante autorização explícita do Owner.
- **Escopo:**
  1. Avaliar extensão controlada da confirmação por tema (`study-confirmation.js`, O4) para permitir verificação curta (`3` questões em modo estudo) quando um tópico de alta recorrência em `learning-analytics.js` tiver leitura + prática ativa concluídas;
  2. Integrar ponto opcional de entrada na página da certificação/Jornada conforme decisão futura de opt-in da `#106`, mantendo `clf-c02/treino-rapido/dominio/<id>` como fallback canônico;
  3. Evoluir experiências visuais somente após cumprimento integral das condições das issues `#70` e `#72`.
