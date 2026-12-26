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

Sínteses editoriais em português das páginas consultadas em 26/12/2026. Os códigos servem para cruzar a matriz com os cenários. Cada linha identifica o ponto de partida e a lacuna ou aplicação da expansão.

### Excelência operacional · Operational excellence

| Código | Princípio | Cobertura existente | Lacuna ou aplicação |
| --- | --- | --- | --- |
| OP1 | Transformar observabilidade em sinais acionáveis | Pergunta-guia da #96 e `f:auditoria-e-observabilidade` | Taxa de sucesso por versão e responsável pelo alerta em A02 e C02. |
| OP2 | Automatizar com controles de segurança operacional | Publicação da V1; ficha de Systems Manager | Runbook versionado com limites de execução e aprovação em A01. |
| OP3 | Entregar mudanças frequentes, pequenas e reversíveis | Decisão de publicação da #96 e R5 da #140 | Reversão segura depende de compatibilidade de esquema em A02. |
| OP4 | Revisar e atualizar procedimentos à medida que a carga evolui | Cartão de revisão de incidentes da #96 | Medir adoção e corrigir instruções em C01 e C02. |
| OP5 | Ensaiar falhas para entender o risco e a resposta da equipe | Revisão de riscos da Livraria Ipê | Distinguir ensaio de equipe de teste de restauração em C02 e C06. |
| OP6 | Usar eventos e métricas para aprender, inclusive quando tudo dá certo | Cartão de revisão da #96 | Comparar incidentes e recuperações bem-sucedidas em C02. |
| OP7 | Adotar serviços gerenciados quando reduzem o trabalho de operação | Biblioteca de serviços | Medir redução de manutenção separadamente de tempo de resposta em B02 e C02. |

[Princípios de excelência operacional da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html)

### Segurança · Security

| Código | Princípio | Cobertura existente | Lacuna ou aplicação |
| --- | --- | --- | --- |
| SEG1 | Centralizar identidades e limitar cada função ao acesso necessário | Cartão da #96, R4 da #140 e `f:identidades-e-permissoes` | Acesso temporário de parceiro em conta e prefixo específicos em A03. |
| SEG2 | Tornar ações e mudanças rastreáveis | V1 e `f:auditoria-e-observabilidade` | Distinguir eventos de dados, sessões de role e saúde do serviço em C03. |
| SEG3 | Aplicar controles complementares em cada camada | Fichas de CloudFront, WAF, VPC e IAM | Separar resolução DNS, inspeção HTTP, origem restrita e rede privada em A04. |
| SEG4 | Versionar e automatizar controles de segurança | Fundamento de permissões e ficha de AWS Config | Implantar e verificar controles específicos sem misturá-los com correção de disponibilidade em A03 e C04. |
| SEG5 | Proteger dados em trânsito e armazenados conforme a sensibilidade | V1 e fundamento de criptografia | Verificar TLS em cada salto pertinente e a proteção de armazenamento em A04. |
| SEG6 | Reduzir o acesso humano direto a dados sensíveis | Decisão de dados da V1 | Ingestão limitada ao necessário e administração sem leitura ampla em A03 e C03. |
| SEG7 | Preparar investigação, contenção e resposta a incidentes de segurança | Fichas de CloudTrail e serviços de detecção | Identificar a sessão, conter acesso e preservar evidência em C03. |

[Princípios de segurança da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html)

### Confiabilidade · Reliability

| Código | Princípio | Cobertura existente | Lacuna ou aplicação |
| --- | --- | --- | --- |
| REL1 | Detectar falhas e automatizar a recuperação pelo resultado da carga | Servidor único da #96 e banco R3 da #140 | Rastrear reconexão e capacidade sobrevivente em A05. |
| REL2 | Testar a recuperação nas falhas que realmente importam | `f:multi-az-e-recuperacao` | Distinguir perda de AZ de exclusão lógica e medir tempo e ponto recuperados em A05 e C06. |
| REL3 | Distribuir capacidade para reduzir a dependência de uma unidade | Comparador de escala e revisão de riscos | Filas, consumidores em domínios de falha distintos e efeito no pedido confirmado em A06 e C05. |
| REL4 | Ajustar capacidade pela demanda observada, considerando limites | `f:elasticidade-e-resiliencia`, R2 da #140 | Separar saturação que impede conclusão de lentidão dentro de uma carga que continua funcionando em A06 e C07. |
| REL5 | Aplicar mudanças de infraestrutura com automação rastreável | Publicação da #96 e fichas de CloudFormation e Systems Manager | Configuração reproduzível para reconstrução, com teste de recuperação em A01 e C06. |

[Princípios de confiabilidade da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html)

### Eficiência de desempenho · Performance efficiency

| Código | Princípio | Cobertura existente | Lacuna ou aplicação |
| --- | --- | --- | --- |
| PERF1 | Usar ofertas gerenciadas adequadas à carga | Biblioteca de serviços | Comparar Lambda e Fargate com medidas e limites diferentes em B02. |
| PERF2 | Executar componentes perto de quem os usa quando isso atende ao requisito | Vídeos da V1 e R1 da #140 | Separar conteúdo cacheável, consultas dinâmicas e requisito regional em B01. |
| PERF3 | Desenhar componentes que acompanham a demanda | `f:elasticidade-e-resiliencia` e R2 da #140 | Escalar etapas com perfis distintos em B02 e C07. |
| PERF4 | Comparar configurações com experimentos repetíveis | Exemplo de latência e tipo de recurso no cartão da #96 | Medir p95, custo e qualidade sob a mesma amostra em C08. |
| PERF5 | Ajustar a tecnologia ao padrão real das operações | Fichas de computação, bancos e cache | Cache por objeto e escolha de memória apoiada pelo perfil em B01 e C08. |
| PERF6 | Desacoplar para responder à variação e limitar a pressão entre componentes | `f:integracao-e-eventos` | Controlar concorrência para não saturar a etapa seguinte em B02 e C07. |

