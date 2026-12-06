# Biblioteca AWS Visual V2

> A linguagem visual atual está em [Visual Learning Experience V3](biblioteca-aws-visual-v3.md). Este registro preserva as decisões e evidências da V2 e da V2.1.

A Biblioteca abre por certificação em `?biblioteca=certificacoes`. O recorte CLF-C02 apresenta as 111 fichas, 19 categorias, 34 fundamentos, 28 comparações e 226 Flashcards do catálogo revisado. Os alunos podem navegar por cartões de categoria ou consultar serviços em lista agrupada. A busca cruza serviços e fundamentos, e as fichas usam índice de leitura e vínculos para revisão e simulados.

| Nível | Certificação | Guia consultado | Biblioteca |
| --- | --- | --- | --- |
| Foundational | Cloud Practitioner (CLF-C02) | [1.3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-revisions.html) | Disponível |
| Foundational | AI Practitioner (AIF-C01) | [1.2](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-revisions.html) | Em preparação |
| Associate | Solutions Architect (SAA-C03) | [1.1](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-revisions.html) | Em preparação |
| Associate | Developer (DVA-C03) | [Edição vigente desde 1º de dezembro de 2026](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/dva-03-comparison.html) | Em preparação |

As associações ao guia usam os IDs das entidades e registram certificação, versão, domínios, tarefas, escopo, profundidade e revisão. As tarefas do recorte CLF-C02 correspondem à revisão existente e aos vínculos dos Flashcards de serviço. O recorte seleciona as fichas com associação revisada para a edição solicitada. As três certificações em preparação têm zero conteúdos revisados. `?biblioteca=` e `?biblioteca=clf-c02` abrem o catálogo CLF-C02. Os links das fichas, tópicos, seleções do Comparador e sessões de Flashcards mantêm seus endereços. [Guias de exame da AWS](https://docs.aws.amazon.com/aws-certification/latest/examguides/) · [Correspondência CLF-C02](biblioteca-aws.md#correspondência-individual)

## Ícones e condições de uso

O registro em [catalog.js](../frontend/assets/aws-icons/catalog.js) fixa o pacote **2026-07-31**, versão vinculada pela página oficial consultada. O SHA-256 é `d2d166c453526471749d520e0db022c459abef759d2946cf2dd1d1c992dc6526`. Os slugs e aliases canônicos continuam no catálogo das fichas. A seleção preserva as cores, as proporções e os bytes dos SVGs correspondentes. **Origem e atribuição** Amazon Web Services, AWS Architecture Icons. [Fonte oficial](https://aws.amazon.com/architecture/icons/)

| Uso | Decisão |
| --- | --- |
| Educação e diagramas | A página da AWS permite a clientes e parceiros usar o kit em diagramas e indica seu uso em materiais explicativos, incluindo apresentações e fichas técnicas. O portal usa a seleção no contexto dos exemplos didáticos e na identificação dos serviços e categorias descritos nas fichas. [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/) |
| Arquivos originais | A autorização descrita é de uso em materiais. Os originais são adquiridos diretamente da AWS durante o build e os SVGs selecionados são empacotados na release do portal. O Git contém o registro de aquisição e os desenhos autorais da VPC. [Diretrizes de marcas AWS, §§ 3–6, 9 e 15](https://aws.amazon.com/trademark-guidelines/) |
| Imagens de certificações | A AWS reserva as marcas de certificação para titulares apresentarem a própria credencial. A Biblioteca usa pictogramas do portal e os nomes e códigos dos exames em texto. [Política de badges e marcas](https://aws.amazon.com/certification/policies/general-policies/#brand-usage-and-guidelines) |

O build seleciona **171 SVGs oficiais únicos**. São 105 de serviços, 19 de categorias, 34 de recursos ou símbolos genéricos, 8 variantes Dark desses símbolos gerais e 5 de grupos. As variantes Dark entraram na [V3](biblioteca-aws-visual-v3.md) para o tema escuro. Seis fichas usam o ícone oficial da categoria, conforme a [matriz de cobertura](matriz-biblioteca-aws-visual-v2.tsv). Participantes conceituais do Comparador podem usar o pictograma neutro do portal. Nos Flashcards, a ficha associada empresta seu ícone somente na resposta revelada.

O empacotador verifica origem, SHA-256, entradas ZIP, paths da release, duplicatas e SVGs passivos. Em um ambiente sem rede, forneça o ZIP oficial verificado pela variável `AWS_ARCHITECTURE_ICON_PACKAGE`. O navegador usa os SVGs e o código do mesmo prefixo versionado da aplicação. Cartões e listas usam carregamento preguiçoso de imagens, e as arquiteturas próprias das fichas carregam ao entrar em uma ficha. A adição ao `dist` bruto é de cerca de **0,66 MB** sobre a main `fd783a7`, dos quais cerca de **0,56 MB** correspondem ao registro e aos ícones oficiais. [Empacotador](../scripts/package_aws_library_assets.py) · [Matriz de cobertura](matriz-biblioteca-aws-visual-v2.tsv)

Para atualizar a seleção, consulte o link de aquisição oficial, fixe a versão e o hash e ajuste o registro e a lista explícita do build. Gere a matriz com `node scripts/build-aws-library-matrix.mjs`. A saída contém as 111 fichas, as 19 categorias e os 28 grupos de comparação.

## Diagramas

| Alternativa avaliada | Resultado |
| --- | --- |
| SVG renderizado pelo portal | Gera diagramas a partir de nós, limites e conexões. O Comparador monta o gráfico de acordo com os participantes selecionados. |
| Exportação do draw.io | Gera um desenho fixo, editável na preparação e distribuído como SVG autocontido. |
| Híbrida | Implementada. A VPC usa exportações clara e escura do draw.io, com ícones da release sobrepostos pelo portal. Os demais diagramas novos usam o renderizador SVG. |

A entrega V2 publicou **16 diagramas originais em 21 fichas** e **6 comparações com diagramas novos**. As outras 90 fichas mantêm as etapas didáticas documentadas. Entre as 22 comparações restantes, 18 têm percursos existentes e quatro têm tabelas e cenários. Os oito fundamentos prioritários receberam exposições ou tabelas com ícones. As arquiteturas são exemplos didáticos, com sentido de fluxo, limites, legenda, expansão e descrição textual. Em telas estreitas, a rolagem da figura é local. [Cobertura por item](matriz-biblioteca-aws-visual-v2.tsv)

O modelo editável da [VPC](diagrams/biblioteca-aws/vpc.drawio) deriva dos nós, limites e conexões definidos em [services.js](../frontend/data/aws-library/diagrams/services.js). Para mudar a topologia usada pelo portal, edite o modelo JS e regenere o editável e os dois SVGs com o Desktop **32.7.4**.

```sh
node scripts/export-aws-vpc.mjs /caminho/para/drawio
python3 -B scripts/build_frontend.py
```

O exportador remove a declaração DTD e o CSS redundante gerado pela ferramenta. A validação de SVG ocorre no build. O uso de draw.io fica restrito à preparação dos arquivos. [Diagramas AWS](https://www.drawio.com/docs/diagram-types/aws-diagrams/) · [Exportação SVG](https://www.drawio.com/docs/manual/export/export-to-svg/) · [Modo incorporado avaliado](https://www.drawio.com/docs/reference/embed-mode/) · [Desktop](https://github.com/jgraph/drawio/wiki/Desktop-App)

A topologia de saída por NAT usa um gateway público por AZ. A instância standby de RDS Multi-AZ replica dados e serve à contingência. O Lambda consulta o SQS por meio do mapeamento de origem de eventos. A tabela global ilustra replicação com consistência eventual multirregional. A origem S3 privada do CloudFront usa OAC. [VPC e NAT](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-private-subnets-nat.html) · [RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html) · [Lambda e SQS](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html) · [DynamoDB Global Tables](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html) · [CloudFront e OAC](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)

## Evidências antes e depois da V2

As imagens foram capturadas em Chromium, em um prefixo local de release e com dados sintéticos. A base anterior é `fd783a7`, que já contém os Flashcards. A revisão em navegador incluiu foco por teclado, expansão e retorno do foco, seleções compartilháveis, temas Claro, Escuro e Sistema, largura de 320 px e fonte base ampliada a 200%.

| Vista | Antes | Depois |
| --- | --- | --- |
| Entrada da Biblioteca | [Catálogo anterior](images/biblioteca-aws-visual-v2/01-certificacoes-antes.jpg) | [Quatro certificações](images/biblioteca-aws-visual-v2/01-certificacoes-depois.jpg) |
| Categorias CLF-C02 | [Antes](images/biblioteca-aws-visual-v2/02-categorias-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/02-categorias-depois.jpg) |
| Serviços de computação | [Antes](images/biblioteca-aws-visual-v2/03-servicos-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/03-servicos-depois.jpg) |
| EC2 e arquitetura | [Antes](images/biblioteca-aws-visual-v2/04-ec2-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/04-ec2-depois.jpg) |
| VPC e arquitetura | [Antes](images/biblioteca-aws-visual-v2/05-vpc-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/05-vpc-depois.jpg) |
| Fluxo de SQS | [Antes](images/biblioteca-aws-visual-v2/06-sqs-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/06-sqs-depois.jpg) |
| Comparador de armazenamento | [Antes](images/biblioteca-aws-visual-v2/07-armazenamento-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/07-armazenamento-depois.jpg) |
| Comparador de mensageria | [Antes](images/biblioteca-aws-visual-v2/08-mensageria-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/08-mensageria-depois.jpg) |
| Responsabilidade compartilhada | [Antes](images/biblioteca-aws-visual-v2/09-responsabilidade-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/09-responsabilidade-depois.jpg) |
| Tema Claro | [Antes](images/biblioteca-aws-visual-v2/10-claro-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/10-claro-depois.jpg) |
| Tema Escuro | [Antes](images/biblioteca-aws-visual-v2/11-escuro-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/11-escuro-depois.jpg) |
| Mobile a 390 px | [Antes](images/biblioteca-aws-visual-v2/12-mobile-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/12-mobile-depois.jpg) |
| Leitura a 320 px com texto a 200% | [Antes](images/biblioteca-aws-visual-v2/13-texto-200-antes.jpg) | [Depois](images/biblioteca-aws-visual-v2/13-texto-200-depois.jpg) |


## Expansão V2.1

São **28 novos diagramas de serviços em 37 fichas prioritárias**. O catálogo passa a ter **44 diagramas distintos em 58 das 111 fichas**. A matriz diferencia as formas de representação e registra o motivo do formato textual. [Matriz de cobertura por ficha, comparação e fundamento](matriz-biblioteca-aws-visual-v2.tsv)

| Representação nas fichas | Fichas |
| --- | ---: |
| Arquitetura gráfica própria, incluindo a VPC exportada do draw.io | 28 |
| Arquitetura gráfica compartilhada | 16 |
| Fluxo de processo em SVG, incluindo processos compartilhados | 14 |
| Explicação textual com componentes, etapas e resultado | 53 |

Os novos exemplos cobrem contêineres, bancos de dados, armazenamento e recuperação, redes, segurança, analytics, IA, gerenciamento e migração. Os cenários compartilhados mostram o papel da ficha aberta. Entre eles, ECR, ECS e Fargate usam o percurso da imagem até a execução da API. GuardDuty, Inspector, Macie e Security Hub mostram achados especializados usados na triagem.

O Comparador recebeu seis diagramas para **IAM, Cognito e IAM Identity Center**, **PrivateLink, Transit Gateway e VPC Peering**, **Athena, Redshift, Glue e EMR**, **Direct Connect e VPN**, **Backup e Elastic Disaster Recovery** e **Polly, Transcribe e Translate**. São **12 grupos com SVG**. A tabela, os fluxos e os cenários seguem a seleção atual. A analogia identifica que se refere ao grupo completo. Dois fundamentos reutilizam visualizações do Comparador, [DNS e conectividade](../frontend/data/aws-library/clf-c02/fundamentals/domain-3.js#L336) e [analytics](../frontend/data/aws-library/clf-c02/fundamentals/domain-3.js#L407).

Na ficha de EC2, um ALB ocupa duas sub-redes públicas e as instâncias e o RDS permanecem privados. O cliente usa HTTPS, e HTTP do balanceador até o backend é uma escolha deste exemplo. A ficha SQS distingue fan-out de pedidos com SNS do exemplo de geração de relatórios no S3. A VPC distingue saída por NAT do exemplo com entrada por ALB. Em Lambda, o diagrama mostra uma API de catálogo, e o exemplo da ficha explica a geração de miniaturas iniciada por um evento no S3. Os exemplos explicitam resultados, limitações e fontes na descrição do diagrama. [ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html) · [Lambda e SQS](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html) · [VPC e NAT](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-private-subnets-nat.html)

Os módulos temáticos de [diagramas](../frontend/data/aws-library/diagrams/) usam o renderizador SVG existente. A topologia editável da VPC continua com exportações do draw.io. Após alterar um catálogo visual, gere a matriz com `node scripts/build-aws-library-matrix.mjs`. O teste de integridade compara a matriz versionada com os dados reais e verifica IDs, ícones, roteiros e fontes da expansão.

O pacote AWS permanece fixado na versão **2026-07-31**. Um build com download oficial e cache vazio e um build offline com o ZIP verificado produziram os mesmos **163 SVGs**, byte a byte. Com origem indisponível e cache vazio, o build falhou ao adquirir os ícones. Com SHA-256 diferente do registrado, o build recusou o ZIP. As duas falhas foram verificadas em cópias limpas e ocorreram antes da gravação dos ícones.

O inventário do artefato versionado passou de **297 para 300 arquivos**, com acréscimo de **80.431 bytes (+1,002%)** usando a mesma configuração sintética da base `59d64be`. Os três módulos temáticos são os únicos arquivos adicionais da release. As capturas são documentação do repositório.

### Evidências da V2.1

As capturas usam dados sintéticos e um prefixo de release local. A validação em Chromium incluiu Claro, Escuro e Sistema, teclado, ampliação, retorno de foco, rolagem horizontal local e leitura a 320 px com fonte base a 200%.

| Vista | Captura |
| --- | --- |
| EC2 em duas AZs e exemplo do catálogo | [Desktop claro](images/biblioteca-aws-visual-v21/ec2-desktop-claro.jpg) |
| SQS com cenários separados | [Desktop escuro](images/biblioteca-aws-visual-v21/sqs-cenarios-desktop-escuro.jpg) |
| Escolha entre conectividade de serviço, hub e peering | [Comparador de redes](images/biblioteca-aws-visual-v21/comparador-redes-claro.jpg) |
| Achados de segurança e triagem | [Security Hub escuro](images/biblioteca-aws-visual-v21/security-hub-escuro.jpg) |
| Endpoint privado no celular | [PrivateLink mobile](images/biblioteca-aws-visual-v21/privatelink-mobile.jpg) |
| Análise e preparação de dados | [Fundamento de analytics](images/biblioteca-aws-visual-v21/fundamento-analytics-claro.jpg) |
| Ampliação da figura | [Transit Gateway ampliado](images/biblioteca-aws-visual-v21/transit-gateway-ampliado-claro.jpg) |
