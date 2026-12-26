# AI Operations & Product Management Center

## Finalidade

Esta central coordena o trabalho de pessoas e agentes de IA neste repositório: quem faz o quê, em que estado está cada entrega, que evidência existe e qual é a próxima ação. Ela reduz a retransmissão manual de contexto pelo Owner e deixa o histórico auditável.

- Projeto: https://github.com/orgs/alric-corp/projects/3 (público)
- Número do projeto: 3

## Fonte de verdade

1. **Issues e comentários** são a fonte de verdade para agentes que não têm acesso aos campos do Project. Estado, responsável, handoffs e decisões precisam estar escritos na issue.
2. **O quadro (Project) organiza** a visão: status, agente, frente. Ele não substitui a issue.
3. **Evidências de merge, CI, deploy e release vêm do GitHub e dos ambientes verificados** (PR, runs, releases, leitura direta do ambiente). Nunca de memória, de relato de outro agente ou do quadro.
4. **Divergência exige reconciliação.** Quando issue, quadro e GitHub discordam, registrar a divergência em comentário, conferir na fonte primária e corrigir o que estiver errado. Não inventar progresso.

## Responsabilidades

| Papel | Responsabilidade |
| --- | --- |
| Owner | Decide prioridades, escopo e riscos; aprova publicação, deploy e mudanças de privilégio. |
| ChatGPT | Apoio de planejamento, análise e redação; não executa alterações no repositório por conta própria. |
| Codex OP 1 a OP 5 | Operações de implementação e revisão em worktrees próprias, cada uma com escopo delimitado na issue. |
| Claude Chat | Análise, planejamento e redação; sem acesso ao repositório ou aos campos do Project, trabalha pelo conteúdo da issue. |
| Claude Code OP 1 | Implementação e revisão em worktree própria, com escopo delimitado na issue. |
| Argon OP 1 | Revisão independente e apoio técnico conforme a issue. |
| Kiro | Coordenação e execução de itens delegados, handoffs e relatórios com evidência. |

O campo **Agent** do Project indica responsabilidade operacional pela entrega. Ele não é uma conta GitHub e não prova quem fez o commit.

## Campos e visualizações