[Princípios de eficiência de desempenho da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf-design-principles.html)

### Otimização de custos · Cost optimization

| Código | Princípio | Cobertura existente | Lacuna ou aplicação |
| --- | --- | --- | --- |
| CUS1 | Incluir gestão financeira nas rotinas e decisões de arquitetura | Cartão da #96, R7 da #140 e `f:economia-da-nuvem` | Definir responsável, base de alocação e comparação periódica em B04. |
| CUS2 | Consumir capacidade conforme a necessidade | R6 da #140 e `f:elasticidade-e-resiliencia` | Distinguir hora desligada de cobrança residual em B03. |
| CUS3 | Medir custo pelo resultado de negócio | Custo por matrícula na #96 e por pedido na #140 | Contar resultados válidos e manter os mesmos critérios em B04 e C09. |
| CUS4 | Usar serviços gerenciados e automação quando melhoram o custo total | Biblioteca de serviços | Contabilizar a automação e o caminho de rede antes de comparar em B03 e C10. |
| CUS5 | Atribuir gastos até o nível necessário para tomar decisões | Tags na #96 e R7 da #140 | Ratear o componente compartilhado e explicitar o que ainda não foi alocado em B04. |

[Princípios de otimização de custos da AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-design-principles.html)

### Sustentabilidade · Sustainability

| Código | Princípio | Cobertura existente | Lacuna ou aplicação |
| --- | --- | --- | --- |
| SUS1 | Medir o impacto atual e a intensidade por unidade útil | Meta ambiental da V1 e R8 da #140 | Declarar o que o indicador mede e o que ele não permite inferir em B05 e C11. |
| SUS2 | Estabelecer metas de sustentabilidade que continuem úteis com o crescimento | R8 da #140 | Preservar qualidade, unidade de trabalho e janela comparável em C11 e C12. |
| SUS3 | Aumentar a utilização útil e eliminar trabalho ocioso | R6 da #140 e cartão da #96 | Evitar baixar conteúdo ou repetir processamento quando basta verificar o estado em B05 e C11. |
| SUS4 | Avaliar ofertas mais eficientes de hardware e software | R8 da #140 | Validar compatibilidade e medir o recurso por unidade antes de migrar em C11 e C12. |
| SUS5 | Usar a menor complexidade computacional que satisfaz o requisito | Exemplos gerais de redução de desperdício | Trocar leitura completa por metadados e escolher compressão compatível em B05 e C12. |
| SUS6 | Minimizar a quantidade e a movimentação de dados ao longo do ciclo de vida | `f:classes-do-s3` e cartão da #96 | Reter por finalidade, separar arquivos protegidos e medir GB-dia em B06. |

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

A e B trazem doze roteiros para ilustração, dois por pilar. Cada roteiro tem fluxo de partida, fluxo revisado e medida de verificação. A descrição textual já transmite o caminho e as condições. A onda C usa doze casos de transferência. C05, C07, C09 e C11 usam intencionalmente o mesmo portal de acervo e variam a finalidade. A06 constrói a topologia tolerante a falhas. C05 ensaia o momento da confirmação em uma topologia que já é redundante. Cada cenário tem três decisões, aceita as que satisfazem o requisito e explica o limite das demais. No C12, duas decisões passam pelos dois critérios.

## Onda A — operação, proteção e recuperação

### A01 — Corrigir configuração nos importadores de acervo

**Pilar principal** Excelência operacional. **Princípios** OP2, OP4, REL5.

**Requisito.** Corrigir a mesma configuração em 60 importadores EC2 em até 30 minutos. Uma mudança que falhe em duas máquinas deve parar antes de alcançar o próximo lote. A importação continua nos demais nós.

**Partida.** Operador → sessão individual → alteração manual do agente em cada EC2.

- **A — Executar um script de uma vez em toda a frota.** Uniformizaria os comandos, mas uma configuração inválida se espalharia antes de a equipe poder avaliar o primeiro lote.
- **B — Usar um runbook versionado no Systems Manager Automation.** Aceita. Aprovam-se as etapas de produção, executa-se por grupos com limite de concorrência e de erros, e verifica-se o agente antes do lote seguinte. A equipe ganha repetibilidade e registro por execução, com menor exposição a erro operacional.
- **C — Deixar o Auto Scaling substituir os importadores.** A substituição ajuda a recuperar nós com falha. Se a configuração incorreta permanece no modelo ou o nó está saudável para o grupo, a mudança não é aplicada ou volta errada.

**Depois.** Operador → aprovação → Automation → lote de EC2 → verificação → próximo lote ou interrupção. Medir o tempo, o número de importadores verificados e a parada sob erro simulado. [Systems Manager Automation](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-automation.html)

### A02 — Reverter a atualização da API de reservas

**Pilar principal** Excelência operacional. **Princípios** OP1, OP3, REL5.

**Requisito.** Publicar um campo opcional sem interromper clientes antigos e poder voltar à revisão anterior em até cinco minutos se crescer a taxa de reservas rejeitadas.

**Partida.** Pipeline → troca integral da versão da API em ECS atrás do ALB → mudança de esquema feita no mesmo passo.

- **A — Entregar uma mudança compatível de esquema e enviar uma fração do tráfego à revisão nova.** Aceita. A versão antiga continua lendo os registros. CodeDeploy pode usar implantação gradual para ECS e alarmes de CloudWatch para reverter a revisão em caso de regressão. O ensaio deve cronometrar a reversão e confirmar reservas válidas.
- **B — Aumentar o número de tarefas da revisão nova antes da troca integral.** A capacidade adicional absorve demanda, mas uma incompatibilidade permanece em todas as tarefas da revisão nova.
- **C — Apagar o campo antigo no mesmo passo e confiar no rollback da aplicação.** A reversão do código deixa de ser segura se os dados foram transformados de modo incompatível. Uma restauração posterior tem prazo e risco de perda próprios.

