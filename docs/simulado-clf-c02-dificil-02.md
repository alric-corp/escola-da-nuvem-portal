# CLF-C02 · Difícil · Simulado 2

O banco `clf-c02-hard-02-v1` reúne as 65 questões fornecidas para o segundo simulado Difícil. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. O motor sorteia a ordem durante a tentativa conforme a configuração existente.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 275 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 275 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A dificuldade é definida na associação do banco ao simulado. As ilustrações abaixo foram elaboradas para este registro.

## Distribuição por domínio

| ID | Domínio | Recebido | Revisado |
| --- | --- | ---: | ---: |
| 1 | Conceitos de nuvem | 14 | 9 |
| 2 | Segurança e conformidade | 12 | 13 |
| 3 | Tecnologia e serviços | 33 | 31 |
| 4 | Cobrança, preços e suporte | 6 | 12 |
| | Total | 65 | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão | Tradução | Revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-hard-02-v1/1` | 1 → 4 (4.3) | A | A | O guia do CLF-C02 enquadra AWS Health Dashboard na tarefa 4.3. A resolução distingue o painel público da visão autenticada e remove o endereço legado da conta. | AWS Health Dashboard, Account health, Service health, Observabilidade | [Painel de integridade da conta AWS](https://docs.aws.amazon.com/health/latest/ug/aws-health-account-views.html), [Guia CLF-C02, faturamento, preços e suporte](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 2 | `clf-c02-hard-02-v1/2` | 1 → 2 (2.3) | B | B | O enunciado delimita autorização de identidades e recursos. O termo genérico segurança também tornava Shield e WAF defensáveis em outros cenários. A tarefa 2.3 cobre controle de acesso. | IAM, Política de acesso, Identidade, Menor privilégio | [Controle de acesso com o IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html), [Políticas e permissões do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html), [Guia CLF-C02, segurança e conformidade](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 3 | `clf-c02-hard-02-v1/3` | 3 (3.2) | C | C | A baixa latência isoladamente admite Local Zones, Wavelength e, em outros fluxos, serviços de entrega. Acrescentado requisito de executar servidores de jogo em extensões metropolitanas sem depender de instalação de operadora. | AWS Local Zones, AWS Wavelength, Pontos de presença, Latência | [Infraestrutura metropolitana nas Local Zones](https://docs.aws.amazon.com/local-zones/latest/ug/what-is-aws-local-zones.html), [Infraestrutura do AWS Wavelength](https://docs.aws.amazon.com/wavelength/latest/developerguide/what-is-wavelength.html) | Completa | Revisada |
| 4 | `clf-c02-hard-02-v1/4` | 1 → 4 (4.3) | B | B | A descrição de revisão de arquitetura foi delimitada a verificações automatizadas de recursos. Removido o número fixo de verificações básicas, que depende da oferta e das verificações vigentes. O guia posiciona Trusted Advisor na tarefa 4.3. | AWS Trusted Advisor, AWS Support, Otimização de custos, Segurança, Desempenho | [Verificações e recomendações do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html), [Guia CLF-C02, faturamento, preços e suporte](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 5 | `clf-c02-hard-02-v1/5` | 4 (4.2) | A | A | Enunciado, alternativas e gabarito preservados. | AWS Organizations, Faturamento consolidado, Conta de gerenciamento, Contas-membro | [Faturamento consolidado do AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html) | Completa | Revisada |
| 6 | `clf-c02-hard-02-v1/6` | 3 (3.4) | A | A | A pergunta agora pede a combinação de modelo chave-valor e atributos de documento. Redshift aceita dados semiestruturados com SUPER e mecanismos relacionais podem armazenar JSON, por isso flexibilidade por si só não bastava. | DynamoDB, NoSQL, Chave primária, Documentos, JSON | [Tabelas, itens e atributos no DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html), [Dados semiestruturados e SUPER no Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/dg/super-overview.html) | Completa | Revisada |
| 7 | `clf-c02-hard-02-v1/7` | 3 (3.6) | D | D | O enunciado explicita SMB e Active Directory para diferenciar a variante de FSx. O nome oficial Amazon Elastic Block Store substitui Block Storage na alternativa A. | Amazon FSx, Windows File Server, SMB, Microsoft Active Directory, Armazenamento de arquivos | [Sistema de arquivos SMB com o FSx for Windows File Server](https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html) | Completa | Revisada |
| 8 | `clf-c02-hard-02-v1/8` | 3 (3.8) | BD | BD | Atualizada a explicação para a lista vigente e para elegibilidade não limitada a grupos de tamanho fixo. Mantidas as alternativas e as duas respostas. | Compute Optimizer, Amazon EC2, EC2 Auto Scaling, AWS Lambda, Amazon EBS | [Recursos com recomendações do Compute Optimizer](https://docs.aws.amazon.com/compute-optimizer/latest/ug/supported-resources.html) | Completa | Revisada |
| 9 | `clf-c02-hard-02-v1/9` | 4 (4.3) | A | A | Atualizadas opções para a oferta comercial vigente. Como Enterprise Support e Unified Operations incluem TAM designado, a resposta única depende do menor mínimo mensal publicado. A AWS descontinuará Developer, Business e Enterprise On-Ramp na oferta comercial em 1º de janeiro de 2027, com continuidade no GovCloud (US). | AWS Support, Enterprise Support, Unified Operations, Technical Account Manager | [TAM designado no Enterprise Support](https://aws.amazon.com/premiumsupport/plans/enterprise/), [Preços dos planos AWS Support](https://aws.amazon.com/premiumsupport/pricing/), [Cobertura do AWS Unified Operations](https://aws.amazon.com/premiumsupport/plans/unified-operations/) | Completa | Revisada |
| 10 | `clf-c02-hard-02-v1/10` | 3 → 2 (2.3) | AE | AE | Delimitado a uma conta independente com senha de raiz configurada. A senha é a vigente e o MFA é obrigatório no login ao console. Contas-membro podem ter credenciais removidas e sofrer restrições de SCP. A tarefa 2.3 cobre gestão de acesso. | Usuário-raiz, MFA, IAM, AWS Organizations, SCP | [Usuário-raiz da conta AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html), [Boas práticas para o usuário-raiz](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html), [Limites de permissões nas contas-membro](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html), [Guia CLF-C02, segurança e conformidade](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html), [Acesso raiz centralizado em contas-membro](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-enable-root-access.html) | Completa | Revisada |
| 11 | `clf-c02-hard-02-v1/11` | 1 (1.1) | B | B | Enunciado, alternativas e gabarito preservados. | Elasticidade, Capacidade, Confiabilidade, Resiliência | [Elasticidade e benefícios da computação em nuvem](https://aws.amazon.com/what-is-cloud-computing/), [Elasticidade na terminologia do AWS Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html) | Completa | Revisada |
| 12 | `clf-c02-hard-02-v1/12` | 2 (2.4) | A | A | Substituída a descrição ampla de desvios de boas práticas pelas capacidades do Amazon Inspector atual para cargas EC2. Essa formulação também distingue o serviço das verificações do Trusted Advisor. | Amazon Inspector, Amazon EC2, Vulnerabilidades de software, Exposição de rede | [Gerenciamento de vulnerabilidades com o Amazon Inspector](https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html), [Verificação de instâncias EC2 com o Amazon Inspector](https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html) | Completa | Revisada |
| 13 | `clf-c02-hard-02-v1/13` | 3 (3.4) | C | C | Substituída a alegação absoluta de menor sobrecarga em qualquer escala por requisitos verificáveis de leitura por chave, latência e capacidade sob demanda. O cenário deixa de confundir armazenamento de resultados com consultas de recomendação em grafos. | DynamoDB, Capacidade sob demanda, Chave de partição, Resultados de recomendação | [Tabelas, itens e atributos no DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html), [Capacidade sob demanda no DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/on-demand-capacity-mode.html) | Completa | Revisada |
| 14 | `clf-c02-hard-02-v1/14` | 3 (3.3) | BE | BE | O enunciado exige agendamento direto e exclui janela de manutenção e orquestração. O Systems Manager pode agendar funções por Maintenance Windows, e Step Functions pode ser acionado por agendador. Corrigidas as grafias oficiais. | EventBridge Scheduler, AWS Lambda, Agendamento recorrente, Serverless | [Agendamentos no Amazon EventBridge Scheduler](https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html), [Invocar funções Lambda com o EventBridge Scheduler](https://docs.aws.amazon.com/lambda/latest/dg/with-eventbridge-scheduler.html), [Tempo limite de funções Lambda](https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html), [Agendamento de fluxos do Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/using-eventbridge-scheduler.html) | Completa | Revisada |
| 15 | `clf-c02-hard-02-v1/15` | 2 (2.4) | D | D | Normalizado o nome Amazon CloudWatch. A explicação descreve filtragem e observabilidade do ponto de vista defensivo. | AWS WAF, ACL web, Proteção da aplicação | [Proteção de aplicações web com o AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html), [Inspeção de requisições no AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-sqli-match.html), [Regras do AWS WAF para cross-site scripting](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-xss-match.html) | Completa | Revisada |
| 16 | `clf-c02-hard-02-v1/16` | 2 → 3 (3.5) | DE | DE | A competência avaliada é distinguir opções de conectividade híbrida, prevista na tarefa 3.5. A explicação identifica Site-to-Site VPN como o produto pertinente dentro da família AWS VPN. | Conectividade híbrida, AWS Site-to-Site VPN, AWS Direct Connect, Amazon VPC | [Conexões do AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html), [Conexão dedicada com o AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [Guia CLF-C02, tecnologia e serviços de nuvem](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 17 | `clf-c02-hard-02-v1/17` | 1 (1.2) | AB | AB | Enunciado, alternativas e gabarito preservados. | AWS Well-Architected Framework, Otimização de custos, Confiabilidade, Pilares | [Os seis pilares do AWS Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html), [Pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html) | Completa | Revisada |
| 18 | `clf-c02-hard-02-v1/18` | 3 (3.6) | C | C | O enunciado delimita os modelos nativos para acomodar o acesso por arquivos oferecido pelo S3 Files, que sincroniza com um bucket de objetos. | armazenamento de objetos, armazenamento em blocos, armazenamento de arquivos, Amazon S3 Files | [Amazon S3: buckets e objetos](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Armazenamento em blocos com Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html), [Sistemas de arquivos do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html), [Acesso a objetos com S3 Files](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files.html) | Completa | Revisada |
| 19 | `clf-c02-hard-02-v1/19` | 3 (3.3) | C | C | Substituída a facilidade subjetiva por características verificáveis. O acesso é ao sistema convidado. Lightsail tem cobrança horária até um limite mensal, e a cobrança por segundo no EC2 depende da configuração. | Amazon EC2, sistema operacional convidado, preço sob demanda | [Instâncias virtuais do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html), [Preço e transferência de dados do Amazon EC2 sob demanda](https://aws.amazon.com/ec2/pricing/on-demand/) | Completa | Revisada |
| 20 | `clf-c02-hard-02-v1/20` | 2 → 1 (1.3) | B | B | Reclassificada em Conceitos de nuvem, pois a tarefa 1.3 do guia CLF-C02 inclui os componentes do AWS CAF. Preservada a correspondência entre capacidades e perspectivas. | AWS CAF, Operações, desempenho e capacidade | [AWS CAF: perspectiva de Operações](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/operations-perspective.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html) | Completa | Revisada |
| 21 | `clf-c02-hard-02-v1/21` | 3 (3.3) | BE | BE | Preservada a opção de cobrança por duração, que não afirma exclusividade. A explicação inclui requisições, memória e concorrência provisionada e distingue imagens de função e orquestração. | AWS Lambda, computação sem servidor, invocação, concorrência provisionada | [Computação baseada em funções com AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Preços de solicitações, duração e concorrência provisionada do Lambda](https://aws.amazon.com/lambda/pricing/) | Completa | Revisada |
| 22 | `clf-c02-hard-02-v1/22` | 1 → 4 (4.1) | CD | CD | Delimitada a ausência de tarifa própria, pois recursos gerenciados e monitoramento permanecem sujeitos a cobrança. Reclassificada em Cobrança, preços e suporte pela tarefa 4.1 do guia CLF-C02. | AWS Auto Scaling, AWS IAM, cobrança de recursos, nível gratuito | [Preço do AWS Auto Scaling](https://aws.amazon.com/autoscaling/pricing/), [AWS IAM sem cobrança adicional](https://aws.amazon.com/iam/faqs/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 23 | `clf-c02-hard-02-v1/23` | 2 (2.4) | ABC | ABC | Substituída a promessa de prevenção pela mitigação direta. A explicação distingue a proteção integrada na borda, a mitigação do Shield e o controle de solicitações web do WAF. | resiliência a DDoS, AWS Shield, AWS WAF, Amazon CloudFront, Amazon Route 53 | [Resiliência a DDoS na borda da AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/mitigation-techniques.html), [Proteção contra DDoS com o AWS Shield](https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html), [Inspeção de solicitações web pelo AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html) | Completa | Revisada |
| 24 | `clf-c02-hard-02-v1/24` | 2 (2.1) | A | A | Distingue a criptografia pela AWS da escolha e governança da chave pelo cliente. Delimita instâncias RDS padrão, instalação direta de patches pela AWS e decisões de manutenção a cargo do cliente. Novos clusters Aurora são criptografados por padrão. | responsabilidade compartilhada, Amazon RDS, AWS KMS, chave gerenciada pelo cliente | [Criptografia de recursos do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html), [Chaves do AWS KMS para o Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.Keys.html) | Completa | Revisada |
| 25 | `clf-c02-hard-02-v1/25` | 2 (2.1) | A | A | Enunciado, alternativas e gabarito preservados. | responsabilidade compartilhada, Amazon EC2, sistema operacional convidado | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Instâncias virtuais do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) | Completa | Revisada |
| 26 | `clf-c02-hard-02-v1/26` | 3 (3.7) | C | C | Delimitada a administração do cluster Hadoop para distinguir EC2 autogerenciado e a orquestração de chamadas a outros serviços. | Amazon EMR, Hadoop, clusters gerenciados, AWS Batch | [Amazon EMR e clusters de processamento](https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html) | Completa | Revisada |
| 27 | `clf-c02-hard-02-v1/27` | 3 (3.1) | ABD | ABD | Retirado o absoluto “all”. A questão testa as três interfaces gerais e a explicação registra que a cobertura de operações pode variar. | AWS Management Console, AWS CLI, AWS SDKs, APIs da AWS | [Gerenciamento pela AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html), [Visão geral do AWS Management Console](https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/what-is.html), [SDKs e ferramentas de desenvolvimento AWS](https://docs.aws.amazon.com/sdkref/latest/guide/overview.html) | Completa | Revisada |
| 28 | `clf-c02-hard-02-v1/28` | 4 (4.1) | D | D | Restringe a comparação a tráfego comum do EC2 com a internet pública além da franquia. Transferências entre Regiões ou zonas, outras arquiteturas e exceções seguem regras próprias. | Amazon EC2, tráfego de saída, tráfego de entrada, cobrança por transferência | [Preço e transferência de dados do Amazon EC2 sob demanda](https://aws.amazon.com/ec2/pricing/on-demand/), [Cobranças de transferência de dados em arquiteturas AWS](https://aws.amazon.com/blogs/apn/aws-data-transfer-charges-for-server-and-serverless-architectures/) | Completa | Revisada |
| 29 | `clf-c02-hard-02-v1/29` | 2 → 3 (3.8) | CE | CE | Distingue o portfólio interno de produtos aprovados da orientação externa de parceiros. O Service Catalog não decide quais serviços seriam ideais. Reclassificada em Tecnologia e serviços da nuvem pela identificação de um serviço de gestão e de um recurso para adoção. | AWS Service Catalog, portfólios aprovados, AWS Partner Network, adoção da nuvem | [Produtos aprovados com AWS Service Catalog](https://docs.aws.amazon.com/servicecatalog/latest/adminguide/introduction.html), [Rede de parceiros da AWS](https://aws.amazon.com/partners/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 30 | `clf-c02-hard-02-v1/30` | 3 (3.6) | D | D | Explicita o tamanho faturável, a retenção e a tolerância à perda de zona. Compara tarifa de armazenamento dentre as classes listadas, pois o custo final depende também de recuperação e solicitações. | classes de armazenamento S3, S3 One Zone-IA, tamanho mínimo faturável, dados recriáveis | [Comparativo entre as classes de armazenamento S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html), [Preços por classe no Amazon S3](https://aws.amazon.com/s3/pricing/) | Completa | Revisada |
| 31 | `clf-c02-hard-02-v1/31` | 1 → 4 (4.3) | C | C | Distingue a visão pública das informações específicas da conta, sem prometer cobertura absoluta ou atualização instantânea. Reclassificada em Cobrança, preços e suporte pela tarefa 4.3 do guia CLF-C02. | AWS Health Dashboard, status público, eventos específicos da conta | [Painel público de status dos serviços AWS](https://docs.aws.amazon.com/health/latest/ug/aws-health-dashboard-status.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 32 | `clf-c02-hard-02-v1/32` | 2 (2.2) | C | C | Usar hardware não bastava para distinguir CloudHSM de KMS, que usa HSMs. Especificados HSM dedicado de locatário único, administração de usuários e interface direta. A explicação registra a integração de KMS com CloudHSM. | AWS CloudHSM, AWS KMS, HSM dedicado, PKCS #11, armazenamento de chaves personalizado | [Chaves nos HSMs de locatário único do CloudHSM](https://docs.aws.amazon.com/cloudhsm/latest/userguide/whatis-hsm-keys.html), [Biblioteca PKCS #11 do CloudHSM](https://docs.aws.amazon.com/cloudhsm/latest/userguide/pkcs11-library.html), [Armazenamentos de chaves do AWS KMS](https://docs.aws.amazon.com/kms/latest/developerguide/key-store-overview.html) | Completa | Revisada |
| 33 | `clf-c02-hard-02-v1/33` | 4 (4.1) | A | A | Removida a garantia de ausência de interrupções. O cenário exclui a retomada específica de Spot e exige hardware compartilhado para distinguir um host dedicado sob demanda, que também pode dispensar compromisso. | EC2 sob demanda, Spot, instâncias reservadas, host dedicado | [Preço e transferência de dados do Amazon EC2 sob demanda](https://aws.amazon.com/ec2/pricing/on-demand/), [Eventos de manutenção do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-instances-status-check_sched.html) | Completa | Revisada |
| 34 | `clf-c02-hard-02-v1/34` | 3 (3.3) | A | A | Delimitado o grupo de Amazon EC2 Auto Scaling. As opções de registro do balanceador e substituição são características desse grupo, não de qualquer plano de escalabilidade. | Amazon EC2 Auto Scaling, Elastic Load Balancing, verificações de integridade, AWS Shield | [Recursos do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Proteção contra DDoS com o AWS Shield](https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html) | Completa | Revisada |
| 35 | `clf-c02-hard-02-v1/35` | 3 (3.8) | C | C | O requisito agora exclui qualquer conexão de entrada para a instância. O Instance Connect Endpoint elimina a necessidade de IP público, mas ainda exige entrada SSH a partir do endpoint. Sessão interativa substitui a descrição ambígua de acesso SSH. | AWS Systems Manager, Session Manager, EC2 Instance Connect Endpoint, IAM, endpoint da VPC | [Acesso interativo com Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html), [Acesso privado por EC2 Instance Connect Endpoint](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-using-eice.html) | Completa | Revisada |
| 36 | `clf-c02-hard-02-v1/36` | 1 (1.2) | A | A | O enunciado agora explicita o objetivo de tolerar falha de uma zona. Um desenho Multi-AZ pode também crescer horizontalmente, mas o objetivo primário no cenário é disponibilidade. | alta disponibilidade, Multi-AZ, escala horizontal, escala vertical, AWS Well-Architected Framework | [Regiões e zonas de disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Princípios de design para confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-principles.html) | Completa | Revisada |
| 37 | `clf-c02-hard-02-v1/37` | 1 → 2 (2.2) | C | C | O domínio mudou de Conceitos de nuvem para Segurança e conformidade. O item avalia uma política de governança de uso dos serviços. | AWS Acceptable Use Policy, governança de uso, AWS Trusted Advisor | [Política de Uso Aceitável da AWS](https://aws.amazon.com/aup/), [Guia CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 38 | `clf-c02-hard-02-v1/38` | 3 (3.3) | A | A | Escopo de tarefas ECS contínuas e capacidade sem escolha de instâncias. O Lambda aceita imagens de contêiner em funções, e o ECS oferece Managed Instances como opção de capacidade distinta das alternativas. | Amazon ECS, AWS Fargate, capacidade de contêineres, Lambda container images, ECS Managed Instances | [AWS Fargate no Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html), [Opções de capacidade para o Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-configuration.html), [Imagens de contêiner para funções Lambda](https://docs.aws.amazon.com/lambda/latest/dg/images-create.html) | Completa | Revisada |
| 39 | `clf-c02-hard-02-v1/39` | 3 → 2 (2.4) | D | D | O guia CLF-C02 enquadra o AWS WAF em componentes de segurança. A justificativa descreve a localização por IP como estimativa e evita um percentual de precisão dependente de teste e contexto. | AWS WAF, Geo Match, ACL web, controle de acesso HTTP | [Regras geográficas do AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-geo-match.html), [Guia CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 40 | `clf-c02-hard-02-v1/40` | 3 (3.5) | C | C | A explicação distingue o alcance regional da VPC da associação zonal de cada sub-rede. Criar uma VPC não cria sub-redes em todas as zonas. | Amazon VPC, sub-rede, Região, Zona de Disponibilidade | [Escopo de VPCs e sub-redes](https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html), [Sub-redes de uma VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) | Completa | Revisada |
| 41 | `clf-c02-hard-02-v1/41` | 3 → 4 (4.3) | C | C | A compra pelo Marketplace não implica uso imediato de toda oferta. A revisão explicita a implantação de software de terceiros e adota o domínio do guia CLF-C02 que lista AWS Marketplace. | AWS Marketplace, software de terceiros, licenciamento, aquisição | [Catálogo e aquisição pelo AWS Marketplace](https://docs.aws.amazon.com/marketplace/latest/buyerguide/what-is-marketplace.html), [Guia CLF-C02, domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 42 | `clf-c02-hard-02-v1/42` | 3 → 4 (4.1) | B | B | O item pergunta sobre as categorias gerais do guia de preços e pertence a Cobrança, preços e suporte. A explicação reconhece as dimensões adicionais por serviço e as exceções de transferência. | preços da AWS, computação, armazenamento, transferência de dados de saída | [Fundamentos de preços da AWS](https://docs.aws.amazon.com/whitepapers/latest/how-aws-pricing-works/key-principles.html), [Guia CLF-C02, domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 43 | `clf-c02-hard-02-v1/43` | 1 (1.3) | C | C | O comentário distingue o valor esperado que Envision articula do valor incremental que Launch mede em pilotos. | AWS CAF, Envision, Align, Launch, Scale | [Jornada de transformação do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/your-cloud-transformation-journey.html) | Completa | Revisada |
| 44 | `clf-c02-hard-02-v1/44` | 4 (4.2) | C | C | A explicação diferencia a análise de custos, a estimativa de cenários e o alerta por orçamento configurado. | AWS Budgets, limiar de gasto, previsão, AWS Cost Explorer | [Gerenciar custos com AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) | Completa | Revisada |
| 45 | `clf-c02-hard-02-v1/45` | 3 (3.5) | A | A | O enunciado agora descreve a seleção de registros DNS pela latência esperada entre Regiões configuradas. A escolha não garante a experiência ponta a ponta mais rápida. | Amazon Route 53, DNS, roteamento baseado em latência, Região | [Roteamento por latência no Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html) | Completa | Revisada |
| 46 | `clf-c02-hard-02-v1/46` | 4 (4.3) | A | A | Business Support foi substituído por Business Support+ no gabarito A para novas adesões comerciais. O enunciado compara mínimos mensais divulgados em vez de presumir uma fatura total. Os planos legados seguem identificados e a explicação registra a exceção AWS GovCloud (US). | AWS Support, Business Support+, suporte técnico por telefone, valor mínimo mensal, GovCloud (US) | [Modalidades de suporte da AWS](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Preços dos planos AWS Support](https://aws.amazon.com/premiumsupport/pricing/) | Completa | Revisada |
| 47 | `clf-c02-hard-02-v1/47` | 3 (3.5) | A | A | A explicação explicita a associação a recursos e interfaces de rede sem afirmar uma quantidade fixa de grupos por instância. | grupos de segurança, ACL de rede, Amazon VPC, interfaces de rede, stateful, stateless | [Regras de grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html), [Controle de tráfego com ACLs de rede](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) | Completa | Revisada |
| 48 | `clf-c02-hard-02-v1/48` | 3 (3.2) | AC | AC | A pergunta cita a lista de endpoints globais da referência geral, de modo a diferenciar CloudFront/IAM de recursos multirregionais específicos do S3 e do endpoint geral do EC2. | endpoints globais, Amazon CloudFront, IAM, Amazon S3 Multi-Region Access Points, recursos regionais | [Endpoints globais de serviços AWS](https://docs.aws.amazon.com/general/latest/gr/rande.html#global-endpoints), [Distribuição de conteúdo no Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Identidades e permissões no AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html) | Completa | Revisada |
| 49 | `clf-c02-hard-02-v1/49` | 3 (3.3) | A | A | A revisão diferencia publicar e recuperar imagens em um registro da implantação que executa o contêiner em ECS, Lambda ou EC2. | Amazon ECR, registro de contêineres, imagens Docker, Amazon ECS | [Registros de imagens no Amazon ECR](https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html) | Completa | Revisada |
| 50 | `clf-c02-hard-02-v1/50` | 1 (1.2) | BC | BC | Elasticidade e escala horizontal são conceitos distintos. O novo enunciado pergunta quais opções apoiam a escala horizontal. O ELB distribui a carga, e um componente como EC2 Auto Scaling pode adicionar os destinos. | escala horizontal, escala vertical, elasticidade, Elastic Load Balancing, réplicas de leitura | [Distribuição de tráfego com Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html), [O que é o Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Réplicas de leitura no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html), [Definições do AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html) | Completa | Revisada |
| 51 | `clf-c02-hard-02-v1/51` | 2 (2.1) | B | B | A, C e D agora são atividades específicas do cliente. Isso evita confundir a operação do IAM ou a execução da criptografia padrão pelo serviço com a escolha, pelo cliente, de suas políticas e configurações. | modelo de responsabilidade compartilhada, pontos de presença, IAM, SSE-S3, SSE-KMS | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Regiões e zonas de disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Criptografia padrão de buckets S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-encryption.html) | Completa | Revisada |
| 52 | `clf-c02-hard-02-v1/52` | 1 (1.1) | B | B | Enunciado, alternativas e gabarito preservados. | Nuvem híbrida, Data center local, Modelo de implantação | [Modelos de implantação de computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/types-of-cloud-computing.html), [Soluções para nuvem híbrida na AWS](https://aws.amazon.com/hybrid/) | Completa | Revisada |
| 53 | `clf-c02-hard-02-v1/53` | 3 (3.6) | C | C | As três categorias gerais foram mantidas. O material atualizado esclarece que FSx File Gateway é uma variante legada de File Gateway e não está disponível para novos clientes. | AWS Storage Gateway, File Gateway, Tape Gateway, Volume Gateway | [Tipos de AWS Storage Gateway](https://aws.amazon.com/storagegateway/features/), [Disponibilidade do FSx File Gateway](https://docs.aws.amazon.com/filegateway/latest/filefsxw/create-file-gateway.html) | Completa | Revisada |
| 54 | `clf-c02-hard-02-v1/54` | 3 (3.7) | A | A | A alternativa C agora especifica a comparação com uma coleção conhecida, evitando sugerir identificação universal de pessoas. O gabarito da questão negativa continua sendo a transformação visual. | Amazon Rekognition, Análise de imagens, Detecção de texto, Comparação de faces | [Análise de imagens com Amazon Rekognition](https://docs.aws.amazon.com/rekognition/latest/dg/what-is.html), [Busca de rostos em coleções](https://docs.aws.amazon.com/rekognition/latest/dg/collections.html) | Completa | Revisada |
| 55 | `clf-c02-hard-02-v1/55` | 3 (3.7) | A | A | Redshift Spectrum também consulta arquivos no S3, e o Aurora oferece importação. A pergunta passa a explicitar consulta pontual sem preparar um data warehouse. Mantido o objetivo de distinguir Athena. | Amazon Athena, Amazon S3, SQL, Amazon Redshift Spectrum | [Consultas SQL com Amazon Athena](https://docs.aws.amazon.com/athena/latest/ug/what-is.html), [Consultas do Redshift Spectrum no S3](https://docs.aws.amazon.com/redshift/latest/dg/c-spectrum-overview.html) | Completa | Revisada |
| 56 | `clf-c02-hard-02-v1/56` | 3 (3.8) | CE | CE | O requisito de recursos nativos sem código distingue SNS de alternativas que usariam Lambda para programar um envio. A nota explica a confirmação da assinatura. | Amazon EC2, Amazon CloudWatch, CPUUtilization, Amazon SNS | [Alarme de utilização de CPU no EC2](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/US_AlarmAtThresholdEC2.html), [Notificações por e-mail com Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html) | Completa | Revisada |
| 57 | `clf-c02-hard-02-v1/57` | 3 (3.3) | B | B | Enunciado, alternativas e gabarito preservados. | AWS Elastic Beanstalk, PHP, Amazon EC2, Implantação de aplicações | [Plataforma PHP do Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create_deploy_PHP.container.html), [Implantação de aplicações no Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html) | Completa | Revisada |
| 58 | `clf-c02-hard-02-v1/58` | 3 (3.4) | B | B | Enunciado, alternativas e gabarito preservados. | Amazon RDS, Multi-AZ, Failover, Réplica de leitura | [Failover da instância Multi-AZ do RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html) | Completa | Revisada |
| 59 | `clf-c02-hard-02-v1/59` | 2 (2.2) | B | B | A formulação universal foi limitada aos tipos de recurso suportados. O AWS Config também precisa ser habilitado e configurado para registrar os tipos pertinentes. | AWS Config, Gravador de configuração, AWS CloudTrail, Auditoria | [Histórico e conformidade de recursos com AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html), [Seleção de tipos de recurso registrados pelo AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/select-resources.html) | Completa | Revisada |
| 60 | `clf-c02-hard-02-v1/60` | 3 (3.5) | C | C | A descrição ampla também podia se aplicar ao CloudFront. O cenário agora especifica IPs estáticos anycast e entrada TCP ou UDP para endpoints regionais. | AWS Global Accelerator, Anycast, TCP, UDP, Amazon CloudFront | [Introdução ao AWS Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html), [Distribuição de conteúdo com Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) | Completa | Revisada |
| 61 | `clf-c02-hard-02-v1/61` | 3 (3.6) | D | D | O cenário exige um sistema de arquivos NFS autônomo para distinguir EFS do S3 Files, que usa um bucket. A explicação distingue também anexação Multi-Attach e replicação EBS Multi-AZ. | Amazon EFS Regional, NFS, Amazon EBS, Amazon S3 Files, Zona de Disponibilidade | [Armazenamento compartilhado no Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html), [Destinos de montagem do EFS por zona](https://docs.aws.amazon.com/efs/latest/ug/accessing-fs.html), [Acesso a arquivos com o Amazon S3 Files](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files.html), [Volumes Amazon EBS Multi-AZ](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html) | Completa | Revisada |
| 62 | `clf-c02-hard-02-v1/62` | 1 (1.1) | A | A | O cenário especifica uma frota EC2 e distingue o serviço EC2 Auto Scaling do produto legado de planos. A AWS orienta a migração de planos legados para políticas de escalabilidade no serviço correspondente. | Elasticidade, Amazon EC2 Auto Scaling, Políticas de escalabilidade, Dimensionamento horizontal | [Escalabilidade com Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Migração de planos para políticas de escalabilidade](https://docs.aws.amazon.com/autoscaling/plans/userguide/migrate-scaling-plan.html) | Completa | Revisada |
| 63 | `clf-c02-hard-02-v1/63` | 3 (3.8) | B | B | Especifica um broker suportado e a necessidade de preservar seu protocolo. Isso fundamenta a migração para Amazon MQ sem prometer compatibilidade irrestrita com qualquer broker. | Amazon MQ, Apache ActiveMQ, Protocolo de mensageria, Migração | [Brokers gerenciados com Amazon MQ](https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/welcome.html), [Protocolos e migração de brokers no Amazon MQ](https://aws.amazon.com/amazon-mq/faqs/) | Completa | Revisada |
| 64 | `clf-c02-hard-02-v1/64` | 1 (1.1) | D | D | O enunciado passa a testar o modelo de consumo de uma capacidade pronta por API. A documentação caracteriza o Rekognition como serviço de análise para integração a aplicações e não depende de classificá-lo como um produto SaaS completo. | Amazon Rekognition, API gerenciada, Modelos de serviço em nuvem | [Análise de imagens com Amazon Rekognition](https://docs.aws.amazon.com/rekognition/latest/dg/what-is.html) | Completa | Revisada |
| 65 | `clf-c02-hard-02-v1/65` | 2 (2.3) | D | D | O par também existe nas credenciais temporárias de uma função assumida. O enunciado especifica longa duração e a explicação inclui o token e a recomendação de credenciais temporárias. | AWS IAM, Chave de acesso de longa duração, Função IAM, AWS STS | [Chaves de acesso para usuários IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Credenciais de segurança temporárias do AWS STS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html), [Funções IAM e credenciais temporárias](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html) | Completa | Revisada |

## Alterações na versão inglesa

As questões abaixo possuem ajustes no texto inglês ou em alternativas para manter a precisão técnica. As demais mantêm o enunciado e as alternativas recebidos.

### Questão 2

**Enunciado recebido**

Which of the following AWS services is essential for implementing security of resources in AWS Cloud?

**Enunciado revisado**

Which of the following AWS services lets you define who can call specific AWS service APIs and which resources they can access?

### Questão 3

**Enunciado recebido**

A gaming company is looking at a technology/service that can deliver a consistent low-latency gameplay to ensure a great user experience for end-users in various locations.  Which AWS technology/service will provide the necessary low-latency access to the end-users?

**Enunciado revisado**

A gaming company wants to host game servers closer to players in several metropolitan areas to reduce gameplay latency. It needs regional AWS infrastructure extensions with local compute and storage, independent of telecommunications provider sites. Which AWS technology or service fits?

### Questão 4

**Enunciado recebido**

Which tool will help you review your workloads against current AWS best practices for cost optimization, security, and performance improvement and then obtain advice to architect them better?

**Enunciado revisado**

Which AWS tool runs automated checks on account resources and generates best-practice recommendations across cost optimization, security, and performance?

### Questão 6

**Enunciado recebido**

Which of the following AWS services allows a database to have flexible schema and supports document data models?

**Enunciado revisado**

Which AWS database service natively combines a NoSQL key-value model with document attributes that can vary between items in the same table?

### Questão 7

**Enunciado recebido**

A company wants a fully managed, flexible, and scalable file storage system, with low latency access, for its Windows-based applications. Which AWS service is the right choice for the company?

**Enunciado revisado**

A company needs a fully managed, scalable file system for its Windows applications, with low-latency access over SMB and integration with Microsoft Active Directory. Which AWS service fits?

**Alternativa A recebida**

Amazon Elastic Block Storage (Amazon EBS)

**Alternativa A revisada**

Amazon Elastic Block Store (Amazon EBS)

### Questão 9

**Enunciado recebido**

Which AWS support plan provides access to a designated Technical Account Manager (TAM)?

**Enunciado revisado**

Among the current commercial AWS Support plans, which has the lowest published monthly minimum and includes a designated Technical Account Manager (TAM)?

**Alternativa B recebida**

AWS Enterprise On-Ramp Support

**Alternativa B revisada**

AWS Unified Operations

**Alternativa C recebida**

AWS Business Support

**Alternativa C revisada**

AWS Business Support+

**Alternativa D recebida**

AWS Developer Support

**Alternativa D revisada**

AWS Basic Support

### Questão 10

**Enunciado recebido**

Which of the following statements are correct about the AWS root user account? (Select two)

**Enunciado revisado**

Which two statements are correct about signing in to the AWS account root user for a standalone account with a configured root password? (Select two)

**Alternativa A recebida**

Root user access credentials are the email address and password used to create the AWS account

**Alternativa A revisada**

The account email address identifies the root user, and the current root password is the first authentication factor

**Alternativa E recebida**

It is highly recommended to enable Multi-Factor Authentication (MFA) for root user account

**Alternativa E revisada**

Use multi-factor authentication (MFA) to protect root user sign-in

### Questão 12

**Enunciado recebido**

An e-commerce company wants to assess its applications deployed on Amazon Elastic Compute Cloud (Amazon EC2) instances for vulnerabilities and deviations from AWS best practices. Which AWS service can be used to facilitate this?

**Enunciado revisado**

An e-commerce company wants to continuously scan its Amazon EC2 workloads for known software vulnerabilities and unintended network exposure. Which AWS service performs these scans?

### Questão 13

**Enunciado recebido**

An e-commerce company wants to store data from a recommendation engine in a database. As a Cloud Practioner, which AWS service would you recommend to provide this functionality with the LEAST operational overhead for any scale?

**Enunciado revisado**

An e-commerce company wants to store recommendation results in a managed database and fetch them by user ID with low latency. Traffic varies sharply, and the team wants to avoid provisioning database capacity. Which AWS service best fits?

### Questão 14

**Enunciado recebido**

An IT company wants to run a log backup process every Monday at 2 AM. The usual runtime of the process is 5 minutes. As a Cloud Practitioner, which AWS services would you recommend to build a serverless solution for this use-case? (Select two)

**Enunciado revisado**

An IT company needs a serverless log backup every Monday at 2 AM. The backup code usually runs for five minutes. It requires a dedicated recurring scheduler that invokes the code directly, with no maintenance window or workflow orchestrator. Which two AWS services meet these requirements? (Select two)

**Alternativa A recebida**

AWS Step Function

**Alternativa A revisada**

AWS Step Functions

**Alternativa B recebida**

Amazon Eventbridge

**Alternativa B revisada**

Amazon EventBridge

### Questão 15

**Alternativa B recebida**

AWS CloudWatch

**Alternativa B revisada**

Amazon CloudWatch

### Questão 18

**Enunciado recebido**

Which of the following is the correct statement regarding the AWS Storage services?

**Enunciado revisado**

Considering the native storage models of Amazon S3 general purpose buckets, Amazon EBS volumes, and Amazon EFS, which of the following statements is correct?

### Questão 19

**Enunciado recebido**

Which AWS compute service provides the EASIEST way to access resizable compute capacity in the cloud with support for per-second billing and access to the underlying OS?

**Enunciado revisado**

Which AWS compute service directly provides resizable virtual servers with administrative access to the guest operating system and per-second billing for supported configurations?

### Questão 22

**Enunciado recebido**

Which of the following AWS services are always free to use (Select two)?

**Enunciado revisado**

Which of the following AWS services have no additional service fee, although the resources they manage or monitor can still incur charges? (Select two)

### Questão 23

**Enunciado recebido**

Which of the following AWS services can be used to prevent Distributed Denial-of-Service (DDoS) attack? (Select three)

**Enunciado revisado**

Which of the following AWS services or service combinations can directly help mitigate distributed denial-of-service (DDoS) attacks against a public web application? (Select three)

### Questão 24

**Enunciado recebido**

According to the AWS Shared Responsibility Model, which of the following are responsibilities of the customer for Amazon RDS?

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which of the following is a customer responsibility when an organization requires its own key for encryption at rest in a standard Amazon RDS DB instance?

**Alternativa A recebida**

Database encryption

**Alternativa A revisada**

Choosing and governing a customer-managed KMS key for database encryption

**Alternativa B recebida**

Applying patches to the Amazon Relational Database Service (Amazon RDS) database

**Alternativa B revisada**

Manually installing database engine patches on the managed RDS host

### Questão 26

**Enunciado recebido**

Which AWS service can be used to provision resources to run big data workloads on Hadoop clusters?

**Enunciado revisado**

Which AWS service provisions and manages Hadoop clusters for big data workloads?

### Questão 27

**Enunciado recebido**

Which of the following options can be used to access and manage all AWS services (Select three)?

**Enunciado revisado**

Which of the following are general-purpose interfaces for accessing and managing AWS services? (Select three)

### Questão 28

**Enunciado recebido**

Which of the following statement is correct regarding the AWS pricing policy for data transfer charges into or out of an AWS Region?

**Enunciado revisado**

For ordinary Amazon EC2 traffic between an AWS Region and the public internet, which direction is billed for data transfer after any applicable free allowance is exhausted?

### Questão 29

**Enunciado recebido**

An organization is planning to move its infrastructure from the on-premises datacenter to AWS Cloud. As a Cloud Practioner, which options would you recommend so that the organization can identify the right AWS services to build solutions on AWS Cloud (Select two)?

**Enunciado revisado**

An organization is moving its on-premises infrastructure to AWS. It wants teams to discover and provision IT offerings already approved internally, and it wants guidance from AWS partners on choosing a solution. Which two options address these needs? (Select two)

### Questão 30

**Enunciado recebido**

A photo sharing web application wants to store thumbnails of user-uploaded images on Amazon Simple Storage Service (Amazon S3). The thumbnails are rarely used but need to be immediately accessible from the web application. The thumbnails can be regenerated easily if they are lost. Which is the most cost-effective way to store these thumbnails on Amazon Simple Storage Service (Amazon S3)?

**Enunciado revisado**

A photo sharing web application stores thumbnails on Amazon S3. Each thumbnail is above the minimum billable object size for S3 Infrequent Access, is retained for at least 30 days, is rarely read, and must be immediately accessible. The thumbnails can be regenerated if an Availability Zone is lost. Which option meets these requirements at the lowest storage rate per GB among the listed classes?

### Questão 31

**Enunciado recebido**

Which AWS service publishes up-to-the-minute information on the general status and availability of all AWS services in all the Regions of AWS Cloud?

**Enunciado revisado**

Which public AWS dashboard publishes AWS-reported events about the general availability and operation of AWS services by service and Region, without signing in to an AWS account?

### Questão 32

**Enunciado recebido**

Due to regulatory and compliance reasons, an organization is supposed to use a hardware device for any data encryption operations in the cloud. Which AWS service can be used to meet this compliance requirement?

**Enunciado revisado**

For compliance, an organization must use dedicated, single-tenant hardware security modules in its AWS environment, administer HSM users, and call the HSM directly through the PKCS #11 interface. Which AWS service provides those modules?

### Questão 33

**Enunciado recebido**

Which Amazon Elastic Compute Cloud (Amazon EC2) pricing model is the most cost-effective and flexible with no requirement for a long term resource commitment or upfront payment but still guarantees that instance would not be interrupted?

**Enunciado revisado**

Which listed Amazon EC2 purchase option fits an ordinary shared-tenancy instance with no long-term commitment or upfront payment, without exposure to interruption when AWS reclaims Spot capacity?

### Questão 34

**Enunciado recebido**

Which of the following statements is INCORRECT about AWS Auto Scaling?

**Enunciado revisado**

Which of the following statements is INCORRECT about the built-in capabilities of an Amazon EC2 Auto Scaling group?

### Questão 35

**Enunciado recebido**

A company's flagship application runs on a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances. As per the new policies, the system administrators are looking for the best way to provide secure shell access to Amazon Elastic Compute Cloud (Amazon EC2) instances without opening new ports or using public IP addresses.  Which tool/service will help you achieve this requirement?

**Enunciado revisado**

A company's flagship application runs on a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances. The system administrators need interactive shell access without allowing inbound connections to the instances or assigning them public IP addresses.  Which tool/service will help you achieve this requirement?

### Questão 36

**Enunciado recebido**

Multi-AZ deployment is an example of which of the following?

**Enunciado revisado**

What is the primary goal of a Multi-AZ deployment designed to keep a workload running when a single Availability Zone fails?

### Questão 38

**Enunciado recebido**

Which AWS service should be used when you want to run container applications, but want to avoid the operational overhead of scaling, patching, securing, and managing servers?

**Enunciado revisado**

Which option should be used to run continuously operating Amazon ECS tasks without managing the underlying EC2 instances or choosing instance types for their capacity?

### Questão 41

**Enunciado recebido**

Which AWS service enables users to find, buy, and immediately start using software solutions in their AWS environment?

**Enunciado revisado**

Which AWS service enables users to find, buy, and deploy third-party software solutions in their AWS environment?

### Questão 42

**Enunciado recebido**

What are the fundamental drivers of cost with AWS Cloud?

**Enunciado revisado**

According to the AWS pricing guide, what are the three fundamental drivers of cost with AWS Cloud?

### Questão 45

**Enunciado recebido**

Which Amazon Route 53 routing policy would you use to improve the performance for your customers by routing the requests to the AWS endpoint that provides the fastest experience?

**Enunciado revisado**

Which Amazon Route 53 routing policy selects a DNS record based on the lowest expected network latency among the configured AWS Regions?

### Questão 46

**Enunciado recebido**

A startup is looking for 24x7 phone based technical support for its AWS account. Which of the following is the MOST cost-effective AWS support plan for this use-case?

**Enunciado revisado**

A startup needs 24x7 technical support by phone for its AWS account. Among the AWS Support plans offered to new customers in commercial AWS Regions, which qualifying plan has the lowest published monthly minimum?

**Alternativa A recebida**

AWS Business Support

**Alternativa A revisada**

AWS Business Support+

### Questão 48

**Enunciado recebido**

Which of the following AWS services are global in scope? (Select two)

**Enunciado revisado**

According to the AWS General Reference list of global endpoints, which of the following services have a service endpoint that spans AWS Regions? (Select two)

### Questão 49

**Enunciado recebido**

Which AWS service can be used to store, manage, and deploy Docker container images?

**Enunciado revisado**

Which AWS service provides a managed container registry where a team can store and manage Docker images and pull them for deployments?

### Questão 50

**Enunciado recebido**

Which of the following are examples of Horizontal Scalability (aka Elasticity)? (Select two)

**Enunciado revisado**

Which of the following options can support horizontal scaling by using additional application targets or database readers? (Select two)

### Questão 51

**Alternativa A recebida**

Customer Data

**Alternativa A revisada**

Managing customer data and who may access it

**Alternativa C recebida**

Identity and Access Management

**Alternativa C revisada**

Configuring IAM permissions for customer workloads

**Alternativa D recebida**

Server-side Encryption (SSE)

**Alternativa D revisada**

Choosing server-side encryption settings for customer data

### Questão 54

**Alternativa C recebida**

Identify person in a photo

**Alternativa C revisada**

Identify a person in a photo by matching a face against a known collection

### Questão 55

**Enunciado recebido**

A data analytics company stores its data on Amazon Simple Storage Service (Amazon S3) and wants to do SQL based analysis on this data with minimum effort. As a Cloud Practitioner, which of the following AWS services will you suggest for this use case?

**Enunciado revisado**

A data analytics company stores its data on Amazon Simple Storage Service (Amazon S3) and wants to run ad hoc SQL queries directly on the files without setting up a data warehouse. As a Cloud Practitioner, which AWS service would you suggest for this use case?

### Questão 56

**Enunciado recebido**

The engineering team at an IT company wants to monitor the CPU utilization for its fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances and send an email to the administrator if the utilization exceeds 80%. As a Cloud Practitioner, which AWS services would you recommend to build this solution? (Select two)

**Enunciado revisado**

The engineering team at an IT company wants to monitor the CPU utilization for its fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances and send an email to the administrator if the utilization exceeds 80%. Which two AWS services provide the metric alarm and email notification using built-in features without custom code? (Select two)

### Questão 59

**Enunciado recebido**

An organization has a complex IT architecture involving a lot of system dependencies and it wants to track the history of changes to each resource. Which AWS service will help the organization track the history of configuration changes for all the resources?

**Enunciado revisado**

An organization has a complex IT architecture involving a lot of system dependencies and it wants to track the history of changes to each resource. Which AWS service will help the organization track the history of configuration changes for supported resources?

### Questão 60

**Enunciado recebido**

Which AWS service helps with global application availability and performance using the AWS global network?

**Enunciado revisado**

Which AWS service helps with global application availability and performance using the AWS global network and provides static anycast IP addresses as entry points for TCP or UDP traffic to regional application endpoints?

### Questão 61

**Enunciado recebido**

A fleet of Amazon EC2 instances spread across different Availability Zones (AZ) needs to access, edit and share file-based data stored centrally on a system. As a Cloud Practitioner, which AWS service would you recommend for this use-case?

**Enunciado revisado**

A fleet of Amazon EC2 instances spread across different Availability Zones (AZ) needs to access, edit and share file-based data stored centrally on a standalone managed NFS file system with no associated object storage bucket. As a Cloud Practitioner, which AWS service would you recommend for this use-case?

### Questão 62

**Enunciado recebido**

Which AWS technology/service helps you to scale your resources to match supply with demand while still keeping your cloud solution cost-effective?

**Enunciado revisado**

Which AWS service automatically adjusts the number of Amazon EC2 instances in an application fleet to match demand and avoid paying for unnecessary capacity?

**Alternativa A recebida**

AWS Auto Scaling

**Alternativa A revisada**

Amazon EC2 Auto Scaling

### Questão 63

**Enunciado recebido**

A company is using a message broker service on its on-premises application and wants to move this messaging functionality to AWS Cloud. Which of the following AWS services is the right choice to move the existing functionality easily?

**Enunciado revisado**

A company is using an Apache ActiveMQ message broker service in its on-premises application and wants to move this messaging functionality to AWS Cloud while preserving the broker protocol supported by its clients. Which of the following AWS services is the right choice to move the existing functionality easily?

### Questão 64

**Enunciado recebido**

Which of the following AWS services comes under the Software as a Service (SaaS) Cloud Computing Type?

**Enunciado revisado**

Which of the following AWS services provides a ready-to-use image and video analysis API, so an application team can consume that capability without deploying its own analysis software?

### Questão 65

**Enunciado recebido**

Access Key ID and Secret Access Key are tied to which of the following AWS Identity and Access Management (AWS IAM) entities?

**Enunciado revisado**

Long-term access keys, made up of an Access Key ID and a Secret Access Key, are tied to which of the following AWS Identity and Access Management (AWS IAM) entities?

## Diagramas didáticos

**Questão 14. Execução programada de tarefas.**

```mermaid
flowchart LR
  Schedule["Regra semanal · segunda, 02:00"] --> Scheduler["EventBridge Scheduler"]
  Scheduler --> Lambda["Função Lambda"]
  Lambda --> Backup["Processo de backup de logs"]
