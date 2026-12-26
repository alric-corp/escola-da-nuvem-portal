# Animações interativas de serviços AWS · CLF-C02

Em **Explore como funciona**, o aluno pode abrir uma demonstração, percorrer suas etapas e manipular as condições do cenário. As fichas, os diagramas e a leitura guiada continuam disponíveis no mesmo endereço. A bancada abre pausada e cada experiência oferece uma pergunta e uma explicação revelada pelo aluno.

- Branch `feat/aws-interactive-learning-animations-v1`.
- [Matriz de estados e transições](matriz-estados-animacoes-v1.tsv)
- [Matriz de cobertura pedagógica](matriz-cobertura-pedagogica-animacoes-v1.tsv)
- [Capturas, gravações e medições](evidence/aws-interactive-animations-v1/README.md)

## Recuperação do Argon OP 1

A worktree `/private/tmp/edn-argon-op1-animations` estava na branch local de animações em `b16e8ab07b1c9d4e8e20f57987af26e4d5e0b5e0`. O checkpoint `cf0fcab462adae084106a770606df659ffb99956` (árvore `fd8576fce32fddc266000f970a859d30830453cc`) preserva os sete arquivos modificados e 41 arquivos novos pertinentes. A worktree original foi preservada. O checkpoint exclui o link de dependências, artefatos de build e caches ignorados. O conjunto selecionado foi inspecionado em busca de credenciais e artefatos privados. As capturas exibem dados sintéticos.

O checkpoint foi conciliado com a main `8ed50fa99190de25a8a4bf7d77b02ace0465ee2b`, publicada no deploy #60. Os conflitos estavam nas fichas de serviços, em Fundamentos e na lista de testes. A composição conserva os índices compactos, o percurso, as rotas canônicas, a leitura e os diagramas da V4. A evidência disponível do checkpoint inclui uma nova execução de 14 casos concluídos. As sondas subsequentes reproduziram os defeitos abaixo.

| Componente | Estado recuperado | Continuidade e evidência |
| --- | --- | --- |
| Motor declarativo | Concluído | Esquema e catálogos do Argon preservados. Os validadores rejeitam modelos incompletos, referências inválidas e coordenadas fora da área. |
| Máquina de estados e experiências | Parcial | As cinco experiências já existiam. As regressões cobrem limiares de saúde, capacidade, TTL, conectividade e sessão NAT. |
| Controle temporal | Com falha | O checkpoint acumulava callbacks distintos e deixava trabalho agendado após pausa. A regressão mede a fila de quadros e o contador de controladores ativos. |
| Renderizador SVG e assets | Parcial | SVGs oficiais do portal e contrato de tema da V4. As topologias IGW e NAT mostram os saltos reais nos dois sentidos. |
| Acessibilidade | Com falha | Sondas reproduziram perda de foco, título fora do viewport e ações incompatíveis com movimento reduzido. As regressões também cobrem retorno do foco, pausa, leitura estática e alertas. |
| Responsividade | Com falha | A tabela estática fragmentava palavras a 320 px e 200%. A lista preserva etapas, responsáveis e resultados em largura legível. |
| Integração com a Biblioteca | Parcial | Entradas nas fichas, Fundamentos e Comparador. O teste de rede verifica importação apenas após a abertura. |
| Testes | Parcial | Suítes Node e Chromium recuperadas, com asserções para os defeitos identificados pelas sondas. |
| Documentação | Parcial | Mapas de estados e objetivos recuperados, revisados e acompanhados de novas capturas do build conciliado. |

---

## 1. Arquitetura do motor reutilizável orientado a dados

Um único motor declarativo sustenta as cinco experiências interativas (e futuras adições), separado em cinco camadas independentes:

