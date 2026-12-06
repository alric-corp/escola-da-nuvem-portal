# AWS Visual Learning · Interactive Animations V1 (ARGON OP 1)

As animações interativas da Biblioteca AWS foram implementadas para permitir ao aluno do **AWS re/Start** e candidato ao **AWS Certified Cloud Practitioner (CLF-C02)** observar, controlar e experimentar o comportamento dinâmico de serviços AWS ao longo do tempo — sem transformar o portal em simulador de infraestrutura nem comprometer o minimalismo da leitura.

- **Baseline de origem (`main` e release ativa):** `b16e8ab07b1c9d4e8e20f57987af26e4d5e0b5e0` (`b16e8ab07b1c-6019aa9e6eb2`)
- **Branch independente:** `feat/aws-interactive-learning-animations-v1`
- **Matriz de estados e transições:** [matriz-estados-animacoes-v1.tsv](matriz-estados-animacoes-v1.tsv)
- **Matriz de cobertura pedagógica:** [matriz-cobertura-pedagogica-animacoes-v1.tsv](matriz-cobertura-pedagogica-animacoes-v1.tsv)
- **Evidências visuais, gravações e medições:** [evidence/aws-interactive-animations-v1/](evidence/aws-interactive-animations-v1/README.md)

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
   - Referências: [Target tracking scaling policies](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html) · [Ciclo de vida no EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-lifecycle.html)
3. **Amazon Route 53 (`route-53-dns-failover.js`):**
   - Separa visual e topologicamente o plano DNS (consulta pontilhada e resposta tracejada) do tráfego HTTP/HTTPS da aplicação (linha contínua direta entre navegador/cliente e ALB), deixando explícito que o **Route 53 não é proxy HTTP**.
   - Permite comparar consulta sem cache, consulta atendida por cache válido no resolvedor e expiração do TTL didático.
   - Na sequência de failover ativo-passivo, demonstra por que a mudança não é instantânea para todos os clientes (intervalo dos Health Checks + registros retidos em cache até expirar o TTL).
   - Referências: [Tipos de failover DNS](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-types.html) · [Práticas recomendadas de DNS](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/best-practices-dns.html)
4. **Amazon VPC e Internet Gateway (`vpc-internet-gateway.js`):**
   - Utiliza blocos IP reservados para documentação (RFC 5737: `198.51.100.25`, `203.0.113.8`) e CIDR privado (`10.0.0.0/16`, `10.0.1.15`), declarando premissas para NACL e aplicação.
   - Exige a combinação completa de IGW anexado, rota `0.0.0.0/0 → IGW` (que define a sub-rede como pública), IPv4 público/Elastic IP e regra de entrada HTTPS no Security Group.
   - Destaca que o IGW não é firewall e que anexar um IGW à VPC não torna públicas todas as suas instâncias.
   - Referência: [Internet Gateways na Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)
5. **NAT Gateway (`vpc-nat-gateway.js`):**
   - Declara explicitamente o recorte didático zonal (1 AZ) com **Public NAT Gateway** na sub-rede pública (sem apresentá-lo como arquitetura Multi-AZ de produção).
   - Exibe simultaneamente as tabelas de rotas das sub-redes pública e privada com destaque dinâmico da rota utilizada (`▶ Usada nesta etapa`).
   - Mostra a tradução progressiva de `10.0.2.25` → `10.0.1.10` → Elastic IP `198.51.100.42`, o retorno legítimo da sessão iniciada internamente e o bloqueio de uma nova conexão externa não solicitada (`203.0.113.99`), diferenciando Public NAT de Private NAT e lembrando que NAT não substitui firewalls.
   - Referência: [NAT Gateways na Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html)

---

## 3. Acessibilidade, Responsividade, Performance e Persistência Zero

- **Acessibilidade:** operação completa por teclado, mouse e toque; alvos mínimos de `44 px`; retorno determinístico do foco ao fechar (`Fechar demonstração` ou `Escape`); estados nunca dependentes só de cor (sempre acompanhados de símbolo `● / ◐ / ↘ / ✕ / ○` e rótulo textual); suporte a `prefers-reduced-motion: reduce` com transições estáticas sem perda de conteúdo; região `aria-live="polite"` anunciando apenas mudanças discretas de etapa/estado (nunca quadros ou partículas); visualização estática tabular equivalente em todas as demonstrações.
- **Responsividade validada sem rolagem horizontal da página (`scrollWidth <= innerWidth + 1`):** Desktop (`1440 px`), Tablet (`768 px`), `430 px`, `390 px`, `360 px`, `320 px`, `320 px` com texto ampliado a `200%` e zoom de navegador a `400%` (WCAG 1.4.10 Reflow), nos temas **Claro**, **Escuro** e **Sistema**.
- **Performance e carregamento sob demanda (`medicoes.json`):**
  - Ao abrir o catálogo da Biblioteca ou uma ficha de serviço, **nenhum** módulo do motor (`aws-animations-machine.js`, `aws-animations-renderer.js`, etc.) nem dos modelos (`data/aws-library/animations/*.js`) é requisitado ou inicializado (`engineLoadedBeforeUserInteraction: false`).
  - Os 13 arquivos novos da funcionalidade somam `233,3 KB` brutos no pacote estático (`+2,7%` sobre o `dist`), carregados sob demanda por experiência aberta.
  - Fechar a demonstração, ocultar a aba ou navegar para outra rota encerra imediatamente `100%` dos timers (`activeTimelineCount() === 0`).
- **Persistência zero nesta V1:** nenhuma nova rota de API, nenhum registro em DynamoDB, nenhuma telemetria de aluno, nenhuma escrita em `localStorage`/`sessionStorage` e nenhuma alteração em metas, leituras concluídas, indicadores de domínio, bancos de questões ou agendamento de Flashcards.

---

## 4. Contratos de componentes e coordenação entre operações (Handoff)

Para integração harmoniosa após a certificação da **Visual Learning Experience V4** (Claude Code OP 1) e das entregas minimalistas/editoriais das operações Codex:

### Contratos públicos exportados

1. **`frontend/aws-animations-catalog.js`**
   - `hasInteractiveAnimations(ref: string): boolean` — recebe referência canônica (`"s:ec2"`, `"f:vpc-e-rotas"`, `"c:nat-internet-gateway"`).
   - `animationsForReference(ref: string): Array<CatalogEntry>` — retorna os resumos relacionados sem duplicar implementações.
   - `renderInteractiveSection(ref: string): string` — renderiza `<section id="aws-library-interactive">` com os cartões compactos e botões `data-aws-anim-open="<id>"`.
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

### Roteiro de revisão independente (OP 1 / OP 3 / OP 4)

```sh
npm run openapi:check
npm test
npm run test:browser
node scripts/capture-interactive-animations.mjs
```