```

**Questão 35. Sessão gerenciada sem portas de entrada para SSH.**

```mermaid
flowchart LR
  Admin["Pessoa administradora"] --> SSM["Systems Manager Session Manager"]
  Node["Instância EC2 gerenciada"] -->|"Conexão iniciada pelo agente"| SSM
```

**Questão 56. Alarme de utilização da CPU com notificação por e-mail.**

```mermaid
flowchart LR
  EC2["Métrica CPUUtilization da instância EC2"] --> CW["Alarme CloudWatch · limite de 80%"]
  CW -->|"Transição para ALARM"| Topic["Tópico Amazon SNS"]
  Topic --> Subscriber["E-mail inscrito e confirmado"]
```

**Questão 61. Sistema de arquivos compartilhado em duas zonas.**

```mermaid
flowchart LR
  subgraph A["Zona de Disponibilidade 1"]
    Client1["Cliente NFS 1"]
    Mount1["Destino de montagem 1"]
    Client1 --> Mount1
  end
  subgraph B["Zona de Disponibilidade 2"]
    Client2["Cliente NFS 2"]
    Mount2["Destino de montagem 2"]
    Client2 --> Mount2
  end
  Mount1 --> EFS["Sistema de arquivos EFS Regional"]
  Mount2 --> EFS
```

**Questão 60. Ponto de entrada para aplicação em várias Regiões.**

```mermaid
flowchart LR
  User["Cliente TCP ou UDP"] --> Accelerator["Global Accelerator · IPs anycast estáticos"]
  Accelerator -->|"Rede global AWS"| East["Endpoint regional A"]
  Accelerator -->|"Rede global AWS"| West["Endpoint regional B"]
```