| Camada | Módulo | Responsabilidade |
| --- | --- | --- |
| 1. Modelo pedagógico | [`frontend/aws-animations-schema.js`](../frontend/aws-animations-schema.js) | Valida metadados, versão, domínio e tarefas CLF-C02, referências `s:/f:/c:` canônicas, topologia SVG dentro da área segura, participantes com ícones oficiais AWS, estados, transições, eventos, controles, URLs HTTPS oficiais (`*.aws.amazon.com` / `repost.aws`) e equivalente estático acessível. |
| 2. Máquina de estados | [`frontend/aws-animations-machine.js`](../frontend/aws-animations-machine.js) | Máquina determinística pura (sem DOM, rede, timers globais ou storage). Controla sequências, etapas, progresso interno, `play/pause/restart/prev/next/goToStep`, velocidades (`0,5×`, `1×`, `1,5×`), `reducedMotion`, `viewMode` (`interactive` / `static`) e validação causal de eventos do cenário. |
| 3. Renderização | [`frontend/aws-animations-renderer.js`](../frontend/aws-animations-renderer.js) | Renderiza SVG nativo com ícones oficiais AWS (incluindo variantes oficiais `resources-dark` no tema escuro e transparência sem placas brancas artificiais), limites oficiais AWS, rotas ortogonais arredondadas, marcadores animados limitados (`aria-hidden="true"`), medidores de carga, pílulas multimodais (cor + símbolo + texto), tabelas de rotas, inspetor de tradução IP, medidor de capacidade, inspetor DNS/TTL e visualização estática completa. |
| 4. Controle temporal | [`frontend/aws-animations-timeline.js`](../frontend/aws-animations-timeline.js) | Agendador determinístico (`requestAnimationFrame` injetável para testes). Encerra automaticamente loops ao pausar, fechar a demonstração, desmontar o nó do DOM (`!isConnected`), mudar de página/rota ou ocultar a aba (`visibilitychange`). |
| 5. Interações do aluno | [`frontend/aws-animations-controls.js`](../frontend/aws-animations-controls.js) | Delegação unificada de teclado (`ArrowLeft`, `ArrowRight`, `Escape`, `Tab`), mouse e toque; separa atualizações leves de quadro (`tick`) de mudanças discretas de estado; mantém foco no controle ativo, anuncia mudanças discretas em região `aria-live="polite"` e devolve o foco ao botão gatilho ao fechar. |

### Catálogo leve e montagem sob demanda

- [`frontend/aws-animations-catalog.js`](../frontend/aws-animations-catalog.js): expõe apenas os metadados compactos das cinco experiências e renderiza a seção **"Explore como funciona"** nas fichas relacionadas, sem carregar o motor nem os modelos declarativos na abertura da Biblioteca ou da ficha.
- [`frontend/pages/aws-animations.js`](../frontend/pages/aws-animations.js): carregado via `import()` dinâmico exclusivamente quando o aluno aciona **"Explorar demonstração"**, importando sob demanda apenas o modelo da experiência solicitada.
- [`frontend/aws-animations.css`](../frontend/aws-animations.css): estilos escopados sob `.aws-anim-*` alinhados aos tokens do Design System Hybrid e às cores oficiais de grupos AWS.

---

## 2. As cinco experiências interativas (CLF-C02)