**Depois.** Esquema compatível → CodeDeploy → grupos de destino do ALB → revisão antiga e pequena fração na nova → alarme de reservas rejeitadas → promover ou reverter. Reduzir a área afetada também apoia Confiabilidade. [Implantações azul/verde no ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-bluegreen.html)

### A03 — Credencial temporária do parceiro

**Pilar principal** Segurança. **Princípios** SEG1, SEG4, SEG6.

**Requisito.** Um parceiro deve enviar arquivos ao prefixo de importação de produção. Uma sessão do parceiro não pode ler os objetos importados nem acessar a conta de prática. Validar as três ações em um roteiro de teste.

**Partida.** Chave de longa duração compartilhada → conta com produção e prática → bucket de importação.

- **A — Criar duas pastas no mesmo bucket com a mesma credencial.** Organiza objetos, mas a capacidade de ler ou gravar continua dependendo das permissões. O nome da pasta não isola a conta.
- **B — Replicar os dados para outra Região e manter a credencial compartilhada.** Uma cópia ajuda em alguns cenários de disponibilidade. A identidade continua sem escopo por finalidade e as ações não ficam separadas por sessão.
- **C — Separar as contas e permitir uma role temporária limitada à gravação no prefixo aprovado.** Aceita. A política de confiança determina quem assume a role e a de permissões limita suas ações. Versionar as duas políticas e validar as ações esperadas antes de aplicá-las. O teste confirma a gravação autorizada e a recusa de leitura e acesso à prática.

**Depois.** Identidade aprovada → STS → role de importação em produção → prefixo autorizado do S3. A conta de prática tem identidades e recursos próprios. Separar ambientes também reduz efeitos de mudanças operacionais. [Roles do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html)

### A04 — A borda do portal de inscrições e a origem

**Pilar principal** Segurança. **Princípios** SEG3, SEG5.

**Requisito.** Inspecionar as requisições web antes da aplicação e impedir acesso direto ao ALB fora da distribuição autorizada. O banco deve receber tráfego apenas da aplicação.

**Partida.** DNS → endereço público do ALB → aplicação → banco. A origem está disponível por outro endereço.

- **A — Usar Route 53 para DNS, CloudFront com AWS WAF e uma origem restrita.** Aceita. DNS responde à consulta de nome. O navegador usa HTTPS com CloudFront, que aplica a ACL web e encaminha ao ALB por um caminho permitido. Usar uma origem privada compatível ou restringir e verificar a origem pública conforme as condições da AWS. As regras de rede deixam a aplicação alcançar o banco, e os saltos e o armazenamento recebem a proteção exigida.
- **B — Usar verificações de saúde do Route 53 para rejeitar requisições web indevidas.** Elas ajudam a decidir para onde resolver um nome em alguns desenhos. A inspeção do tráfego HTTP e o bloqueio direto da origem continuam sem controle.
- **C — Registrar a arquitetura no Well-Architected Tool e deixar o ALB aberto.** O Tool organiza o diagnóstico e as ações da revisão. AWS WAF é o serviço de inspeção HTTP. O registro não configura a borda.

**Depois.** Consulta DNS ao Route 53. Fluxo HTTPS separado, cliente → CloudFront com AWS WAF → ALB de origem restrita → aplicação privada → banco privado. Verificar a rota autorizada e a recusa da conexão direta. Avaliar disponibilidade da origem separadamente. [CloudFront e AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/cloudfront-waf-use-cases.html) · [Restrição de acesso ao balanceador](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html)

### A05 — Receber comprovantes após perder uma AZ

**Pilar principal** Confiabilidade. **Princípios** REL1, REL2.

**Requisito.** Durante um ensaio de perda de AZ, voltar a confirmar gravações dentro de cinco minutos e reconciliar os comprovantes já confirmados. Há capacidade dimensionada na AZ sobrevivente.

**Partida.** Cliente → ALB → EC2 concentradas em uma AZ → instância RDS em uma AZ.

- **A — Usar uma EC2 maior na mesma AZ e executar backups mais frequentes.** Há mais capacidade em condições normais e pontos adicionais de restauração, mas toda a camada de aplicação ainda perde a mesma AZ.
- **B — Distribuir o grupo de Auto Scaling por duas AZs e configurar RDS Multi-AZ.** Aceita para testar. O ALB mantém destinos saudáveis, o banco faz failover e a aplicação reconecta usando o endpoint do banco. Gravações devem ser repetíveis sem duplicar comprovantes. O exercício mede a interrupção e confirma se o prazo é cumprido.
- **C — Adicionar uma réplica de leitura e direcionar todo o tráfego para ela quando o escritor falhar.** A réplica melhora o caminho de leitura. Para assumir gravações exige uma estratégia de promoção e roteamento, além de verificar atraso. Isso não resolve a perda da camada de aplicação na mesma AZ.

**Depois.** ALB → grupo EC2 em AZ A e AZ B → instância de banco ativa e standby do RDS em AZs distintas. Durante a falha, tráfego nos destinos saudáveis e reconexão ao banco. O standby de uma implantação Multi-AZ de instância não atende consultas. O prazo deve ser medido. A redundância acrescenta custo. [Auto Scaling com balanceador](https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html) · [RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html)

### A06 — Perder um trabalhador sem perder um lote

**Pilar principal** Confiabilidade. **Princípios** REL3, REL4.

**Requisito.** Processar todos os arquivos elegíveis de um lote mesmo se um trabalhador desaparecer. A marcação de arquivo concluído não pode se duplicar por causa de uma tentativa repetida.

**Partida.** Produtor → diretório local em uma EC2 grande → processamento e saída local.