- **Status:** Backlog, Ready, In Progress, Review, Blocked, Done (decisão do Owner, 07/12/2026: Ready to Merge e Deploying foram removidos).
  - **Review** cobre tudo entre a entrega do SHA e o aceite: revisão independente, CI, merge, publicação (deploy ou release) e aceite. A etapa em curso vai no handoff da issue, não em outro status.
  - **Done** só com a [Definition of Done](#definition-of-done) cumprida. Merge ou deploy, sozinhos, não movem o item para Done.
- **Priority:** P0 -- Crítico, P1 -- Alto, P2 -- Médio, P3 -- Baixo ou experimental.
- **Agent:** Owner, ChatGPT, Codex OP 1, Codex OP 2, Codex OP 3, Codex OP 4, Codex OP 5, Claude Chat, Claude Code OP 1, Argon OP 1, Kiro.
- **Area:** Product, UI/UX, Biblioteca AWS, Fundamentos, Comparador, Simulados, Flashcards, Jornada, Desafios, Animações, Learning Science, Acessibilidade, Sincronização, Backend, Infraestrutura, Segurança, Engineering Quality, Release Management.
- **Work Type** (o campo **Type** pedido): Feature, Bug, Improvement, Research, QA, Technical Debt, Operational. O nome `Type` é reservado pelo GitHub; a API recusou a criação com esse nome.
- **Acceptance:** Pending, PASS, FAIL, BLOCKED, N/V.
- **Record Type:** Historical, Operational. Historical marca entregas recuperadas do histórico do repositório; Operational é o trabalho corrente. Itens que não são Historical ficam sem valor até decisão do Owner.
- **Target date** e **Iteration:** campos criados; nenhuma iteração foi configurada ainda.

Visualizações: Command Center, Engineering Board, AI Operations, Product Roadmap, Quality & Security, Release Management e Learning Experience. A view padrão "View 1" foi removida, restando as sete pedidas. Filtros de Area foram configurados por API em Quality & Security, Release Management e Learning Experience; as outras quatro estão sem filtro. Agrupamento e ordenação precisam ser concluídos na interface: a API não expôs essas operações.

As issues iniciais são #60–#72. Os PRs históricos #55–#59 também estão no quadro para rastreabilidade.

## Convenções de issues

- Uma issue por entrega. Verificar antes se já existe; não duplicar.
- Título curto e específico, com o resultado esperado.
- Contexto: por que a entrega existe e o que a motiva.
- Critérios de aceite verificáveis.
- Evidências sanitizadas, com links para PRs, runs e releases.
- Labels de área e de prioridade.
- Nunca colocar na issue: logs completos, tokens, credenciais, dados de alunos, notas, states, planos privados ou segredos. Citar trecho mínimo sanitizado ou o SHA-256 da evidência.

## Antes de começar

1. Ler a issue e os comentários recentes.
2. Conferir dependências, a `main` atual e a última release.
3. Registrar na issue: responsável, branch e worktree, e os arquivos ou áreas delimitados.
4. Verificar conflito com outras operações em andamento (mesmos arquivos, mesma branch, mesma frente). Em caso de conflito, comentar na issue e esperar a coordenação.

## Durante o trabalho

- Registrar checkpoints úteis na issue: avanço relevante, bloqueios, descobertas, conflitos.
- Manter evidências acessíveis a quem revisa, sem depender de o Owner retransmitir mensagens entre agentes.
- Pergunta que só o Owner pode responder vai como comentário `## Pergunta ao owner` na própria issue.

## Ao concluir

Registrar na issue:

- SHA do commit e árvore Git (estado do `git status` e do diff).
- Testes executados e resultados.
- Limitações conhecidas.
- Próxima ação e responsável.
- PR e CI, com links.

Regras:

- **Revisão independente:** o autor não aprova o próprio trabalho.
- **Merge não é Done.** Done exige os critérios de aceite aplicáveis e, quando se aplica, deploy e aceite verificados.
- **Done com escopo reduzido** só vale quando a issue declara o escopo concluído (por exemplo, código e CI) e a parte restante está aberta em issue própria, com dependência explícita.

## Handoffs

Formato curto, em comentário da issue:

```text
Estado: <não iniciado | em andamento | entregue p/ revisão | revisado | integrado | publicado>
Evidência: <SHA, PR, run, release; links>
Pendência: <o que falta>
Próxima ação: <ação concreta>
Responsável: <agente ou pessoa>
```

Nunca colar logs integrais. Citar o trecho mínimo sanitizado e o link ou hash da evidência completa.

## Fluxo de revisão e publicação

1. **Autoria e revisão são separadas.** Quem implementa não emite o parecer sobre o mesmo SHA.
2. **Gate de árvore:** a revisão vale para o SHA e a árvore Git informados. Mudança posterior exige nova revisão, ou o reteste do delta real quando se aplica o ponto 9 de "Integração sequencial de PRs".
3. **PR integrado não significa publicado.** Publicação é release ou deploy, verificados no GitHub e no ambiente.
4. Registrar na issue a release ou o deploy verificados, com link e data.
5. **Rerun parcial legítimo é aceito; evidência obsoleta, não.** Decisão do Owner (missão de 14/12/2026, registrada na [#213](https://github.com/alric-corp/escola-da-nuvem-portal/issues/213#issuecomment-7705753584)): um rerun parcial legítimo (**Re-run failed jobs** ou **Re-run all jobs**) é aceito sem exigir que todos os jobs aprovados tenham rodado na mesma tentativa. Recusa-se resultado obsoleto, evidência de outro SHA e aprovação antiga que esconda falha posterior. O gate aceita um job reaproveitado só se: o run é o mais recente do head do PR, `completed` e `success`; o job é do mesmo run, terminou com success e consta, com o mesmo início e fim, numa tentativa anterior em que de fato executou, dentro da janela entre o início da tentativa 1 e o início da tentativa final (folga de relógio de 60 s) e sem execução posterior do mesmo job; os jobs executados e reaproveitados provam o mesmo checkout (SHA, PR, merge temporário com o head do PR como segundo pai e árvore final igual à testada); um agregador obrigatório só é reaproveitado se nenhum job de que ele depende rodou na tentativa final; a classificação rodou ou veio de tentativa com recibo idêntico. O resumo do passo do gate lista cada job reaproveitado e a tentativa de origem. Antes de recomendar o merge, conferir no resumo do gate de deploy (ou na API de jobs) a tentativa de origem de cada job reaproveitado e que o run final terminou com success; o detalhe está em [docs/ci-pr-evidence.md](../ci-pr-evidence.md).

## Integração sequencial de PRs

Política decidida pelo Owner em 12/12/2026, conforme o [registro na #65](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-7656436926). O desenvolvimento continua paralelo; a integração e a certificação final seguem uma fila sequencial. Vale para Kiro, Codex e Claude Code. O objetivo é eliminar retrabalho de integração (atualizações repetidas de branch, novas execuções de CI e recertificações desnecessárias) sem reduzir a qualidade ou a segurança das entregas.

### Política

1. Manter `strict_required_status_checks_policy=true`.
2. Preservar todos os checks obrigatórios, gates e critérios de aceite.
3. Definir uma ordem explícita de integração baseada em dependências, prioridade e maturidade das entregas.
4. Manter apenas um PR na janela efetiva de integração e certificação final, com um integrador por janela. Cumprir a separação entre autoria, parecer e certificação quando exigida pela decisão vigente, como na Rodada 15.
5. Os demais PRs continuam em desenvolvimento ou revisão preliminar, sem atualizar suas branches a cada merge da `main`.
6. Quando chegar a vez do PR, o agente responsável incorpora a `main` vigente à sua branch por merge, preferencialmente com `git pull --no-rebase origin main` ou `git fetch origin` seguido de `git merge origin/main` (ver "Remoto do comando de atualização").
7. Antes da atualização, conferir branch, worktree, alterações locais e head remoto, preservando o trabalho de outras operações.
8. Executar, no candidato atualizado, todos os jobs exigidos pelo classificador vigente e conferir a aprovação dos quatro checks obrigatórios. Conferir o SHA e a árvore testados e os dois pais do merge temporário, na ordem base da `main` e head do PR. Antes de integrar, revalidar a base, o head e a árvore certificada. Consulte o [contrato de evidência do CI](../ci-pr-evidence.md) e a [decisão na #65](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-7901741799).
9. Reaproveitar os pareceres anteriores como evidência e executar somente os retestes independentes exigidos pelo delta real.
10. Não considerar pareceres de árvores antigas como certificação automática da nova árvore.
11. Encaminhar o candidato certificado ao Owner, salvo quando o PR já estiver coberto por autorização expressa e vigente do Owner. Conferir os limites da autorização e vincular o merge ao SHA certificado.
12. Após o merge autorizado, verificar o CD, registrar o aceite da publicação ou o `NO_DEPLOY` comprovado e atualizar o Project antes de liberar o próximo PR da fila.
13. Não exigir que o Owner execute manualmente "Update branch". Essa responsabilidade pertence ao agente responsável pelo PR.

### Exceções

Atualizações antecipadas serão permitidas quando necessárias para desenvolvimento, resolução de dependência real ou correção de conflito, desde que justificadas e coordenadas.

### Regras de processo associadas

Complementam a política e não a substituem. Não implicam Merge Queue nativa, mudança de workflow, de ruleset ou de gate, nem merge sem autorização.

- **Base na `main`.** A branch nasce da `main` lida por GET no INÍCIO, o registro de "Antes de começar" na issue. Além dos dados do item 3, esse registro informa o campo "Base: main@sha". Não empilhar PRs: base diferente da `main` só com dependência de código comprovada (item seguinte).
- **Dependência de código.** Uma base dependente só é aceita quando o PR B importa, chama ou testa um símbolo ou contrato que existe somente no diff do PR A, e isso está registrado na issue. Dependência de decisão e colisão de arquivo não bastam: a primeira se resolve fatiando a parte independente a partir da `main`; a segunda, pela ordem da fila.
- **Conflito.** Resolver por `git merge` da `main` na branch, preservando os SHAs já revisados. Sem rebase, reset ou force-push depois de parecer. Conflito em arquivo reservado por outra issue: parar e coordenar na issue.
- **Parecer por SHA e árvore.** Cada parecer cita o SHA e a árvore revisados. Depois do merge da `main`, o revisor registra qual é o delta e executa os retestes independentes exigidos pelo delta real (ponto 9), ou então revisa o PR inteiro de novo. O merge feito na vez do PR só se torna candidato à integração depois desse reteste do delta. Uma composição local é só prova de compatibilidade, nunca o candidato.
- **Reservas.** A reserva de arquivos na issue informa a Base. Reservar não autoriza merge fora da ordem da fila.
- **Ordem declarada.** A ordem da fila é registrada na issue, com o critério usado (dependência, prioridade, maturidade).
- **Troca de vez.** Se o PR da vez estiver bloqueado, registrar o impedimento e encaminhar a mudança de ordem ao Owner. A [orientação da #65](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-7902317717) registra esse procedimento. Uma decisão expressa do Owner para a rodada pode autorizar o avanço sob condições definidas. Na [Rodada 15](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-8101659910), o avanço exige bloqueio objetivo, independência do próximo PR, justificativa publicada e retorno ao item bloqueado. As precedências expressas do Owner continuam valendo, como #291 antes de #288 na Rodada 15.
- **CI verde de head antigo não cobre o novo head.** Cada head novo exige run próprio, com os jobs exigidos pelo classificador vigente e os quatro checks obrigatórios. Aplicar as condições de tentativa expressas na autorização da janela, inclusive sucesso na primeira tentativa ou uma segunda execução integral quando expressamente autorizada. Quando a decisão exigir validação independente para autorizar a segunda execução, registrar a evidência antes dessa autorização e conferi-la na certificação. Jobs reaproveitados de um rerun parcial legítimo valem só dentro desse run e nas condições do item 5 de "Fluxo de revisão e publicação"; resultado obsoleto ou de outro SHA não conta.

### Remoto do comando de atualização

Os comandos acima usam `origin` por convenção. Em alguns checkouts locais o remoto que aponta para `alric-corp/escola-da-nuvem-portal` tem outro nome, e `origin` pode apontar para outro repositório. Antes de atualizar, conferir com `git remote -v` e usar o remoto que aponta para `alric-corp/escola-da-nuvem-portal` em `git pull --no-rebase <remoto> main` ou `git fetch <remoto>` e `git merge <remoto>/main`. O mesmo vale para `gh`, com `-R alric-corp/escola-da-nuvem-portal`.

## Definition of Ready

Uma issue está pronta para começar quando:

- tem título, contexto e critérios de aceite verificáveis;
- tem labels de área e prioridade;
- dependências e bloqueios estão identificados;
- o escopo (arquivos ou áreas) está delimitado;
- tem responsável definido e sem conflito com outras operações;
- não exige dado sensível para ser executada.

## Definition of Done

Uma issue está concluída quando:

- os critérios de aceite aplicáveis foram atendidos e a evidência está registrada;
- há SHA, testes, resultados e limitações registrados;
- a revisão independente foi feita sobre o SHA final;
- o PR foi integrado com CI verde, lido no GitHub;
- para entrega publicável, o CI verde vem do run mais recente do head do PR, concluído com success sobre a árvore integrada; jobs reaproveitados de um rerun parcial legítimo valem se o gate provar a procedência de cada um (decisão do Owner em [#213](https://github.com/alric-corp/escola-da-nuvem-portal/issues/213#issuecomment-7705753584)); resultado obsoleto ou de outro SHA não conta;
- deploy, release e aceite foram verificados, quando se aplicam;
- o handoff final registra a próxima ação, ou a ausência dela;
- nenhum dado sensível ficou na issue, no PR ou nos anexos.

### Exceção histórica à Definition of Done

Decisão do Owner de 07/12/2026, registrada na [#97](https://github.com/alric-corp/escola-da-nuvem-portal/issues/97). Vale **somente** para os 50 PRs recuperados do histórico (#1 a #43, #45 e #47 a #52).

- Esses PRs têm **Record Type = Historical**, **Status = Done** e **Acceptance = N/V**. Done aqui é encerramento administrativo: não afirma revisão independente, release verificada nem aceite.
- A distinção nativa se mantém: 49 PRs integrados e o PR #1, fechado sem merge. Status Done não torna o #1 integrado.
- Agent e Priority ficam vazios. Não há responsável nem evidência inferidos.
- A exceção não se estende a PRs ou issues novos, nem aos demais itens do Project, que seguem a Definition of Done. Issues relacionadas não são concluídas por ela.
- Evidência de CI, publicação e ativação anterior à #55 não foi reconstruída por PR e continua indisponível.

## Automação

Configurado atualmente:

- **Auto-add sub-issues to project:** ativo por padrão.
- **Item added to project**, **Item closed**, **Pull request linked to issue**, **Pull request merged** e **Auto-close issue:** desativados.
- **Pendente na interface:** auto-add das issues do repositório `alric-corp/escola-da-nuvem-portal` (filtro `is:issue is:open`) e status inicial **Backlog** para item adicionado. A API não permitiu habilitar esses workflows. No Project, abrir **Workflows**, configurar **Auto-add to project** com o repositório e o filtro, e habilitar **Item added to project** com a ação de Status = Backlog.
- **Pendente na interface:** agrupamento e ordenação das visualizações e criação das iterações.

**Não usar** a regra "PR merged → Done" e **não fechar issues automaticamente por merge** (nem por palavra de fechamento no PR, quando a issue deve continuar aberta). Merge prova integração, não aceite, deploy ou publicação. Usar `Refs #N` em PRs de itens que continuam abertos.

## Privacidade e visibilidade

- Um Project privado **não** torna privadas as issues de um repositório público. Issues, comentários e PRs herdam a visibilidade do repositório.
- Tratar todo texto de issue, comentário e PR como público.
- Não publicar caminhos locais, tokens, credenciais, IDs internos, dados de alunos, notas, states, planos privados ou segredos.
- Evidência sensível fica fora do GitHub; na issue entra apenas o SHA-256 e a descrição sanitizada.