| Ordem de prioridade | ID | Experiência | Sequências / Etapas | Fichas canônicas relacionadas |
| --- | --- | --- | --- | --- |
| P1 · Exp. 01 | `elastic-load-balancing` | Elastic Load Balancing · Distribuição e Health Checks no ALB | 1 sequência · 4 etapas | `s:ec2`, `s:auto-scaling`, `f:elasticidade-e-resiliencia`, `f:computacao-na-aws` |
| P1 · Exp. 02 | `ec2-auto-scaling` | Amazon EC2 Auto Scaling · Elasticidade Horizontal e Capacidade | 1 sequência · 8 etapas | `s:auto-scaling`, `s:ec2`, `s:cloudwatch`, `f:elasticidade-e-resiliencia`, `f:computacao-na-aws`, `c:escala-elasticidade-e-agilidade`, `c:escala-vertical-e-horizontal` |
| P2 · Exp. 04 | `vpc-internet-gateway` | Amazon VPC e Internet Gateway · Conectividade Pública | 1 sequência · 6 etapas | `s:vpc`, `f:vpc-e-rotas`, `f:seguranca-de-redes`, `c:nat-internet-gateway`, `c:security-groups-network-acls` |
| P2 · Exp. 05 | `vpc-nat-gateway` | NAT Gateway · Saída Privada e Tradução de Endereços | 1 sequência · 7 etapas | `s:vpc`, `f:vpc-e-rotas`, `f:seguranca-de-redes`, `c:nat-internet-gateway` |
| P3 · Exp. 03 | `route-53-dns-failover` | Amazon Route 53 · Resolução DNS, Cache TTL e Failover | 2 sequências · 7 + 5 etapas | `s:route-53`, `f:conectividade-e-dns`, `f:multi-az-e-recuperacao`, `c:route-53-cloudfront-global-accelerator` |

### Rigor conceitual e salvaguardas técnicas

1. **Elastic Load Balancing (`elastic-load-balancing.js`):**
   - Demonstra que o ALB distribui requisições entre destinos saudáveis existentes e **não cria nem encerra instâncias EC2**.
   - Distingue estado da instância (`running`) da saúde da aplicação no Target Group (`healthy` / `unhealthy`), ressalta que a detecção depende de verificações consecutivas e mantém ao menos um destino saudável no cenário principal.
   - Documenta explicitamente o comportamento excepcional de **fail-open** quando todos os destinos de um Target Group falham simultaneamente.
   - Referências: [Health checks para Target Groups do ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) · [Como funciona o ELB](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)
2. **Amazon EC2 Auto Scaling (`ec2-auto-scaling.js`):**
   - Apresenta `Mínima: 3`, `Desejada: 3` e `Máxima: 5` como valores didáticos ilustrativos.
   - Evidencia a diferença entre **capacidade desejada** e **instâncias efetivamente disponíveis (`InService`)** durante o provisionamento (`Pending` → `Inicializando` → `Verificando` → `InService`, sem chamar instâncias em criação de `OFFLINE` e sem enviar tráfego antes da aptidão).
   - No scale in, respeita o comportamento conceitual de `deregistration delay` (sem novas requisições para destinos em retirada) e impede combinações inconsistentes (`mínimo ≤ desejado ≤ máximo`).
   - Diferencia substituição de instância não saudável (autorrecuperação mantendo o desejado) de aumento de capacidade, além de resumir scaling dinâmico, programado e manual.
   - O diagrama coloca CloudWatch e o serviço EC2 Auto Scaling fora da VPC, com o ALB e a frota EC2 dentro. [CloudWatch e endpoints de VPC](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-and-interface-VPC.html), [EC2 Auto Scaling e endpoints de VPC](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-vpc-endpoints.html).
   - A normalização da demanda preserva o provisionamento em curso. Os health checks do Elastic Load Balancing são opcionais para a substituição de instâncias pelo grupo. O warmup afeta a consideração das métricas do grupo depois de entrar em `InService`. [Política target tracking](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html), [ciclo de vida](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-lifecycle.html), [health checks](https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html), [warmup](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html), [deregistration delay](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html).
3. **Amazon Route 53 (`route-53-dns-failover.js`):**
   - Separa visual e topologicamente o plano DNS (consulta pontilhada e resposta tracejada) do tráfego HTTP/HTTPS da aplicação (linha contínua direta entre navegador/cliente e ALB), deixando explícito que o **Route 53 não é proxy HTTP**.
   - Permite comparar consulta sem cache, consulta atendida por cache válido no resolvedor e expiração do TTL didático.
   - No failover ativo-passivo, os health checks antecedem a troca de resposta autoritativa. Uma nova consulta recebe o destino vigente e preserva os caches dos demais clientes até que seus TTLs expirem. A recuperação também preserva caches válidos.
   - Referências: [Tipos de failover DNS](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-types.html) · [Práticas recomendadas de DNS](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/best-practices-dns.html)