- **A — Aumentar mais a EC2 e o disco local.** Pode terminar o lote saudável mais depressa. A capacidade e o trabalho em andamento continuam concentrados na máquina que pode falhar.
- **B — Criar dois processos no mesmo host lendo o diretório local.** Cria paralelismo de processo. A perda do equipamento ainda interrompe as duas cópias, e o controle de repetição continua ausente.
- **C — Usar entrada durável, fila SQS e trabalhadores em AZs distintas.** Aceita. O trabalho em andamento volta a ser elegível após o tempo de invisibilidade se a mensagem não for excluída. O trabalhador grava o resultado de modo idempotente antes da confirmação. Teste a perda no meio da execução e confira a saída única por arquivo.

**Depois.** Produtor → S3 e SQS → trabalhadores sem estado em duas AZs → saída no S3 e confirmação. Dimensionar por demanda e monitorar mensagens antigas. A escala horizontal também pode aumentar a vazão. [Tempo de invisibilidade do SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

## Onda B — desempenho, custo e recursos

### B01 — Arquivos públicos e agenda privada

**Pilar principal** Eficiência de desempenho. **Princípios** PERF2, PERF5.

**Requisito.** Reduzir o p95 de abertura de manuais públicos de 950 ms para até 300 ms em duas regiões de clientes. As respostas da agenda privada seguem sem cache compartilhado e os dados transacionais ficam na Região aprovada.

**Partida.** Navegador → serviço regional único → manuais versionados e consultas autenticadas ao banco.

- **A — Habilitar cache compartilhado para toda a aplicação com a mesma chave.** Pode reduzir a latência de respostas repetidas, mas arrisca servir uma resposta privada a outro usuário e viola a restrição do caso.
- **B — Separar os caminhos e usar cache de borda para os objetos públicos versionados.** Aceita. O comportamento público do CloudFront usa o S3 como origem. O comportamento da agenda mantém a origem regional, sem cache compartilhado, e a validação separa p95 de acertos e erros de cache. Medir também as requisições à origem.
- **C — Replicar a pilha inteira em uma Região adicional com dados transacionais.** A proximidade pode reduzir latência, mas o requisito mantém esses dados na Região aprovada. Também amplia a topologia sem resolver a separação entre público e autenticado.

**Depois.** Navegador → CloudFront → manual em cache ou S3. Caminho autenticado → serviço regional → banco regional. O tráfego evitado na origem pode alterar o custo. [Como funciona o CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html)

### B02 — Dois perfis de geração de mídia

**Pilar principal** Eficiência de desempenho. **Princípios** PERF1, PERF3, PERF6, OP7.

**Requisito.** Publicar miniaturas em rajadas com p95 de 3 segundos e concluir renderizações de 25 minutos até a manhã seguinte. Cada etapa tem fila e tamanho de entrada conhecidos. O piloto mede tempo de fila e execução de ponta a ponta. Nos testes com a fila única, mesmo a maior frota permitida atingiu p95 de 7 segundos nas miniaturas.

**Partida.** Uma fila única → frota EC2 fixa → miniaturas curtas e renderizações longas disputam os mesmos trabalhadores.

- **A — Separar a fila curta para Lambda e usar trabalhadores ECS em Fargate para o processamento longo.** Aceita como desenho para o piloto. As miniaturas escalam separadamente e a fila longa usa tarefas compatíveis com sua duração. A fila curta entrega os trabalhos sem espera adicional para completar lotes. Limites de concorrência protegem dependências. O teste mede partidas frias, capacidade de pico e prazo do lote.
- **B — Transferir todos os trabalhos diretamente para uma Lambda por arquivo.** Funciona para trabalhos dentro do limite de duração. A execução individual de 25 minutos ultrapassa o máximo de 15 minutos.
- **C — Manter uma fila única e aumentar de forma fixa todos os trabalhadores.** Capacidade adicional reduz espera em alguns picos. A fila continua misturando prioridades e a configuração pode ficar ociosa fora do pico. Na maior configuração autorizada, o piloto com fila única já excedeu o p95 exigido.

**Depois.** Entrada → fila de miniaturas → Lambda → saída curta. Entrada → fila de renderização → ECS em Fargate → saída longa. A separação pode reduzir manutenção e muda a composição do custo. [Cotas do Lambda](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) · [ECS em Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html)

### B03 — Agendamento de um laboratório de desenvolvimento

**Pilar principal** Otimização de custos. **Princípios** CUS2, CUS4.

**Requisito.** O ambiente de testes precisa estar pronto das 08h às 18h nos dias úteis e preservar volumes. Em uma semana ilustrativa, 168 horas de computação custam 168 unidades e o armazenamento custa 30. Não há compromisso pré-pago nem IPv4 público no exemplo.

**Partida.** EC2 On-Demand com EBS → execução contínua durante 168 horas.

- **A — Encerrar as instâncias todo fim de dia e presumir que os volumes voltam no dia seguinte.** A opção pode excluir volumes configurados para remoção com a instância. Preservar o estado é requisito.
- **B — Parar e religar as EC2 com antecedência por agendamento e verificar a prontidão.** Aceita. Com 52 horas ligadas, incluindo a margem de partida, o exemplo passa de 198 para 82 unidades antes de outros encargos. O EBS permanece cobrado. Em outra conta, outros recursos e compromissos podem acrescentar custos residuais.
- **C — Manter a frota ligada e comprar um compromisso para as 168 horas semanais.** Pode baixar a tarifa de uso elegível, mas assume demanda contínua quando o ambiente tem uma janela curta. O compromisso e a vigência exigem outra comparação.

**Depois.** Agendamento → iniciar ou parar EC2 → verificação antes do horário → EBS preservado. Conferir horas de computação cobradas e itens residuais. Menos horas ativas é um indicador de uso, sem estimativa de emissão. [Parar recursos EC2 ociosos](https://docs.aws.amazon.com/cost-management/latest/userguide/coh-stop-idle-resources.html)

### B04 — Cobrar pelo documento válido em um serviço compartilhado

**Pilar principal** Otimização de custos. **Princípios** CUS1, CUS3, CUS5.

**Requisito.** Duas equipes compartilham tarefas de processamento. Reconcilie o gasto total do mês e compare custo por mil documentos validados. Tentativas repetidas aumentam o gasto e não aumentam o número de documentos válidos.

**Partida.** Duas filas → serviço ECS compartilhado → uma fatura sem atribuição de tarefas.

- **A — Ativar tags elegíveis para custos exclusivos e ratear o trabalho compartilhado por uso mensurável.** Aceita. Combine custo direto, uma regra verificável para recursos compartilhados e uma linha explícita de saldo sem atribuição. Divida pelo número de documentos únicos aprovados de cada equipe.
- **B — Marcar o cluster inteiro com a tag de uma equipe.** Dá visibilidade ao custo total do recurso, mas atribui a ela trabalho da outra equipe. Ativar uma tag não divide o componente compartilhado automaticamente.
- **C — Dividir igualmente o gasto e contar todas as chamadas da fila como entregas.** É simples, mas equipes com perfis diferentes recebem o mesmo gasto e duplicatas inflam o resultado. O indicador pode parecer melhorar quando há mais reprocessamento.

**Depois.** Custos exclusivos e uso compartilhado → relatório reconciliado → custo por mil documentos válidos → revisão mensal. O denominador também serve de base para medir recursos por resultado em Sustentabilidade. [Alocação de custos por uso compartilhado](https://docs.aws.amazon.com/cur/latest/userguide/split-cost-allocation-data.html)

### B05 — Conferir um documento sem baixar seu conteúdo

**Pilar principal** Sustentabilidade. **Princípios** SUS1, SUS3, SUS5.

**Requisito.** Conferir existência, tamanho e versão de PDFs recém-publicados. No mesmo conjunto de chaves e permissões, transferir pelo menos 95% menos bytes entre Lambda e S3 por verificação. No piloto, cada PDF tem 3 MiB em média e a resposta de metadados ocupa até 8 KiB. O corpo do PDF não é exibido.

**Partida.** Interface → Lambda → `GetObject` no S3 → resposta descartando o corpo do PDF.

- **A — Comprimir cada PDF durante a consulta.** Pode reduzir bytes do arquivo, mas ainda processa o corpo desnecessariamente. A amostra dada reduziu 12%, abaixo do requisito.
- **B — Usar um inventário diário em vez da leitura.** Reduz buscas interativas, mas a consulta precisa refletir publicações recentes. Um relatório diário tem outra janela de atualização.
- **C — Usar `HeadObject` com chave, versão e autorização adequadas.** Aceita. A consulta retorna metadados sem corpo. Compare acertos, erros e payload no mesmo conjunto de entradas. Um 403 não prova ausência do objeto.

**Depois.** Interface → Lambda → metadados da versão no S3 → resposta curta. Bytes medem tráfego evitado no recorte. CPU, gasto e emissão exigem medidas próprias. [HeadObject no S3](https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html)

### B06 — Encerrar o ciclo dos arquivos intermediários

**Pilar principal** Sustentabilidade. **Princípios** SUS2, SUS6.

**Requisito.** Eliminar intermediários após 30 dias sem apagar resultados finais de retenção obrigatória. A equipe quer reduzir GB-dia, cópias e leituras de resultados já publicados, preservando a rastreabilidade.

**Partida.** Lote → S3 com intermediários e resultados no mesmo caminho → réplica de toda a entrada.

- **A — Separar finalidades por buckets ou prefixos e expirar apenas os intermediários elegíveis.** Aceita. Revisar regras de ciclo de vida, versões, réplicas e retenção protegida antes de ativar. Executar o processamento perto da origem quando a residência e a disponibilidade exigidas permitirem. Medir GB-dia e transferência por saída válida.
- **B — Migrar todos os objetos para uma classe mais barata por tempo indeterminado.** Pode mudar a fatura e a recuperação. Os arquivos sem finalidade continuam nas cópias e no armazenamento.
- **C — Expirar todo o bucket após 30 dias.** Reduz armazenamento de forma ampla, mas elimina resultados com obrigação de retenção.

**Depois.** Entrada → área intermediária com expiração elegível → processamento → área final protegida com retenção própria. O ganho medido é de recursos e não depende de prometer redução de carbono. [Gerenciamento do ciclo de vida no S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html)

## Onda C — decisões entre pilares

### C01 — Evitar que uma mudança de consumidor passe sem ensaio

**Pilar principal** Excelência operacional. **Princípios** OP3, OP4, REL5.

**Requisito.** Toda revisão do consumidor de acervo deve passar por uma execução de ensaio com amostra conhecida e ter operador e etapa de reversão identificados. O failover em tempo de execução já atende ao objetivo de recuperação.

**Partida.** Pipeline → atualização manual de consumidores ECS → SQS com documentos aguardando. Há redundância, mas cada pessoa publica de um modo.

- **A — Ativar uma terceira AZ para a mesma versão.** Muda o domínio de falha e pode contribuir para continuidade. A mudança de versão continua sem ensaio e sem evidência reproduzível.
- **B — Aumentar a retenção de mensagens para permitir recuperação posterior.** Pode dar mais tempo para intervenção durante uma falha. Não impede uma revisão incompatível de consumir mensagens pela primeira vez.
- **C — Versionar o procedimento e usar a mesma amostra de regressão no pipeline.** Aceita. Promover a revisão depois de comparar resultados e acionar uma reversão ensaiada se a verificação falhar. Medir revisões com ensaio e reversão registrados.

**Depois.** Pipeline → consumidor de ensaio → comparar a saída → aprovar promoção em produção. O processo melhora a operação e pode reduzir a incidência de falhas. [Excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html)

### C02 — Aprender com importações que se recuperam

**Pilar principal** Excelência operacional. **Princípios** OP1, OP4, OP5, OP6, OP7.

**Requisito.** No ensaio de indisponibilidade temporária de um fornecedor, cada alerta que afeta entregas deve apontar para uma equipe e uma primeira ação. A equipe deve comparar recuperações que deram certo com as atrasadas e atualizar a rotina.

**Partida.** Lambda e SQS → alarmes de CloudWatch distribuídos por serviço → canal compartilhado sem responsável definido.

- **A — Aumentar a capacidade de execução para concluir mais trabalhos quando o fornecedor voltar.** Pode melhorar o tempo de drenagem. No momento do alerta, a equipe ainda não sabe quem investiga nem qual procedimento usar.
- **B — Medir importações concluídas, associar alertas à rotina de plantão e revisar o ensaio.** Aceita. Registrar a primeira ação, o contexto e o resultado. Atualizar a rotina usando recuperações bem-sucedidas e atrasadas. Manter a instrumentação em serviços gerenciados quando suficiente.
- **C — Criar mais três alarmes de erro de Lambda sem dono e sem ligação com a importação.** Gera sinais de infraestrutura. O volume de alarmes não prova se entregas falharam nem melhora a resposta sob a premissa.

**Depois.** Indicador de entregas → CloudWatch → equipe e rotina → ensaio → atualização versionada. O impacto secundário é responder mais cedo a falhas. [Excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html)

### C03 — Atribuir a leitura de uma exportação sensível

**Pilar principal** Segurança. **Princípios** SEG2, SEG6, SEG7.

**Requisito.** A auditoria precisa atribuir cada leitura do prefixo de exportação a uma sessão autorizada. Durante um ensaio de acesso indevido, a equipe deve localizar a sessão, preservar a trilha e conter a permissão sem tornar o arquivo público.

**Partida.** Role administrativa compartilhada → S3 → trilha de CloudTrail que só coleta eventos de gerenciamento.

- **A — Alarmar erros de acesso no CloudWatch e manter a role compartilhada.** Pode revelar degradação ou tentativas falhas. Não identifica com precisão todas as leituras de objetos bem-sucedidas nem resolve a atribuição por sessão.
- **B — Manter eventos de gerenciamento e replicar os objetos em outra Região.** A réplica pode apoiar recuperação. A trilha continua sem os eventos de dados necessários para a evidência pedida.
- **C — Usar sessões temporárias identificáveis e eventos de dados de CloudTrail no recorte necessário.** Aceita. Filtrar o bucket e prefixo aplicáveis, proteger o destino dos registros e validar uma leitura controlada desde a identidade até seu evento. Definir o procedimento de contenção.

**Depois.** Identidade individual → sessão de role → leitura S3 → evento de dados → trilha de auditoria protegida. A telemetria apoia operação, e o volume de eventos afeta custo. [Eventos de dados do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html)

### C04 — Preservar cópias diante de exclusão indevida

**Pilar principal** Segurança. **Princípios** SEG1, SEG3, SEG4, REL2.

**Requisito.** No prazo de retenção obrigatório, a role da aplicação e a role operacional de rotina não podem apagar as cópias de recuperação. O ensaio deve confirmar que as cópias seguem restauráveis ao pessoal autorizado.

**Partida.** Banco → backup programado → cofre que a mesma equipe administrativa também pode esvaziar.

- **A — Adotar retenção protegida sob AWS Backup Vault Lock e separar as permissões do cofre.** Aceita para a proteção pedida. Validar previamente as regras da classe de bloqueio, escopo e prazo, especialmente o período de carência do modo de conformidade. Versionar a política do cofre, separar a role de restauração da role de rotina e manter o ensaio de restauração.
- **B — Fazer dois backups por dia no mesmo cofre com as mesmas permissões.** Encurta o intervalo entre pontos de cópia, desde que sobrevivam. A mesma identidade continua capaz de apagá-los.
- **C — Configurar failover Multi-AZ e remover o processo de backup.** Melhora a resposta a certas falhas de infraestrutura. Não fornece um estado anterior protegido contra exclusão lógica ou acesso indevido.

**Depois.** Carga → cofre com retenção verificada → acesso segregado → cópia sob teste de restauração. A proteção das cópias ajuda a recuperação, que ainda tem um ensaio próprio. [AWS Backup Vault Lock](https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html)

### C05 — O portal de acervo perde consumidores durante o lote

**Pilar principal** Confiabilidade. **Princípios** REL1, REL2, REL3.

**Requisito.** O lote registra todos os documentos aceitos sem duplicar resultados confirmados mesmo com perda de uma tarefa. A fila já atende à meta de tempo em operação normal.

**Partida comum.** Acervo → S3 e fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. Cada arquivo tem um identificador de resultado, e o tempo de invisibilidade foi dimensionado para o trabalho típico.

- **A — Confirmar a mensagem antes de gravar o manifesto.** Diminui o tempo até a confirmação, mas pode perder o trabalho quando a tarefa cai antes da gravação.
- **B — Confirmar depois da gravação idempotente do resultado e ensaiar a interrupção.** Aceita. Se a tarefa terminar antes da confirmação, outra pode receber a mensagem. A gravação pelo identificador preserva o mesmo resultado. Verificar a contagem de manifestos únicos após a falha.
- **C — Reduzir a tarifa paga pelos mesmos trabalhadores.** Pode reduzir o custo por documento, mas o momento da confirmação da mensagem permanece inseguro.

**Depois.** A mesma topologia, com gravação idempotente anterior à confirmação e repetição observável. Manter os controles de acesso inalterados. [Entrega de mensagens pelo SQS padrão](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html)

### C06 — Recuperar o estado antes de uma exclusão lógica

**Pilar principal** Confiabilidade. **Princípios** REL2, REL5, OP5.

**Requisito.** Uma aplicação excluiu registros válidos e a alteração já está no banco. O negócio aceita voltar até 15 minutos no tempo e precisa retomar gravações em até uma hora no ensaio.

**Partida.** Aplicação → RDS Multi-AZ com backups automatizados. A infraestrutura está saudável e a exclusão atingiu o estado ativo.

- **A — Provocar failover de AZ para trocar de instância.** O failover mantém a aplicação disponível diante de certas falhas físicas. O banco de destino pode refletir a mesma exclusão, pois ela foi uma gravação válida para a replicação.
- **B — Restringir a permissão de exclusão a partir de agora.** Pode prevenir recorrência, mas não recupera o dado já perdido.
- **C — Restaurar a um ponto anterior em nova instância e ensaiar a reconciliação.** Aceita. Identificar o ponto disponível, validar os dados restaurados, considerar gravações posteriores e trocar a aplicação com um procedimento aprovado. Versionar os parâmetros usados para reconstruir a instância de destino e medir a perda de dados e o tempo de retomada. A cobertura e o prazo dependem da configuração e do ensaio.

**Depois.** Backups do RDS → restauração isolada → conferência e reconciliação → troca controlada. A equipe também deve revisar o procedimento de recuperação. [Restauração do RDS para um ponto no tempo](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html)

### C07 — A fila continua correta, mas o p95 piorou

**Pilar principal** Eficiência de desempenho. **Princípios** PERF3, PERF6, REL4.

**Requisito.** A mesma carga de acervo já reprocessa falhas corretamente. Reduzir o p95 do tempo até a conclusão de 18 para 8 minutos durante rajadas. O armazenamento suporta a concorrência proposta no ensaio.

**Partida comum.** Acervo → S3 e fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. O grupo de consumidores tem tamanho fixo.

- **A — Ajustar a escala pela pressão de trabalho da fila e verificar o tempo de ponta a ponta.** Aceita. Usar um indicador de backlog por trabalhador ou idade das mensagens com limites de capacidade definidos. Validar partida de novas tarefas, p95 e proteção da dependência.
- **B — Aumentar o tempo de retenção da fila.** Permite que tarefas esperem mais antes de expirar. Não aumenta a taxa com que os consumidores finalizam os arquivos no pico.
- **C — Trocar o modelo de tarifa e preservar o mesmo tamanho da frota.** Pode baratear a operação, mas não modifica o número de trabalhadores nem o p95 da rajada sob as premissas.

**Depois.** Sinais do backlog → ajuste de capacidade ECS → consumidores adicionais no pico → redução após a rajada. Repita as medições de custo e continuidade como limites. [Escalabilidade automática de serviço no ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html)

### C08 — Escolher memória pela medição do PDF

**Pilar principal** Eficiência de desempenho. **Princípios** PERF4, PERF5, CUS3.

**Requisito.** Gerar a mesma prova em PDF com p95 de até 600 ms e custo por mil provas sem aumento. O piloto usa o mesmo código, amostra e proporção de partidas frias e quentes.

**Partida.** API Gateway → Lambda de 512 MiB → S3. O perfil indica CPU de renderização. Resultados do piloto, 512 MiB em 1.250 ms e índice de custo 100, 1.024 MiB em 520 ms e 90, 2.048 MiB em 480 ms e 132.

- **A — Manter 512 MiB pelo preço da configuração menor.** Preserva a alocação atual, mas o p95 excede o limite. O custo medido por prova também não é o menor do piloto.
- **B — Escolher 1.024 MiB com base no piloto.** Aceita. A configuração disponibiliza mais CPU e, na amostra, a duração menor compensou a memória maior no custo observado. Verificar p95, qualidade e custo após a mudança.
- **C — Escolher 2.048 MiB pelo menor p95 da amostra.** Atende ao prazo, mas o custo por mil resultados ultrapassa o teto.

**Depois.** API Gateway → versão testada do Lambda → S3. A melhor decisão satisfaz os dois limites medidos. [Memória e CPU no Lambda](https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html)

### C09 — Alterar o gasto do acervo sem mudar a frota

**Pilar principal** Otimização de custos. **Princípios** CUS1, CUS3, SUS1.

**Requisito.** Reduzir em pelo menos 10% o custo amortizado por mil documentos válidos. A frota e as janelas de atendimento ficam fixas neste trimestre. Há um piso estável de uso elegível de Fargate. Incluindo a amortização do compromisso sobre esse piso e os demais gastos da carga, a projeção conservadora é de redução total de 14%.

**Partida comum.** Acervo → S3 e fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. O uso atual está em On-Demand.

- **A — Reduzir o número de consumidores à noite.** Pode economizar recursos e dinheiro, mas altera a frota no período com dimensionamento fixo e põe em risco a janela contratada.
- **B — Reduzir a memória das tarefas sem novo ensaio.** Poderia mudar consumo e custo. Quebra a restrição de capacidade e não há evidência de manutenção do desempenho.
- **C — Modelar um Compute Savings Plan para a parcela estável de uso elegível.** Aceita nas condições. Manter flexível a demanda incerta, medir utilização e custo amortizado por resultado. A obrigação de pagamento continua se o uso cair.

**Depois.** Mesma topologia e alocação. Aplicar o compromisso financeiro à parcela elegível e revisar o custo por mil resultados, líquidos de repetição. A tarifa menor não mede a utilização física. [AWS Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html)

### C10 — Retirar do NAT o fluxo de laudos destinado ao S3

**Pilar principal** Otimização de custos. **Princípios** CUS3, CUS4, SEG3.

**Requisito.** O serviço envia laudos a um bucket na mesma Região e faz chamadas a um terceiro pela internet. Remover a cobrança de processamento do NAT para os envios ao bucket, sem introduzir tarifa fixa de endpoint e mantendo a integração externa.

**Partida.** EC2 privada → NAT Gateway → S3 e terceiro.

- **A — Remover o NAT e encaminhar todas as chamadas ao endpoint do S3.** O endpoint atende o serviço específico. A chamada ao terceiro perde a rota de saída.
- **B — Associar um gateway endpoint do S3 às tabelas de rotas usadas pela aplicação.** Aceita. O tráfego ao S3 segue pelo endpoint sem custo adicional de endpoint gateway. O NAT fica para o terceiro. Conferir a política de endpoint e os custos remanescentes de NAT e S3.
- **C — Criar um endpoint de interface para o bucket neste caso.** É útil em outros desenhos de acesso. Acrescenta cobrança horária e processamento, em desacordo com o requisito de tarifa fixa.

**Depois.** EC2 → gateway endpoint → S3. EC2 → NAT → terceiro. Comparar o custo associado ao fluxo e testar a reconexão. [Endpoints gateway para S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html) · [Preços do NAT Gateway](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-pricing.html)

### C11 — Usar menos computação por manifesto do acervo

**Pilar principal** Sustentabilidade. **Princípios** SUS1, SUS2, SUS3, SUS4.

**Requisito.** Reduzir os segundos de vCPU consumidos por manifesto válido sem aumentar falhas nem exceder o mesmo prazo. O lote de referência inclui arquivos repetidos e exige os mesmos resultados nas duas configurações.

**Partida comum.** Acervo → S3 e fila SQS padrão → consumidores ECS em Fargate em duas AZs → manifestos no S3. Atualmente, reentregas equivalentes podem repetir todo o trabalho.

- **A — Verificar um resultado já confirmado antes do processamento e avaliar uma oferta mais eficiente em ensaio controlado.** Aceita. Usar uma chave que represente o arquivo e a versão do processamento, registrar concorrências e reduzir trabalho repetido. Estimar os segundos de vCPU a partir do uso observado ao longo do lote. Só adotar a configuração candidata depois de comparar o indicador e validar os mesmos resultados.
- **B — Aplicar desconto aos recursos da mesma frota sem mudar comportamento.** Pode baixar custo por manifesto. O indicador vCPU-segundos não muda apenas por uma tarifa menor.
- **C — Ignorar metade das mensagens em rajadas para reduzir uso imediato.** Pode reduzir computação total ao concluir menos trabalho. Viola a condição de produzir todos os resultados válidos.

**Depois.** SQS → checagem da chave de resultado → processamento quando necessário → verificação de resultado único. Compare o recurso por unidade útil e contabilize o custo adicional da checagem. O indicador não representa diretamente energia ou emissões. [Sustentabilidade como requisito](https://docs.aws.amazon.com/wellarchitected/latest/framework/sus01.html)

### C12 — Mesmo mapa com dois objetivos de igual peso

**Pilares principais** Sustentabilidade e Otimização de custos. **Princípios** SUS2, SUS4, SUS5, CUS3.

**Requisito.** Reduzir a média de bytes entregues por abertura de mapa público de 0,80 MiB para até 0,30 MiB e o custo total por mil aberturas para até 80% do atual. O conteúdo precisa ser equivalente e o piloto usa o mesmo conjunto representativo de clientes, inclusive os que precisam da versão sem compressão.

**Partida.** Cliente → CloudFront → ALB → ECS, com JSON sem compressão.

- **A — Comprimir no CloudFront os objetos elegíveis e verificar as variantes.** Aceita. O piloto mediu 0,25 MiB e índice de custo 75. Validar a adequação das chaves de cache e as respostas de fallback. A origem continua sem comprimir e CloudFront executa essa etapa.
- **B — Comprimir na origem e servir via CloudFront as variantes compatíveis.** Aceita. O piloto mediu 0,29 MiB e custo 76, já contando a CPU da origem. O controle de variantes fica na aplicação. Ambos os limites são atingidos e a decisão pode considerar a manutenção posterior.
- **C — Negociar desconto para a frota ECS e manter o conteúdo sem compressão.** Mesmo com redução de custo, a média de 0,80 MiB permanece e ultrapassa o limite de bytes.

**Depois.** Cliente → CloudFront com cache e compressão → origem, ou cliente → CloudFront com cache de variantes → origem com compressão. Comparar bytes por abertura e custo total no mesmo período. A compressão também usa computação e a redução de bytes não estima carbono. [Conteúdo comprimido via CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/ServingCompressedFiles.html)

## Termos usados nas decisões

- **p95** é o tempo em que 95% das operações observadas terminaram. Mantém-se a mesma amostra e a mesma janela ao comparar.
- **AZ** é Zona de Disponibilidade. Recursos na mesma AZ podem compartilhar uma falha. A redundância também depende de como o tráfego e os dados se recuperam.
- **Idempotência** permite repetir uma operação sem multiplicar seu efeito, como evitar um segundo manifesto para o mesmo arquivo e a mesma versão do processamento.
- **RTO** é o tempo-alvo para retomar a função. **RPO** é a perda de dados tolerada expressa em tempo. O ensaio mede o desempenho real frente aos alvos.
- **Segundos de vCPU** são uma medida de computação ao longo do tempo. É preciso dizer se o cálculo usa capacidade alocada ou uso observado.

## Critérios para revisão

- Conferir os 36 princípios com a edição Cloud Workloads vinculada. Os whitepapers de pilares podem usar listas atualizadas em momentos diferentes.
- Em cada decisão, verificar se a alternativa aceita satisfaz as premissas e se cada distrator traz uma consequência observável. C12 deve aceitar as duas alternativas aprovadas pelos dados do piloto.
- Na interface das ondas, apresentar a decisão antes do feedback, reaproveitar a proteção de exame ativo e manter disponíveis os roteiros textuais das arquiteturas. A ficha existente e o Desafio #140 servem de regressão.
- Rever os números como premissas sintéticas, medir resultado de negócio separadamente de métricas técnicas e descrever a limitação de cada indicador ambiental.
