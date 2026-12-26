# Well-Architected V2 — matriz editorial CLF-C02

A tarefa 1.2 do CLF-C02 pede identificar princípios de design da nuvem e reconhecer os seis pilares. A expansão pede que o aluno parta de um requisito, escolha uma mudança e explique qual resultado deve medir. Os números dos cenários são premissas ilustrativas. [Guia do exame](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html) · [Definições do Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html)

## O que o portal já ensina

| Ponto de entrada | Cobertura publicada | Lacuna que a V2 endereça |
| --- | --- | --- |
| [Fundamento `f:well-architected`](../frontend/data/aws-library/clf-c02/fundamentals/domain-1.js) e [cartões da #96](../frontend/data/aws-library/visual/concepts.js) | Seis pilares bilíngues, perguntas de revisão, exemplos e três pares próximos. A ficha distingue Framework de Well-Architected Tool. | Percorrer sistematicamente os princípios e observar o efeito de mudanças concretas na mesma carga. |
| [Seis decisões da #96](../frontend/data/aws-library/visual/decisions.js) | Processo de publicação, proteção de dados, servidor único, latência de vídeo, fatura por equipe e meta ambiental. Escolha de pilar com retorno após verificar. | Escolher a intervenção, comparar arquiteturas antes/depois e justificar também o que seria razoável sob outro requisito. |
| [Desafio #140 `clf-pilares-well-architected`](../frontend/data/aws-challenges/modules/well-architected.js) | Oito requisitos de loja. R6 aceita Custos e Sustentabilidade diante da mesma capacidade superdimensionada, com desempenho já suficiente. | Transferir a decisão a outras cargas, com limites quantitativos e efeitos secundários. |
| [Desafio de revisão de riscos](../frontend/data/aws-challenges/modules/risk-review.js) | Livraria com risco de AZ, banco, permissões, alarmes e capacidade ociosa. | Ensaiar o caminho da falha, separar recuperação de proteção e repetir o raciocínio com outra finalidade. |
| [Fluxos de serviço](../frontend/data/aws-library/visual/example-flows.js), [Fundamentos de infraestrutura](../frontend/data/aws-library/clf-c02/fundamentals/domain-3.js) e [Comparador](../frontend/aws-comparisons/index.js) | Partes reutilizáveis como ALB/EC2/RDS, CloudFront, AWS WAF, Systems Manager, redes, backup e restauração. | Explicitar o fluxo de dados, a ação de controle, o ponto de falha e a verificação no negócio. |
| [Aprendizagem integrada](aprendizagem-integrada-clf-c02.md) | Referências canônicas para ligar leitura e prática. | Apoiar o estudo contextual a partir de serviços e fundamentos existentes. |

As referências `f:well-architected`, `f:multi-az-e-recuperacao`, `f:auditoria-e-observabilidade`, `f:integracao-e-eventos`, `f:classes-do-s3` e `f:economia-da-nuvem` são pontos de aprofundamento. As seis decisões da V1 e as oito situações da #140 são a linha de base de originalidade. Os cenários A02, A04, A05 e B04 retomam temas dessa linha de base e acrescentam, respectivamente, a condição de reversão de esquema, o caminho sem desvio da borda, a perda de AZ com capacidade remanescente e a atribuição de custo compartilhado.

## Matriz de princípios de Cloud Workloads

O nome em inglês segue a edição de Cloud Workloads consultada em 26/12/2026. A coluna em português usa o nome publicado pela AWS quando corresponde ao princípio atual. O sinal † indica tradução editorial. A síntese explica a ideia em linguagem de estudo. As páginas em português ligadas pela #140 também podem trazer a edição anterior, com oito princípios operacionais e cinco de desempenho. Esta matriz acompanha a distribuição vigente em inglês, com sete e seis, respectivamente.

A última coluna relaciona cada princípio a todos os cenários que o aplicam. Os detalhes de configuração são exemplos para a tarefa 1.2. O objetivo é reconhecer qual resultado a decisão favorece.

### Excelência operacional · Operational excellence

| Código | Nome em português | Nome em inglês | Síntese editorial | Cobertura existente | Lacuna ou aplicação | Casos |
| --- | --- | --- | --- | --- | --- | --- |
| OP1 | Implemente observabilidade para insights acionáveis | Implement observability for actionable insights | Transformar observabilidade em sinais acionáveis | Pergunta-guia da #96 e `f:auditoria-e-observabilidade` | Taxa de sucesso por versão e responsável pelo alerta em A02 e C02. | A02, C02 |
| OP2 | Automatize com segurança onde possível | Safely automate where possible | Automatizar com controles de segurança operacional | Publicação da V1; ficha de Systems Manager | Runbook versionado com limites de execução e aprovação em A01. | A01 |
| OP3 | Faça alterações frequentes, pequenas e reversíveis | Make frequent, small, reversible changes | Entregar mudanças frequentes, pequenas e reversíveis | Decisão de publicação da #96 e R5 da #140 | Reversão segura depende de compatibilidade de esquema em A02. | A02, C01 |
| OP4 | Refine as operações com frequência † | Refine operations frequently | Revisar e atualizar procedimentos à medida que a carga evolui | Cartão de revisão de incidentes da #96 | Medir adoção e corrigir instruções em C01 e C02. | C01, C02 |
| OP5 | Preveja a falha | Anticipate failure | Ensaiar falhas para entender o risco e a resposta da equipe | Revisão de riscos da Livraria Ipê | Distinguir ensaio de equipe de teste de restauração em C02 e C06. | C02, C06 |
| OP6 | Aprenda com todos os eventos operacionais e métricas | Learn from all operational events and metrics | Usar eventos e métricas para aprender, inclusive quando tudo dá certo | Cartão de revisão da #96 | Comparar incidentes e recuperações bem-sucedidas em C02. | C02 |
| OP7 | Use serviços gerenciados | Use managed services | Adotar serviços gerenciados quando reduzem o trabalho de operação | Biblioteca de serviços | Medir redução de manutenção separadamente de tempo de resposta em B02 e C02. | B02, C02 |

[Princípios de excelência operacional da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html)

### Segurança · Security

| Código | Nome em português | Nome em inglês | Síntese editorial | Cobertura existente | Lacuna ou aplicação | Casos |
| --- | --- | --- | --- | --- | --- | --- |
| SEG1 | Implementar uma base sólida de identidade | Implement a strong identity foundation | Centralizar identidades e limitar cada função ao acesso necessário | Cartão da #96, R4 da #140 e `f:identidades-e-permissoes` | Acesso temporário de parceiro em conta e prefixo específicos em A03. | A03, C04 |
| SEG2 | Manter a rastreabilidade | Maintain traceability | Tornar ações e mudanças rastreáveis | V1 e `f:auditoria-e-observabilidade` | Distinguir eventos de dados, sessões de role e saúde do serviço em C03. | C03 |
| SEG3 | Aplicar segurança em todas as camadas | Apply security at all layers | Aplicar controles complementares em cada camada | Fichas de CloudFront, WAF, VPC e IAM | Separar resolução DNS, inspeção HTTP, origem restrita e rede privada em A04. | A04, C04, C10 |
| SEG4 | Automatizar as práticas recomendadas de segurança | Automate security best practices | Versionar e automatizar controles de segurança | Fundamento de permissões e ficha de AWS Config | Implantar e verificar controles específicos sem misturá-los com correção de disponibilidade em A03 e C04. | A03, C04 |
| SEG5 | Proteger dados em trânsito e em repouso | Protect data in transit and at rest | Proteger dados em trânsito e armazenados conforme a sensibilidade | V1 e fundamento de criptografia | Verificar TLS em cada salto pertinente e a proteção de armazenamento em A04. | A04 |
| SEG6 | Manter as pessoas afastadas dos dados | Keep people away from data | Reduzir o acesso humano direto a dados sensíveis | Decisão de dados da V1 | Ingestão limitada ao necessário e administração sem leitura ampla em A03 e C03. | A03, C03 |
| SEG7 | Preparar para eventos de segurança | Prepare for security events | Preparar investigação, contenção e resposta a incidentes de segurança | Fichas de CloudTrail e serviços de detecção | Identificar a sessão, conter acesso e preservar evidência em C03. | C03 |

[Princípios de segurança da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html)

### Confiabilidade · Reliability

| Código | Nome em português | Nome em inglês | Síntese editorial | Cobertura existente | Lacuna ou aplicação | Casos |
| --- | --- | --- | --- | --- | --- | --- |
| REL1 | Recuperar de falhas automaticamente | Automatically recover from failure | Detectar falhas e automatizar a recuperação pelo resultado da carga | Servidor único da #96 e banco R3 da #140 | Rastrear reconexão e capacidade sobrevivente em A05. | A05, C05 |
| REL2 | Teste os procedimentos de recuperação | Test recovery procedures | Testar a recuperação nas falhas que realmente importam | `f:multi-az-e-recuperacao` | Distinguir perda de AZ de exclusão lógica e medir tempo e ponto recuperados em A05 e C06. | A05, C04, C05, C06 |
| REL3 | Escale horizontalmente para aumentar a disponibilidade agregada da workload | Scale horizontally to increase aggregate workload availability | Distribuir capacidade para reduzir a dependência de uma unidade | Comparador de escala e revisão de riscos | Filas, consumidores em domínios de falha distintos e efeito no pedido confirmado em A06 e C05. | A05, A06, C05 |
| REL4 | Pare de tentar adivinhar a capacidade | Stop guessing capacity | Ajustar capacidade pela demanda observada, considerando limites | `f:elasticidade-e-resiliencia`, R2 da #140 | Separar saturação que impede conclusão de lentidão dentro de uma carga que continua funcionando em C07. | C07 |
| REL5 | Gerencie mudanças por meio de automação † | Manage change through automation | Aplicar mudanças de infraestrutura com automação rastreável | Publicação da #96 e fichas de CloudFormation e Systems Manager | Configuração reproduzível para reconstrução, com teste de recuperação em A01 e C06. | A01, A02, C01, C06 |

[Princípios de confiabilidade da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html)

### Eficiência de desempenho · Performance efficiency

| Código | Nome em português | Nome em inglês | Síntese editorial | Cobertura existente | Lacuna ou aplicação | Casos |
| --- | --- | --- | --- | --- | --- | --- |
| PERF1 | Use serviços gerenciados para reduzir a complexidade operacional † | Use managed services to reduce operational complexity | Usar ofertas gerenciadas adequadas à carga | Biblioteca de serviços | Comparar Lambda e Fargate com medidas e limites diferentes em B02. | B02 |
| PERF2 | Implante as cargas mais perto dos clientes † | Deploy workloads closer to your customers | Executar componentes perto de quem os usa quando isso atende ao requisito | Vídeos da V1 e R1 da #140 | Separar conteúdo cacheável, consultas dinâmicas e requisito regional em B01. | B01 |
| PERF3 | Crie arquiteturas escaláveis † | Build scalable architectures | Desenhar componentes que acompanham a demanda | `f:elasticidade-e-resiliencia` e R2 da #140 | Escalar etapas com perfis distintos em B02 e C07. | B02, C07 |
| PERF4 | Experimente com mais frequência | Experiment more often | Comparar configurações com experimentos repetíveis | Exemplo de latência e tipo de recurso no cartão da #96 | Medir p95, custo e qualidade sob a mesma amostra em C08. | C08 |
| PERF5 | Considere a solidariedade mecânica | Consider mechanical sympathy | Ajustar a tecnologia ao padrão real das operações | Fichas de computação, bancos e cache | Cache por objeto e escolha de memória apoiada pelo perfil em B01 e C08. | B01, C08 |
| PERF6 | Projete para mudanças e demanda variável † | Design for change and variable demand | Desacoplar para responder à variação e limitar a pressão entre componentes | `f:integracao-e-eventos` | Controlar concorrência para não saturar a etapa seguinte em B02 e C07. | B02, C07 |

[Princípios de eficiência de desempenho da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf-design-principles.html)

### Otimização de custos · Cost optimization

| Código | Nome em português | Nome em inglês | Síntese editorial | Cobertura existente | Lacuna ou aplicação | Casos |
| --- | --- | --- | --- | --- | --- | --- |
| CUS1 | Implemente o gerenciamento financeiro na nuvem | Implement Cloud Financial Management | Incluir gestão financeira nas rotinas e decisões de arquitetura | Cartão da #96, R7 da #140 e `f:economia-da-nuvem` | Definir responsável, base de alocação e comparação periódica em B04. | B04, C09 |
| CUS2 | Adote um modelo de consumo | Adopt a consumption model | Consumir capacidade conforme a necessidade | R6 da #140 e `f:elasticidade-e-resiliencia` | Distinguir hora desligada de cobrança residual em B03. | B03 |
| CUS3 | Meça os resultados de negócio em relação aos custos † | Measure business outcomes relative to costs | Medir custo pelo resultado de negócio | Custo por matrícula na #96 e por pedido na #140 | Contar resultados válidos e manter os mesmos critérios em B04 e C09. | B04, C08, C09, C10, C12 |
| CUS4 | Use serviços gerenciados e automação † | Use managed services and automation | Usar serviços gerenciados e automação quando melhoram o custo total | Biblioteca de serviços | Contabilizar a automação e o caminho de rede antes de comparar em B03 e C10. | B03, C10 |
| CUS5 | Implemente a alocação granular de custos † | Implement granular cost allocation | Atribuir gastos até o nível necessário para tomar decisões | Tags na #96 e R7 da #140 | Ratear o componente compartilhado e explicitar o que ainda não foi alocado em B04. | B04 |

[Princípios de otimização de custos da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-design-principles.html)

### Sustentabilidade · Sustainability

| Código | Nome em português | Nome em inglês | Síntese editorial | Cobertura existente | Lacuna ou aplicação | Casos |
| --- | --- | --- | --- | --- | --- | --- |
| SUS1 | Entenda seu impacto | Understand your impact | Medir o impacto atual e a intensidade por unidade útil | Meta ambiental da V1 e R8 da #140 | Declarar o que o indicador mede e o que ele não permite inferir em B05 e C11. | B05, C09, C11 |
| SUS2 | Defina metas de sustentabilidade | Establish sustainability goals | Estabelecer metas de sustentabilidade que continuem úteis com o crescimento | R8 da #140 | Preservar qualidade, unidade de trabalho e janela comparável em C11 e C12. | B06, C11, C12 |
| SUS3 | Maximize a utilização | Maximize utilization | Aumentar a utilização útil e eliminar trabalho ocioso | R6 da #140 e cartão da #96 | Evitar baixar conteúdo ou repetir processamento quando basta verificar o estado em B05 e C11. | B05, C11 |
| SUS4 | Antecipe e adote ofertas de hardware e software novas e mais eficientes | Anticipate and adopt new, more efficient hardware and software offerings | Avaliar ofertas mais eficientes de hardware e software | R8 da #140 | Validar compatibilidade e medir o recurso por unidade antes de migrar em C11 e C12. | C11, C12 |
| SUS5 | Alinhe a abordagem computacional à complexidade do problema † | Align computational approach to problem complexity | Usar a menor complexidade computacional que satisfaz o requisito | Exemplos gerais de redução de desperdício | Trocar leitura completa por metadados e escolher compressão compatível em B05 e C12. | B05, C12 |
| SUS6 | Minimize a pegada dos dados e do processamento deles † | Minimize the footprint of data and its processing | Minimizar a quantidade e a movimentação de dados ao longo do ciclo de vida | `f:classes-do-s3` e cartão da #96 | Reter por finalidade, separar arquivos protegidos e medir GB-dia em B06. | B06 |

[Princípios de sustentabilidade da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/sus-design-principles.html)

## Conceitos que se confundem

| Par | Pergunta para decidir | Erro recorrente | Cenários |
| --- | --- | --- | --- |
| Excelência operacional × Confiabilidade | O resultado procurado é uma mudança e resposta de equipe consistentes, ou a continuidade e a recuperação da função? | Chamar qualquer automação de confiabilidade, ou tratar rollback de deploy como failover em tempo de execução. | A01, A02, A05, C01, C02, C05, C06 |
| Segurança × Confiabilidade | O requisito é controlar quem acessa, altera ou apaga, ou voltar a funcionar com um estado correto depois da falha? | Confundir imutabilidade, cópia e restauração, ou segurança da borda com redundância da origem. | A03, A04, C03, C04, C06 |
| Eficiência de desempenho × Otimização de custos | Qual é o indicador de decisão, p95/volume por segundo ou valor gasto por unidade útil com o requisito atendido? | Escolher o recurso de menor tarifa por unidade sem medir a duração, ou pagar pelo mais rápido quando a carga já atende à meta. | B01, B02, B03, C07, C08, C09 |
| Otimização de custos × Sustentabilidade | O objetivo mede dinheiro, recursos consumidos ou os dois? | Tratar desconto como evidência ambiental, ou confundir um indicador de uso com emissão de carbono medida. | B03, B04, B05, B06, C09, C10, C11, C12 |
| Framework × Well-Architected Tool × AWS WAF | A tarefa pede orientação para revisar uma carga, registro dessa revisão ou inspeção de requisições web? | Ler WAF como se o firewall registrasse decisões da revisão de arquitetura. | A04 |
| Multi-AZ × réplica de leitura × backup | É preciso tolerar falha de AZ, distribuir leituras ou recuperar um estado anterior? | Usar o standby de uma instância RDS Multi-AZ para leitura, ou esperar que replicação desfaça uma exclusão lógica. | A05, C04, C06 |

## Como usar os cenários

Na atividade, mostre primeiro o título, o requisito, a arquitetura de partida e os rótulos das opções. A pessoa escolhe uma alternativa e verifica a decisão. Só então apresente o pilar, os princípios, o resultado da escolha, as justificativas e a arquitetura revisada. Os códigos e os agrupamentos por onda servem à edição.

A e B trazem doze roteiros para ilustração, dois por pilar. Cada roteiro tem fluxo de partida, fluxo revisado e medida de verificação. A descrição textual já transmite o caminho e as condições. A onda C usa doze casos de transferência. C05, C07, C09 e C11 usam intencionalmente o mesmo portal de acervo e variam a finalidade. Cada cenário tem três decisões, aceita as que satisfazem o requisito e explica o limite das demais. No C12, duas decisões passam pelos dois critérios.

## Onda A — operação, proteção e recuperação

### A01 — Corrigir configuração nos importadores de acervo

**Requisito.** Corrigir a mesma configuração em 60 importadores EC2 em até 30 minutos. Uma mudança que falhe em duas máquinas deve parar antes de alcançar o próximo lote. A importação continua nos demais nós.

**Partida.** Operador → sessão individual → alteração manual do agente em cada EC2. As instâncias pertencem a um grupo de Auto Scaling cujo modelo de execução ainda traz a configuração antiga.

Qual decisão atende ao requisito?

- **A.** Executar o mesmo script em toda a frota ao mesmo tempo
- **B.** Usar um runbook versionado em lotes no Systems Manager Automation
- **C.** Substituir os importadores com o modelo atual do Auto Scaling

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Excelência operacional. **Princípios** OP2, REL5.

- **A.** Uniformizaria os comandos, mas uma configuração inválida se espalharia antes de a equipe poder avaliar o primeiro lote.
- **B.** Aceita. A equipe aprova lotes pequenos e inclui a verificação do agente como etapa do runbook. Com um erro tolerado, a segunda falha impede novas execuções. As já iniciadas terminam. Antes de liberar outro lote, conferir o total acumulado e o tempo. Atualizar também o modelo para as futuras substituições.
- **C.** Confiabilidade se beneficia da reposição de nós com falha, mas cada substituto recebe a configuração antiga. Uma atualização por etapas com um modelo corrigido seria outra solução.

**Depois.** Operador → aprovação → Automation → lote de EC2 → verificação → próximo lote ou interrupção. Medir o tempo, o número de importadores verificados e a parada sob erro simulado. [Systems Manager Automation](https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-scale-controls.html) · [Atualização de instâncias](https://docs.aws.amazon.com/autoscaling/ec2/userguide/asg-instance-refresh.html)

</details>

### A02 — Uma nova versão da API de reservas

**Requisito.** Publicar um campo opcional sem interromper clientes antigos e poder voltar à revisão anterior em até cinco minutos se crescer a taxa de reservas rejeitadas.

**Partida.** Clientes → Application Load Balancer (ALB) → API no Amazon ECS → banco de reservas. Hoje o pipeline troca toda a versão e o esquema no mesmo passo.

Qual decisão atende ao requisito?

- **A.** Manter o esquema compatível e enviar parte do tráfego à nova versão
- **B.** Ampliar o número de tarefas da nova versão antes de trocar todo o tráfego
- **C.** Trocar versão e esquema juntos e usar o rollback da aplicação

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Excelência operacional. **Princípios** OP1, OP3, REL5.

- **A.** Aceita. A versão antiga continua lendo os registros. O ECS permite implantação gradual nativa ou via CodeDeploy. Configure a reversão em resposta ao alarme do CloudWatch. O ensaio deve cronometrar a reversão e confirmar reservas válidas.
- **B.** A capacidade adicional absorve demanda, mas uma incompatibilidade permanece em todas as tarefas da revisão nova.
- **C.** Voltar o código não desfaz a mudança nos dados. A versão anterior pode deixar de ler registros transformados de modo incompatível.

**Depois.** Esquema compatível no banco. ALB → dois grupos de destino no ECS, com uma fração do tráfego na nova versão. O alarme de reservas rejeitadas orienta a reversão antes de ampliar o tráfego. Reduzir a área afetada também apoia Confiabilidade. [Implantação canário no ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/canary-deployment.html) · [Implantações azul/verde no ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-bluegreen.html)

</details>

### A03 — Arquivos enviados por um parceiro

**Requisito.** Um parceiro deve enviar arquivos ao prefixo de importação de produção. O parceiro não pode ler os objetos importados nem alcançar os recursos de prática. Validar as três ações em um roteiro de teste.

**Partida.** Chave de longa duração compartilhada → conta com produção e prática → bucket de importação. A chave permite ler e gravar objetos e acessar recursos de prática.

Qual decisão atende ao requisito?

- **A.** Criar duas pastas no mesmo bucket e manter a chave do parceiro
- **B.** Replicar os dados para outra Região e trocar a chave a cada 90 dias
- **C.** Separar as contas e criar uma role que só grava no prefixo aprovado

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Segurança. **Princípios** SEG1, SEG4, SEG6.

- **A.** Organiza objetos, mas a capacidade de ler ou gravar continua dependendo das permissões. O nome da pasta não isola a conta.
- **B.** A rotação encurta a vida de uma chave vazada e a cópia pode ajudar na recuperação. A identidade continua podendo ler os objetos e acessar a prática.
- **C.** Aceita. O AWS STS fornece credenciais temporárias para a sessão. A política de confiança determina quem pode assumir a role e a de permissões limita suas ações. Desativar a chave anterior, versionar as políticas e automatizar a verificação de acesso na implantação. O teste confirma a gravação autorizada e a recusa de leitura e acesso à prática.

**Depois.** Identidade aprovada → STS → role de importação em produção → prefixo autorizado do S3. A conta de prática tem identidades e recursos próprios. Separar ambientes também reduz efeitos de mudanças operacionais. [Roles do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html)

</details>

### A04 — Tráfego do portal de inscrições

**Requisito.** Inspecionar as requisições web antes da aplicação e impedir acesso direto ao ALB fora da distribuição autorizada. O banco deve receber tráfego apenas da aplicação. Exigir HTTPS nos trechos web, conexão criptografada com o banco e criptografia em repouso.

**Partida.** O DNS resolve o nome do portal. Cliente → ALB público → aplicação → banco. Hoje qualquer cliente pode acessar o balanceador diretamente.

Qual decisão atende ao requisito?

- **A.** Usar Route 53, CloudFront com AWS WAF e acesso restrito ao ALB
- **B.** Usar verificações de integridade do Route 53 para filtrar o tráfego web
- **C.** Revisar a exposição do ALB e registrar o risco no Well-Architected Tool

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Segurança. **Princípios** SEG3, SEG5.

- **A.** Aceita. DNS responde à consulta de nome. O navegador usa HTTPS com CloudFront, que aplica a ACL web e encaminha ao ALB por um caminho permitido. O ALB pode ficar privado com uma origem de VPC do CloudFront. Se for público, aceite só requisições com um cabeçalho secreto da distribuição, via HTTPS. Restrinja o banco à aplicação e use criptografia em trânsito e em repouso.
- **B.** Elas ajudam a decidir para onde resolver um nome em alguns desenhos. A inspeção do tráfego HTTP e o bloqueio direto da origem continuam sem controle.
- **C.** O Tool organiza o diagnóstico e as ações da revisão. AWS WAF é o serviço de inspeção HTTP. O registro não configura a borda.

**Depois.** Consulta DNS ao Route 53. Fluxo HTTPS separado, cliente → CloudFront com AWS WAF → ALB de origem restrita → aplicação privada → banco privado. Verificar a rota autorizada e a recusa da conexão direta. Avaliar disponibilidade da origem separadamente. [CloudFront e AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/cloudfront-waf-use-cases.html) · [Restrição de acesso ao balanceador](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html)

</details>

### A05 — Receber comprovantes após perder uma AZ

**Requisito.** Durante um ensaio de perda de AZ, voltar a confirmar gravações dentro de cinco minutos e reconciliar os comprovantes já confirmados. A capacidade que restar após a falha precisa atender à carga.

**Partida.** Cliente → ALB → EC2 concentradas em uma AZ → instância RDS em uma AZ.

Qual decisão atende ao requisito?

- **A.** Usar instâncias EC2 maiores na mesma AZ e aumentar a frequência dos backups
- **B.** Manter duas AZs, cada uma pronta para toda a carga, e usar RDS Multi-AZ
- **C.** Encaminhar o tráfego para uma réplica de leitura quando o escritor falhar

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Confiabilidade. **Princípios** REL1, REL2, REL3.

- **A.** Há mais capacidade em condições normais e pontos adicionais de restauração, mas toda a camada de aplicação ainda perde a mesma AZ.
- **B.** Aceita para testar. O ALB envia tráfego a destinos saudáveis. A replicação síncrona para o standby preserva as gravações confirmadas ao perder uma AZ. A troca do banco costuma levar de 60 a 120 segundos e pode demorar mais. A aplicação precisa se reconectar pelo endpoint do banco. Gravações devem ser repetíveis sem duplicar comprovantes. Cada zona já deve sustentar a carga prevista sozinha. Se o pico exige dez instâncias EC2, mantenha dez prontas em cada zona. Com cinco em cada, restariam apenas cinco após a falha. No ensaio sob carga de pico, interrompa uma zona por vez, cronometre a retomada das gravações e reconcilie os comprovantes.
- **C.** A réplica melhora o caminho de leitura. Para assumir gravações exige uma estratégia de promoção e roteamento, além de verificar atraso. Isso não resolve a perda da camada de aplicação na mesma AZ.

**Depois.** ALB → grupo de Auto Scaling com capacidade para toda a carga em cada AZ → instância de banco ativa e standby do RDS em AZs distintas. Durante a falha, tráfego nos destinos saudáveis e reconexão ao banco. O standby de uma implantação Multi-AZ de instância não atende consultas. O prazo deve ser medido. A redundância acrescenta custo. [Capacidade pronta antes da falha](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel11-bp05.html) · [Auto Scaling com balanceador](https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html) · [RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html) · [Tempo de failover](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html)

</details>

### A06 — Perder um trabalhador sem perder um lote

**Requisito.** Processar todos os arquivos elegíveis de um lote mesmo se um trabalhador desaparecer. A marcação de arquivo concluído não pode se duplicar por causa de uma tentativa repetida.

**Partida.** Produtor → diretório local em uma EC2 grande → processamento e saída local.

Qual decisão atende ao requisito?

- **A.** Aumentar o tamanho da instância EC2 e a capacidade do disco local
- **B.** Dividir os arquivos locais entre dois processos na mesma máquina
- **C.** Usar entrada no S3, fila SQS e trabalhadores em AZs distintas

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Confiabilidade. **Princípios** REL3.

- **A.** Pode terminar o lote saudável mais depressa. A capacidade e o trabalho em andamento continuam concentrados na máquina que pode falhar.
- **B.** Cria paralelismo de processo. A perda do equipamento ainda interrompe as duas cópias, e o controle de repetição continua ausente.
- **C.** Aceita. O trabalho em andamento volta a ser elegível após o tempo de invisibilidade se a mensagem não for excluída. O trabalhador grava o resultado de modo idempotente antes de excluir a mensagem da fila. Teste a perda no meio da execução e confira a saída única por arquivo.

**Depois.** Produtor → S3 → notificação de criação → fila SQS padrão → trabalhadores sem estado em duas AZs → bucket de saída. Usar uma chave por arquivo e gravação condicional para impedir um segundo resultado. Excluir a mensagem só depois de verificar a saída. Monitorar mensagens antigas e reconciliar entradas e saídas. A escala horizontal também pode aumentar a vazão. [Notificações do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html) · [Tempo de invisibilidade do SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

</details>

## Onda B — desempenho, custo e recursos

### B01 — Arquivos públicos e agenda privada

**Requisito.** Reduzir o p95 de abertura de manuais públicos de 950 ms para até 300 ms em duas áreas geográficas. As respostas da agenda privada seguem sem cache compartilhado e os dados transacionais ficam na Região aprovada.

**Partida.** Navegador → serviço regional único → manuais versionados e consultas autenticadas ao banco.

Qual decisão atende ao requisito?

- **A.** Usar a mesma chave de cache compartilhado para todas as rotas da aplicação
- **B.** Separar rotas e usar cache de borda para os manuais versionados
- **C.** Replicar a aplicação e os dados transacionais em outra Região AWS

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Eficiência de desempenho. **Princípios** PERF2, PERF5.

- **A.** Pode reduzir a latência de respostas repetidas, mas arrisca servir uma resposta privada a outro usuário e viola a restrição do caso.
- **B.** Aceita. O comportamento público do CloudFront usa o S3 como origem. O comportamento da agenda mantém a origem regional, sem cache compartilhado, e a validação separa p95 de acertos e erros de cache. Medir também as requisições à origem.
- **C.** A proximidade pode reduzir latência, mas o requisito mantém esses dados na Região aprovada. Também amplia a topologia sem resolver a separação entre público e autenticado.

**Depois.** Navegador → CloudFront → manual em cache ou S3. Caminho autenticado → serviço regional → banco regional. O tráfego evitado na origem pode alterar o custo. [Como funciona o CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html)

</details>

### B02 — Dois perfis de geração de mídia

**Requisito.** Publicar miniaturas em rajadas com p95 de 3 segundos e concluir renderizações indivisíveis de 2 horas até a manhã seguinte. Cada renderização deve terminar em uma única execução contínua. As entradas têm tamanhos conhecidos. Para o piloto, as filas separadas usam Amazon SQS padrão. O piloto mede tempo de fila e execução de ponta a ponta. Nos testes com a fila única, mesmo a maior frota permitida atingiu p95 de 7 segundos nas miniaturas.

**Partida.** Uma fila única → frota EC2 fixa → miniaturas curtas e renderizações longas disputam os mesmos trabalhadores.

Qual decisão atende ao requisito?

- **A.** Usar Lambda nas miniaturas e ECS em Fargate nas renderizações
- **B.** Usar filas distintas e uma invocação do Lambda por arquivo de mídia
- **C.** Ampliar a frota fixa até o limite autorizado e manter a fila única

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Eficiência de desempenho. **Princípios** PERF1, PERF3, PERF6, OP7.

- **A.** Aceita como desenho para o piloto. As miniaturas escalam separadamente e a fila longa usa tarefas compatíveis com sua duração. Configure lotes unitários na fila curta e meça a espera sob carga. Limites de concorrência protegem dependências. O teste mede partidas frias, capacidade de pico e prazo do lote.
- **B.** Uma única invocação de função de evento do Lambda com SQS admite até 30 minutos sob demanda e até 90 minutos em Lambda Managed Instances. Duas horas excedem ambos. Dividir o trabalho em etapas mudaria a premissa.
- **C.** Capacidade adicional reduz espera em alguns picos. A fila continua misturando prioridades e a configuração pode ficar ociosa fora do pico. Na maior configuração autorizada, o piloto com fila única já excedeu o p95 exigido.

**Depois.** Entrada → fila de miniaturas → Lambda → saída curta. Entrada → fila de renderização → tarefa ECS em Fargate por arquivo → saída após 2 horas. Ajustar a visibilidade das mensagens à duração do trabalho. A separação pode reduzir manutenção e muda a composição do custo. [Limite por invocação](https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html) · [Cotas do Lambda](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) · [ECS em Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html)

</details>

### B03 — Um laboratório usado só em horário comercial

**Requisito.** Minimizar o custo semanal. O ambiente de testes precisa estar pronto das 08h às 18h nos dias úteis e preservar volumes. Em uma semana ilustrativa, 168 horas de computação custam 168 unidades e o armazenamento custa 30. A melhor proposta para uso contínuo cobra 125 unidades semanais de computação. O estado está no volume raiz, excluído no encerramento. A janela de partida leva mais duas horas por semana. Não há compromisso pré-pago nem IPv4 público no exemplo.

**Partida.** EC2 On-Demand com EBS → execução contínua durante 168 horas.

Qual decisão atende ao requisito?

- **A.** Encerrar (terminate) as EC2 ao fim do dia e recriá-las de manhã
- **B.** Parar (stop) e iniciar as EC2 por horário, com margem na partida
- **C.** Manter a frota ligada e contratar um desconto para uso contínuo

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Otimização de custos. **Princípios** CUS2, CUS4.

- **A.** Ao encerrar, o volume raiz deste laboratório é excluído. Preservar o estado é requisito.
- **B.** Aceita. Com 52 horas ligadas, incluindo a margem de partida, o exemplo passa de 198 para 82 unidades antes de outros encargos. O EBS permanece cobrado. Em outra conta, outros recursos e compromissos podem acrescentar custos residuais.
- **C.** Pode baixar a tarifa de uso elegível, mas assume demanda contínua quando o ambiente tem uma janela curta. Compare a obrigação contínua com o uso previsto. Com armazenamento, a proposta soma 155 unidades semanais.

**Depois.** Agendamento → iniciar ou parar EC2 → verificação antes do horário → EBS preservado. Conferir horas de computação cobradas e itens residuais. Menos horas ativas é um indicador de uso, sem estimativa de emissão. [Parar recursos EC2 ociosos](https://docs.aws.amazon.com/cost-management/latest/userguide/coh-stop-idle-resources.html)

</details>

### B04 — Duas equipes em um serviço compartilhado

**Requisito.** Duas equipes compartilham tarefas de processamento. Reconcilie o gasto total do mês e compare custo por mil documentos validados. Tentativas repetidas aumentam o gasto e não aumentam o número de documentos válidos.

**Partida.** Duas filas → serviço ECS compartilhado → uma fatura sem atribuição de tarefas. Cada documento tem equipe e identificador conhecidos. A aplicação mede o tempo de processamento por equipe, inclusive nas repetições.

Qual decisão atende ao requisito?

- **A.** Usar tags nos custos exclusivos e ratear o compartilhado pelo uso medido
- **B.** Marcar o cluster com a tag da equipe responsável por operar o serviço
- **C.** Ratear os gastos em partes iguais e contar cada chamada como entrega

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Otimização de custos. **Princípios** CUS1, CUS3, CUS5.

- **A.** Aceita. Ative as tags de alocação dos recursos exclusivos. Rateie o processamento comum pela fração do tempo consumida por cada equipe. Confira se os custos diretos, rateados e sem atribuição somam o total da fatura. Para cada equipe, divida seu custo direto mais sua parcela comum pelo número de documentos únicos aprovados e multiplique por 1.000.
- **B.** A tag identifica quem opera o cluster ECS. O cluster não propaga essa tag às tarefas. Essa marcação isolada não mede quanto cada equipe consome do serviço compartilhado.
- **C.** É simples, mas equipes com perfis diferentes recebem o mesmo gasto e duplicatas inflam o resultado. O indicador pode parecer melhorar quando há mais reprocessamento.

**Depois.** Custos exclusivos e uso compartilhado → relatório reconciliado → custo por mil documentos válidos → revisão mensal. O denominador também serve de base para medir recursos por resultado em Sustentabilidade. [Tags no Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-using-tags.html) · [Alocação de custos por uso compartilhado](https://docs.aws.amazon.com/cur/latest/userguide/split-cost-allocation-data.html)

</details>

### B05 — Consulta de documentos recém-publicados

**Requisito.** Conferir existência, tamanho e versão de PDFs recém-publicados. No mesmo conjunto de chaves e permissões, transferir pelo menos 95% menos bytes entre Lambda e S3 por verificação. No piloto, cada PDF tem 3 MiB em média e a resposta de metadados ocupa até 8 KiB. Comprimir os PDFs antes da transferência reduziu os bytes em 12% no teste. O corpo do PDF não é exibido.

**Partida.** Interface → Lambda → `GetObject` no S3 → resposta descartando o corpo do PDF.

Qual decisão atende ao requisito?

- **A.** Comprimir os PDFs antes da transferência
- **B.** Consultar o inventário diário do bucket
- **C.** Usar `HeadObject` com a chave e a versão

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Sustentabilidade. **Princípios** SUS1, SUS3, SUS5.

- **A.** Pode reduzir bytes do arquivo, mas ainda processa o corpo desnecessariamente. A amostra dada reduziu 12%, abaixo do requisito.
- **B.** Reduz buscas interativas, mas a consulta precisa refletir publicações recentes. Um relatório diário tem outra janela de atualização.
- **C.** Aceita. A consulta retorna metadados sem corpo. Compare acertos, erros e payload no mesmo conjunto de entradas. Um 403 não prova ausência do objeto.

**Depois.** Interface → Lambda → metadados da versão no S3 → resposta curta. Bytes medem tráfego evitado no recorte. CPU, gasto e emissão exigem medidas próprias. [HeadObject no S3](https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html)

</details>

### B06 — Arquivos de trabalho e resultados finais

**Requisito.** Eliminar intermediários após 30 dias sem apagar resultados finais de retenção obrigatória. A equipe quer reduzir GB-dia e cópias de intermediários, preservando a rastreabilidade.

**Partida.** Lote → S3 com intermediários e resultados no mesmo caminho → réplica de toda a entrada.

Qual decisão atende ao requisito?

- **A.** Separar os prefixos e expirar os intermediários elegíveis
- **B.** Migrar os objetos para uma classe mais barata por tempo indeterminado
- **C.** Configurar uma regra de expiração de 30 dias para todo o bucket

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Sustentabilidade. **Princípios** SUS2, SUS6.

- **A.** Aceita. Revisar regras de ciclo de vida, versões, réplicas e retenção protegida antes de ativar. Executar o processamento perto da origem quando a residência e a disponibilidade exigidas permitirem. Medir GB-dia e transferência por saída válida.
- **B.** Pode mudar a fatura e a recuperação. Os arquivos sem finalidade continuam nas cópias e no armazenamento.
- **C.** Reduz armazenamento de forma ampla, mas elimina resultados com obrigação de retenção.

**Depois.** Entrada → área intermediária com expiração elegível → processamento → área final protegida com retenção própria. O ganho medido é de recursos e não depende de prometer redução de carbono. [Gerenciamento do ciclo de vida no S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html)

</details>

## Onda C — decisões entre pilares

### C01 — Uma nova revisão dos consumidores de acervo

**Requisito.** Toda revisão do consumidor de acervo deve passar por uma execução de ensaio com amostra conhecida e ter operador e etapa de reversão identificados. O failover em tempo de execução já atende ao objetivo de recuperação.

**Partida.** Pipeline → atualização manual de consumidores ECS → SQS com documentos aguardando. Há redundância, mas cada pessoa publica de um modo.

Qual decisão atende ao requisito?

- **A.** Disponibilizar a mesma versão dos consumidores em uma terceira AZ
- **B.** Aumentar a retenção de mensagens para permitir recuperação posterior
- **C.** Versionar o procedimento e testar a mesma amostra no pipeline

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Excelência operacional. **Princípios** OP3, OP4, REL5.

- **A.** A redundância atende à Confiabilidade. Muda o domínio de falha e pode contribuir para continuidade. A mudança de versão continua sem ensaio e sem evidência reproduzível.
- **B.** A retenção apoia Confiabilidade. Pode dar mais tempo para intervenção durante uma falha. Não impede uma revisão incompatível de consumir mensagens pela primeira vez.
- **C.** Aceita. Promover a revisão depois de comparar resultados e acionar uma reversão ensaiada se a verificação falhar. Medir revisões com ensaio e reversão registrados.

**Depois.** Pipeline → consumidor de ensaio → comparar a saída → aprovar promoção em produção. O processo melhora a operação e pode reduzir a incidência de falhas. [Excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html)

</details>

### C02 — Importações após uma falha no fornecedor

**Requisito.** No ensaio de indisponibilidade temporária de um fornecedor, cada alerta que afeta entregas deve apontar para uma equipe e uma primeira ação. A equipe deve comparar recuperações que deram certo com as atrasadas e atualizar a rotina.

**Partida.** Lambda e SQS → alarmes de CloudWatch distribuídos por serviço → canal compartilhado sem responsável definido.

Qual decisão atende ao requisito?

- **A.** Ampliar a capacidade para escoar a fila quando o fornecedor voltar
- **B.** Ligar entregas a alertas com plantão, procedimento e revisão do ensaio
- **C.** Criar alarmes de erros, duração e limitação por função no mesmo canal

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Excelência operacional. **Princípios** OP1, OP4, OP5, OP6, OP7.

- **A.** A escala favorece Eficiência de desempenho. Pode melhorar o tempo de drenagem. No momento do alerta, a equipe ainda não sabe quem investiga nem qual procedimento usar.
- **B.** Aceita. Registrar a primeira ação, o contexto e o resultado. Atualizar a rotina usando recuperações bem-sucedidas e atrasadas. Manter a instrumentação em serviços gerenciados quando suficiente.
- **C.** Gera sinais de infraestrutura. O volume de alarmes não prova se entregas falharam nem melhora a resposta sob a premissa.

**Depois.** Indicador de entregas → CloudWatch → equipe e rotina → ensaio → atualização versionada. O impacto secundário é responder mais cedo a falhas. [Excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html)

</details>

### C03 — Atribuir a leitura de uma exportação sensível

**Requisito.** A auditoria precisa atribuir cada leitura do prefixo de exportação a uma sessão autorizada. Durante um ensaio de acesso indevido, a equipe deve localizar a sessão, preservar a trilha e conter a permissão sem tornar o arquivo público.

**Partida.** Role administrativa compartilhada → S3 → trilha de CloudTrail que só coleta eventos de gerenciamento.

Qual decisão atende ao requisito?

- **A.** Alarmar erros de acesso no CloudWatch e manter a role compartilhada
- **B.** Manter eventos de gerenciamento e replicar os objetos em outra Região
- **C.** Registrar eventos de dados do CloudTrail com sessões identificáveis

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Segurança. **Princípios** SEG2, SEG6, SEG7.

- **A.** O alarme apoia Excelência operacional. Pode revelar degradação ou tentativas falhas. Não identifica com precisão todas as leituras de objetos bem-sucedidas nem resolve a atribuição por sessão.
- **B.** A replicação favorece Confiabilidade. A réplica pode apoiar recuperação. A trilha continua sem os eventos de dados necessários para a evidência pedida.
- **C.** Aceita. Filtrar o bucket e prefixo aplicáveis, proteger o destino dos registros e validar uma leitura controlada desde a identidade até seu evento. Definir o procedimento de contenção.

**Depois.** Identidade individual → sessão de role → leitura S3 → evento de dados → trilha de auditoria protegida. A telemetria apoia operação, e o volume de eventos afeta custo. [Eventos de dados do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html)

</details>

### C04 — Preservar cópias diante de exclusão indevida

**Requisito.** No prazo de retenção obrigatório, a role da aplicação e a role operacional de rotina não podem apagar as cópias de recuperação. O ensaio deve confirmar que as cópias seguem restauráveis ao pessoal autorizado.

**Partida.** Banco → backup programado → cofre que a mesma equipe administrativa também pode esvaziar.

Qual decisão atende ao requisito?

- **A.** Aplicar o AWS Backup Vault Lock e separar as permissões do cofre
- **B.** Fazer dois backups por dia no cofre atual com as mesmas permissões
- **C.** Configurar failover Multi-AZ no banco e manter a política do cofre

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Segurança. **Princípios** SEG1, SEG3, SEG4, REL2.

- **A.** Aceita para a proteção pedida. Validar previamente as regras do modo de bloqueio (governança ou conformidade), escopo e prazo, especialmente o período de carência do modo de conformidade. Versionar a política do cofre, separar a role de restauração da role de rotina e manter o ensaio de restauração.
- **B.** A frequência de cópia favorece Confiabilidade. Encurta o intervalo entre pontos de cópia, desde que sobrevivam. A mesma identidade continua capaz de apagá-los.
- **C.** O failover favorece Confiabilidade. Melhora a resposta a certas falhas de infraestrutura. As permissões do cofre continuam permitindo apagar os pontos de recuperação.

**Depois.** Carga → cofre com retenção verificada → acesso segregado → cópia sob teste de restauração. A proteção das cópias ajuda a recuperação, que ainda tem um ensaio próprio. [AWS Backup Vault Lock](https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html)

</details>

### C05 — O portal de acervo perde consumidores durante o lote

**Requisito.** O lote registra todos os documentos aceitos sem duplicar resultados confirmados mesmo com perda de uma tarefa. A fila já atende à meta de tempo em operação normal.

**Partida comum.** Acervo → S3 → notificação de criação → fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. Cada arquivo tem um identificador de resultado, e o tempo de invisibilidade foi dimensionado para o trabalho típico.

Qual decisão atende ao requisito?

- **A.** Excluir a mensagem da fila antes de gravar o manifesto
- **B.** Gravar o resultado idempotente antes de excluir a mensagem
- **C.** Negociar uma tarifa menor para os mesmos consumidores da fila

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Confiabilidade. **Princípios** REL1, REL2, REL3.

- **A.** Libera a mensagem mais cedo, mas uma queda antes da gravação pode deixar o arquivo sem manifesto e sem nova tentativa.
- **B.** Aceita. Se a tarefa cair antes de excluir a mensagem da fila, outra pode recebê-la. A gravação pelo identificador preserva o mesmo resultado. Verificar a contagem de manifestos únicos após a falha.
- **C.** A negociação atende à Otimização de custos. Pode reduzir o custo por documento, mas o momento da confirmação da mensagem permanece inseguro.

**Depois.** A mesma topologia, com gravação idempotente anterior à confirmação e repetição observável. Manter os controles de acesso inalterados. [Entrega de mensagens pelo SQS padrão](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html)

</details>

### C06 — Recuperar o estado antes de uma exclusão lógica

**Requisito.** Uma aplicação excluiu registros válidos e a alteração já está no banco. O negócio aceita perder até 15 minutos de dados e precisa retomar gravações em até uma hora no ensaio.

**Partida.** Aplicação → instância RDS Multi-AZ com backups automatizados e ponto restaurável cinco minutos antes da exclusão. A infraestrutura está saudável e a exclusão atingiu o estado ativo.

Qual decisão atende ao requisito?

- **A.** Provocar failover entre AZs para trocar de instância
- **B.** Restringir a permissão de exclusão da aplicação no banco
- **C.** Restaurar um ponto anterior em uma nova instância

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Confiabilidade. **Princípios** REL2, REL5, OP5.

- **A.** O failover mantém a aplicação disponível diante de certas falhas físicas. Na implantação Multi-AZ de instância, o standby já contém a exclusão confirmada pela replicação síncrona.
- **B.** O controle preventivo pertence à Segurança. Pode prevenir recorrência, mas não recupera o dado já perdido.
- **C.** Aceita. Identificar o ponto disponível, validar os dados restaurados, considerar gravações posteriores e trocar a aplicação com um procedimento aprovado. Versionar os parâmetros usados para reconstruir a instância de destino e medir a perda de dados e o tempo de retomada. A cobertura e o prazo dependem da configuração e do ensaio.

**Depois.** Backups do RDS → restauração isolada → conferência e reconciliação → troca controlada. A equipe também deve revisar o procedimento de recuperação. [Restauração do RDS para um ponto no tempo](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html)

</details>

### C07 — A fila continua correta, mas o p95 piorou

**Requisito.** A mesma carga de acervo já reprocessa falhas corretamente. Reduzir o p95 do tempo até a conclusão de 18 para 8 minutos durante rajadas. O armazenamento suporta a concorrência proposta no ensaio.

**Partida comum.** Acervo → S3 → notificação de criação → fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. O grupo de consumidores tem tamanho fixo.

Qual decisão atende ao requisito?

- **A.** Ajustar o número de tarefas pelo backlog da fila
- **B.** Aumentar o tempo de retenção das mensagens na fila
- **C.** Mudar a tarifa e preservar o tamanho da frota atual

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Eficiência de desempenho. **Princípios** PERF3, PERF6, REL4.

- **A.** Aceita. Usar um indicador de backlog por trabalhador ou idade das mensagens com limites de capacidade definidos. Validar partida de novas tarefas, p95 e proteção da dependência.
- **B.** A retenção dá margem de recuperação à Confiabilidade. Permite que tarefas esperem mais antes de expirar. Não aumenta a taxa com que os consumidores finalizam os arquivos no pico.
- **C.** A tarifa favorece Otimização de custos. Pode baratear a operação, mas não modifica o número de trabalhadores nem o p95 da rajada sob as premissas.

**Depois.** Sinais do backlog → ajuste de capacidade ECS → consumidores adicionais no pico → redução após a rajada. Repita as medições de custo e continuidade como limites. [Escalabilidade automática de serviço no ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html)

</details>

### C08 — Memória para gerar provas em PDF

**Requisito.** Gerar a mesma prova em PDF com p95 de até 600 ms e custo por mil provas sem aumento. O piloto usa o mesmo código, amostra e proporção de partidas frias e quentes.

**Partida.** API Gateway → Lambda de 512 MiB → S3. O perfil indica CPU de renderização. Resultados do piloto, 512 MiB em 1.250 ms e índice de custo 100, 1.024 MiB em 520 ms e 90, 2.048 MiB em 480 ms e 132.

Qual decisão atende ao requisito?

- **A.** Manter a função configurada com 512 MiB
- **B.** Configurar a função com 1.024 MiB
- **C.** Configurar a função com 2.048 MiB

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Eficiência de desempenho. **Princípios** PERF4, PERF5, CUS3.

- **A.** Otimização de custos exige medir o custo por resultado. Preserva a alocação atual, mas o p95 excede o limite. O custo medido por prova também não é o menor do piloto.
- **B.** Aceita. A configuração disponibiliza mais CPU e, na amostra, a duração menor compensou a memória maior no custo observado. Verificar p95, qualidade e custo após a mudança.
- **C.** Eficiência de desempenho melhora, mas o limite de Otimização de custos continua valendo. Atende ao prazo, mas o custo por mil resultados ultrapassa o teto.

**Depois.** API Gateway → versão testada do Lambda → S3. A melhor decisão satisfaz os dois limites medidos. [Memória e CPU no Lambda](https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html)

</details>

### C09 — Planejamento anual do acervo

**Requisito.** Reduzir em pelo menos 10% o custo amortizado por mil documentos válidos. A frota e as janelas de atendimento ficam fixas neste trimestre. Há um piso estável de uso elegível de Fargate previsto por pelo menos um ano. Incluindo a amortização do compromisso sobre esse piso e os demais gastos da carga, a projeção conservadora é de redução total de 14%.

**Partida comum.** Acervo → S3 → notificação de criação → fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. O uso atual está em On-Demand.

Qual decisão atende ao requisito?

- **A.** Reduzir o número de consumidores durante o turno da noite
- **B.** Diminuir a memória reservada para as tarefas no Fargate
- **C.** Modelar um Compute Savings Plan para o uso estável

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Otimização de custos. **Princípios** CUS1, CUS3, SUS1.

- **A.** Reduzir recursos ociosos também favorece Sustentabilidade. Pode economizar recursos e dinheiro, mas altera a frota no período com dimensionamento fixo e põe em risco a janela contratada.
- **B.** A mudança exige reavaliar Eficiência de desempenho. Poderia mudar consumo e custo. Quebra a restrição de capacidade e não há evidência de manutenção do desempenho.
- **C.** Aceita nas condições. Manter flexível a demanda incerta, medir utilização e custo amortizado por resultado. Um Savings Plan exige compromisso por um ou três anos. A projeção cobre um ano, com obrigação de pagamento mesmo se o uso cair.

**Depois.** Mesma topologia e alocação. Aplicar o compromisso financeiro à parcela elegível e revisar o custo por mil resultados, líquidos de repetição. A tarifa menor não mede a utilização física. [AWS Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html)

</details>

### C10 — Envio de laudos a dois destinos

**Requisito.** O serviço envia laudos a um bucket na mesma Região e faz chamadas a um terceiro pela internet. Remover a cobrança de processamento do NAT para os envios ao bucket, sem introduzir tarifa fixa de endpoint e mantendo a integração externa.

**Partida.** EC2 privada → NAT Gateway → S3 e terceiro.

Qual decisão atende ao requisito?

- **A.** Retirar o NAT e usar o endpoint do S3 para todas as chamadas
- **B.** Criar um gateway endpoint do S3 nas rotas da aplicação
- **C.** Criar um endpoint de interface para acesso ao S3 na VPC

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Otimização de custos. **Princípios** CUS3, CUS4, SEG3.

- **A.** Confiabilidade exige preservar o caminho até o terceiro. O endpoint atende o serviço específico. A chamada ao terceiro perde a rota de saída.
- **B.** Aceita. O tráfego ao S3 segue pelo endpoint sem custo adicional de endpoint gateway. O NAT fica para o terceiro. Conferir a política de endpoint e os custos remanescentes de NAT e S3.
- **C.** O acesso privado pode atender à Segurança. É útil em outros desenhos de acesso. Acrescenta cobrança horária e por processamento, e o requisito é evitar tarifa fixa.

**Depois.** EC2 → gateway endpoint → S3. EC2 → NAT → terceiro. Comparar o custo associado ao fluxo e testar a reconexão. [Endpoints gateway para S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html) · [Preços do NAT Gateway](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-pricing.html)

</details>

### C11 — Processamento de manifestos do acervo

**Requisito.** Reduzir os segundos de vCPU consumidos por manifesto válido sem aumentar falhas nem exceder o mesmo prazo. O lote de referência inclui arquivos repetidos e exige os mesmos resultados nas duas configurações.

**Partida comum.** Acervo → S3 → notificação de criação → fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. Atualmente, reentregas equivalentes podem repetir todo o trabalho.

Qual decisão atende ao requisito?

- **A.** Pular arquivos já processados e testar uma oferta mais eficiente
- **B.** Aplicar um desconto aos recursos da frota na configuração atual
- **C.** Reduzir pela metade o número de consumidores e manter o código

<details>
<summary>Após a tentativa</summary>

**Pilar principal** Sustentabilidade. **Princípios** SUS1, SUS2, SUS3, SUS4.

- **A.** Aceita. Usar uma chave que represente o arquivo e a versão do processamento, registrar concorrências e reduzir trabalho repetido. Estimar os segundos de vCPU a partir do uso observado ao longo do lote. Só adotar a configuração candidata depois de comparar o indicador e validar os mesmos resultados.
- **B.** O desconto favorece Otimização de custos. Pode baixar custo por manifesto. O indicador vCPU-segundos não muda apenas por uma tarifa menor.
- **C.** Reduzir a frota pode favorecer Otimização de custos, mas os consumidores restantes ainda repetem as operações. Menos tarefas simultâneas podem alongar o lote sem reduzir o uso de CPU por manifesto.

**Depois.** SQS → checagem da chave de resultado → processamento quando necessário → verificação de resultado único. Compare o recurso por unidade útil e contabilize o custo adicional da checagem. O indicador não representa diretamente energia ou emissões. [Medição e acompanhamento de sustentabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/sus01.html)

</details>

### C12 — Mesmo mapa com dois objetivos de igual peso

**Requisito.** Reduzir a média de bytes entregues por abertura de mapa público de 0,80 MiB para até 0,30 MiB e o custo total por mil aberturas para até 80% do atual. O conteúdo precisa ser equivalente e o piloto usa o mesmo conjunto representativo de clientes, inclusive os que precisam da versão sem compressão. Resultados em MiB por abertura e índice de custo por mil aberturas, para o mesmo conteúdo e público. JSON atual, 0,80 e 100. Compressão no CloudFront, 0,25 e 75. Compressão na origem, 0,29 e 76, incluindo a CPU extra. Desconto na frota, 0,80 e 78.

**Partida.** Cliente → CloudFront → ALB → ECS, com JSON sem compressão.

Escolha uma alternativa que atenda aos dois limites. Pode haver mais de uma.

- **A.** Comprimir no CloudFront os objetos elegíveis e verificar as variantes
- **B.** Comprimir na origem e servir as variantes compatíveis via CloudFront
- **C.** Negociar desconto para a frota ECS e manter o JSON sem compressão

<details>
<summary>Após a tentativa</summary>

**Pilares principais** Sustentabilidade e Otimização de custos. **Princípios** SUS2, SUS4, SUS5, CUS3.

- **A.** Aceita. O piloto mediu 0,25 MiB e índice de custo 75. Validar a adequação das chaves de cache e as respostas de fallback. A origem continua sem comprimir e CloudFront executa essa etapa.
- **B.** Aceita. O piloto mediu 0,29 MiB e custo 76, já contando a CPU da origem. O controle de variantes fica na aplicação. Ambos os limites são atingidos e a decisão pode considerar a manutenção posterior.
- **C.** A tarifa favorece Otimização de custos, mas a meta de Sustentabilidade exige reduzir bytes. Mesmo com redução de custo, a média de 0,80 MiB permanece e ultrapassa o limite de bytes.

**Depois.** Cliente → CloudFront com cache e compressão → origem, ou cliente → CloudFront com cache de variantes → origem com compressão. Comparar bytes por abertura e custo total no mesmo período. A compressão também usa computação e a redução de bytes não estima carbono. [Conteúdo comprimido via CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/ServingCompressedFiles.html)

</details>

## Termos usados nas decisões

- **Runbook** é uma sequência documentada ou automatizada de operações. **Rollback** é a reversão de uma mudança. O **esquema** define como os dados estão organizados e quais campos os programas conseguem usar.
- **Failover** transfere o trabalho para um recurso alternativo quando o principal falha. O **standby** é o recurso de espera.
- **Backlog** é o trabalho pendente na fila. No SQS, **confirmar** o processamento significa excluir a mensagem. Até lá, o tempo de invisibilidade limita por quanto tempo ela fica oculta após a leitura.
- **Role** é uma função do IAM assumida com credenciais temporárias. Uma **tag** é uma etiqueta com chave e valor que ajuda a organizar os recursos.
- **Cache de borda** guarda cópias de respostas em locais próximos dos usuários. Uma requisição compatível pode receber a cópia sem consultar novamente a origem.


- **p95** é o tempo em que 95% das operações observadas terminaram. Mantém-se a mesma amostra e a mesma janela ao comparar.
- **AZ** é Zona de Disponibilidade. Recursos na mesma AZ podem compartilhar uma falha. A redundância também depende de como o tráfego e os dados se recuperam.
- **Idempotência** permite repetir uma operação sem multiplicar seu efeito, como evitar um segundo manifesto para o mesmo arquivo e a mesma versão do processamento.
- **RTO** é o tempo-alvo para retomar a função. **RPO** é a perda de dados tolerada expressa em tempo. O ensaio mede o desempenho real frente aos alvos.
- **Segundos de vCPU** são uma medida de computação ao longo do tempo. É preciso dizer se o cálculo usa capacidade alocada ou uso observado.

## Critérios para revisão

- Conferir os 36 princípios com a edição Cloud Workloads vinculada. Os whitepapers de pilares podem usar listas atualizadas em momentos diferentes.
- Em cada decisão, verificar se a alternativa aceita satisfaz as premissas e se cada distrator traz uma consequência observável. C12 deve aceitar as duas alternativas aprovadas pelos dados do piloto.
- Na interface, só inserir pilar, princípios, resposta aceita, consequências e arquitetura revisada após verificar a tentativa. Isso inclui atributos acessíveis, ícones e textos alternativos. Durante exame ativo, preservar a guarda de pistas, inclusive em transições entre abas. Manter descrições textuais dos diagramas. A ficha existente e o Desafio #140 servem de regressão.
- Rever os números como premissas sintéticas, medir resultado de negócio separadamente de métricas técnicas e descrever a limitação de cada indicador ambiental.