4. **Amazon VPC e Internet Gateway (`vpc-internet-gateway.js`):**
   - Utiliza blocos IP reservados para documentação (RFC 5737: `198.51.100.25`, `203.0.113.8`) e CIDR privado (`10.0.0.0/16`, `10.0.1.15`), declarando premissas para NACL e aplicação.
   - Exige a combinação completa de IGW anexado, rota `0.0.0.0/0 → IGW` (que define a sub-rede como pública), IPv4 público/Elastic IP e regra de entrada HTTPS no Security Group.
   - Mostra a ida e a volta pelo Internet Gateway, que mapeia os endereços IPv4. A tabela de rotas e o grupo de segurança aparecem como configurações de encaminhamento e filtragem.
   - Referência: [Internet Gateways na Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)
5. **NAT Gateway (`vpc-nat-gateway.js`):**
   - Declara explicitamente o recorte didático zonal (1 AZ) com **Public NAT Gateway** na sub-rede pública (sem apresentá-lo como arquitetura Multi-AZ de produção).
   - Exibe simultaneamente as tabelas de rotas das sub-redes pública e privada com destaque dinâmico da rota utilizada (`▶ Usada nesta etapa`).
   - Mostra a tradução progressiva de `10.0.2.25` → `10.0.1.10` → Elastic IP `198.51.100.42`, e as traduções de destino no retorno. A demonstração só entrega a resposta após o aluno enviar uma requisição ou chegar à etapa guiada que a envia. Uma tentativa externa é descartada no NAT quando a rede de entrada está configurada.
   - Referência: [NAT Gateways na Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html)

---

## 3. Operação, acessibilidade e carregamento

- O aluno inicia a reprodução explicitamente. Pausar congela o quadro e retomar continua dali. A última etapa encerra a reprodução. Ao retomar do fim, a sequência começa do início. Setas avançam ou voltam quando o foco está nos controles de etapas. Na região da topologia, preservam a rolagem.
- Em movimento reduzido, a reprodução contínua fica indisponível e as etapas manuais continuam acessíveis. A leitura estática descreve em texto o mesmo estado do cenário (etapa, resultado, componentes, conexões e medidores), permite reiniciar e traz uma ação explícita para voltar à simulação. O percurso guiado completo aparece quando não há previsão ativa. Com uma pergunta por testar, ele e a explicação ficam de fora. Com o “E se…?” ainda por fazer, o percurso fica recolhido, com aviso. Os estados possuem símbolo e texto além da cor. O leitor de tela recebe a etapa e a resposta dos controles. Os marcadores em movimento ficam ocultos da árvore de acessibilidade.
- A abertura focaliza o título. Ao fechar ou usar Escape, o foco volta ao acionador. As mudanças de etapa mantêm o foco e a posição da topologia. Alternar para a leitura estática e voltar mantém o botão focado na área visível. As respostas do cenário aparecem junto ao controle acionado. Os testes de reflow cobrem desktop, tablet, 430, 390, 360 e 320 px, inclusive fonte a 200% e viewport equivalente ao zoom de 400%. Os temas e as variantes Dark são exercitados à parte.
- A Biblioteca carrega a prévia leve. Ao abrir uma experiência, o navegador busca o motor reutilizável e somente o modelo solicitado. O agendador mantém no máximo um quadro pendente e cancela o trabalho ao pausar, ocultar a aba, desmontar ou navegar. [Medições locais](evidence/aws-interactive-animations-v1/medicoes.json).
- O laboratório mantém seu estado em memória. O conteúdo e os ícones são servidos pelo mesmo pacote estático. Os serviços são representados por modelos didáticos, com duração, carga e endereços ilustrativos.

Em telas estreitas, a topologia SVG usa uma região de rolagem horizontal focável. Os estados textuais e a leitura estática permanecem na largura da página. As demonstrações são simulações locais, com testes em dados sintéticos e sem avaliação de aprendizagem com alunos.

### Reinício e legibilidade do NAT Gateway

**Reiniciar** retorna à primeira etapa, no primeiro quadro e em pausa, preservando a sequência, a velocidade e a preferência de movimento. A confirmação aparece quando o reinício descartaria condições alteradas no cenário. **Manter configuração** e Escape fecham a confirmação e devolvem o foco a **Reiniciar**. Fora da confirmação, Escape fecha a demonstração.

No NAT Gateway, o inspetor usa a largura disponível para apresentar os endereços inteiros. As explicações que acompanham os IPs e as mensagens de resultado quebram entre palavras. Quando o resultado ocupa mais de uma tela, o controle acionado permanece visível e a região de status anuncia o feedback.

Em Chromium, com 320 × 844 px, tema Escuro e fonte raiz computada de 32 px, as sete etapas passaram de 15 fragmentações nas explicações e 62 no inspetor para zero. Nas 12 ações medidas por teclado e toque, as mensagens passaram de 44 fragmentações para zero. O foco ficou integralmente visível nas 12 ações (2 de 12 na base). As tabelas de rotas e as sete etapas da leitura estática continuam cobertas pelos testes. [Antes](evidence/aws-interactive-animations-v1/nat-feedback-320-antes.png) · [Depois](evidence/aws-interactive-animations-v1/nat-feedback-320-depois.png) · [Regressões de navegador](../tests/aws-animations-browser.mjs) · [Issue #78](https://github.com/alric-corp/escola-da-nuvem-portal/issues/78)

---

## 4. Contratos de componentes e coordenação entre operações (Handoff)

Para integração harmoniosa após a certificação da **Visual Learning Experience V4** (Claude Code OP 1) e das entregas minimalistas/editoriais das operações Codex:

### Contratos públicos exportados

1. **`frontend/aws-animations-catalog.js`**
   - `hasInteractiveAnimations(ref: string): boolean` — recebe referência canônica (`"s:ec2"`, `"f:vpc-e-rotas"`, `"c:nat-internet-gateway"`).
   - `animationsForReference(ref: string): Array<CatalogEntry>` — retorna os resumos relacionados sem duplicar implementações.
   - `renderInteractiveSection(ref: string): string` — renderiza a seção identificada pelo título `#aws-library-interactive` com os cartões compactos e botões `data-aws-anim-open="<id>"`.
2. **`frontend/pages/aws-animations.js`** (carregado sob demanda via `import("./pages/aws-animations.js")`)
   - `openInteractiveAnimation(triggerButton: HTMLButtonElement): Promise<MountedInstance | null>`
   - `unmountDisconnectedAnimations(): void` — chamado em `render()` no `app.js`.
   - `closeAllAnimations(): void` — chamado ao sair para página pública.
   - `activeTimelineCount(): number` — inspeção determinística para suítes de QA.

### Pontos mínimos de contato nos arquivos compartilhados

- `frontend/pages/aws-library.js`: inclusão opcional de `["interactive", "Explore como funciona"]` no índice (sem criar novo nível editorial) e chamada `${renderInteractiveSection(ref)}` logo após `section("architecture", ...)`.
- `frontend/pages/aws-fundamentals.js`: chamada `${renderInteractiveSection(ref)}` logo após `foundation-visual`.
- `frontend/pages/aws-comparisons.js`: chamada `${renderInteractiveSection(ref)}` logo após `#aws-compare-selection`.
- `frontend/app.js`: loader preguiçoso `libraryAnimations`, limpeza em `render()`/`publicPage()` e delegação do clique em `[data-aws-anim-open]`.
- `frontend/styles.css` e `scripts/build_frontend.py`: `@import url("./aws-animations.css");` e listagem explícita dos 13 novos arquivos em `FILES`.

### Roteiro de revisão independente (OP 1 / OP 3 / OP 5)

```sh
npm run openapi:check
npm test
npm run test:browser
node scripts/capture-interactive-animations.mjs
```
