# Biblioteca AWS · Visual Learning Experience V4

A V4 parte da main `b16e8ab` (PR #54, deploy #59) e fecha as lacunas da pesquisa de minimalismo e comunicação visual feita sobre `a9fe6d6`. Não é um novo redesenho: a fundação da V3 continua, e nenhum conteúdo editorial sai da página. [Matriz dos 30 achados](biblioteca-aws-visual-v4-achados.tsv) · [Matriz de cobertura](matriz-biblioteca-aws-visual-v2.tsv) · [Visual V3](biblioteca-aws-visual-v3.md)

Continuam como estavam: a retirada das falsas siglas dos cabeçalhos, as palavras-chave e os nomes de busca, o aprofundamento progressivo, os 44 diagramas de serviços, as 12 comparações desenhadas, os 82 percursos tipados, os 111 exemplos, as oito ilustrações conceituais e as funcionalidades existentes.

## O que mudou para o aluno

| Área | Mudança | Achados |
| --- | --- | --- |
| Ícones | Os ícones oficiais não têm mais placa branca em nenhuma superfície. No tema escuro, os oito ícones gerais de glifo escuro usam a variante Dark publicada pela AWS. | A-07 |
| Conexões | Cada conexão tem um tipo com traço, ponta e legenda próprios. Encaminhamento de tráfego de rede, chamadas de aplicação, eventos, consultas, respostas, replicação e associação não se confundem mais. | A-06 |
| Celular | EC2, VPC, SQS, Lambda e S3 ganham um arranjo estreito. O diagrama ocupa a largura do celular, sem rolagem lateral e com texto de 12 px ou mais. | A-08 |
| Fichas | No celular, "O que é" começa em 594 px na EC2 (antes, 1.029 px). As ações de leitura ficam no fim da leitura e o exemplo que repetia o diagrama da EC2 fica sob demanda. | A-01, A-02, A-23 |
| Fundamentos | A ilustração vem logo após a explicação. Como distinguir, palavras-chave e erros comuns ficam sob "Para a prova". | A-03, A-18, A-20, LIB-01 |
| Comparador | As etapas de cada opção ficam embaixo da sua raia. No celular, cada opção mostra a própria raia e a tabela pode ser consultada por dimensão. | A-10, A-11 |

## Ícones oficiais sem placa

Uma única função resolve a variante oficial por tema para as placas de ícone, os percursos tipados e os diagramas (`awsIconVariants` em `frontend/aws-library-icons.js`). Uma única regra de CSS mostra só a variante do tema resolvido, inclusive no tema Sistema.

- A placa deixou de pintar fundo; as áreas externas ao desenho oficial ficam transparentes.
- Os quadrados coloridos dos ícones de serviço e de categoria fazem parte do arquivo e continuam iguais.
- Não há filtro, recoloração nem rasterização; os arquivos são os SVGs verificados do pacote 2026-07-31.
- Verificação em navegador no catálogo, nas fichas, nos fundamentos, no Comparador, nos Flashcards e nos desafios, nos temas Escuro, Sistema e Claro: nenhuma placa sob ícone oficial e nenhuma variante do outro tema visível.

A composição das telas de Flashcards e desafios continua com as OP 5 e OP 4; só o componente compartilhado mudou.

## Semântica das conexões

| Tipo | Traço | Ponta | Quando usar | Exemplo |
| --- | --- | --- | --- | --- |
| Fluxo principal | contínuo | cheia | Dados ou ação, quando a forma de comunicação não é o objeto de estudo | Glue lê os CSV e grava Parquet |
| Chamada síncrona | contínuo | cheia | Comunicação de aplicação em que quem chama aguarda a resposta | ALB → instância "HTTP"; API Gateway → Lambda |
| Encaminhamento de tráfego de rede | contínuo, mais espesso | aberta | Pacotes que seguem a rota por gateways, NAT, VPN, Direct Connect, Transit Gateway, endpoints e Global Accelerator | Instância → NAT gateway → internet gateway |
| Resposta | tracejado curto e fino | aberta | O retorno a quem iniciou a comunicação | Lambda → API Gateway → cliente; NAT → instância |
| Mensagem assíncrona | tracejado longo | aberta | A mensagem fica guardada até ser consumida | Fila → DLQ "Redrive" |
| Evento ou notificação | pontilhado | cheia | A origem publica e não aguarda o destino | Tópico SNS → filas; regra do EventBridge → destino |
| Consulta (poll) | traço e ponto | cheia | O consumidor busca os dados na origem | Mapeamento de origem de eventos do Lambda → fila SQS |
| Replicação | linha dupla | cheia | Cópia para recuperação ou alta disponibilidade | RDS primário → standby; DMS |
| Caminho que não acontece | tracejado com ✕ | sem ponta | Mostrar o que é bloqueado | Internet ✕ instância privada |
| Associação | contínuo fino | sem ponta | Relação sem fluxo de dados | Bucket — objeto; ACL web — distribuição |

Regras do modelo (`frontend/data/aws-library/diagrams/graph.js`):

- O tipo vem do significado técnico de cada conexão, nunca do nome do serviço.
- "Fluxo principal" e "chamada síncrona" usam o mesmo traço e por isso não aparecem no mesmo diagrama.
- A legenda mostra só os tipos usados, com uma amostra desenhada pelas mesmas classes das conexões.
- A descrição textual nomeia o tipo de cada conexão.
- Sentido da seta: chamada, tráfego e evento vão de quem inicia ao destino. A resposta volta a quem iniciou. A consulta vai do consumidor à origem consultada.

As 220 conexões dos 56 diagramas (158 em 44 diagramas de serviço e 62 em 12 comparações) foram classificadas uma a uma. O resultado fica registrado em `tests/fixtures/aws-diagram-edge-kinds.json`: fluxo principal 79, chamada síncrona 42, tráfego de rede 33, evento 22, replicação 15, resposta 9, associação 8, mensagem assíncrona 6, consulta 4 e caminho bloqueado 2.

**Revisão de redes (OP 3).** No rascunho, as conexões IPv4 com NAT e internet gateway apareciam como chamadas síncronas. Agora encaminham tráfego de rede, assim como Direct Connect, VPN, Transit Gateway, endpoint de interface e Global Accelerator. Na EC2, o caminho até o ALB passa pelo internet gateway como tráfego; o ALB e a aplicação fazem chamadas de aplicação.

**Mudanças de topologia.** Cada uma vem do texto da própria lição ou do resumo do diagrama.

| Diagrama | Mudança | Texto que sustenta |
| --- | --- | --- |
| API serverless com Lambda e DynamoDB | Resposta Lambda → API Gateway → cliente | "O resultado retorna ao cliente como resposta da API." |
| Distribuição de pedidos com SNS, SQS e Lambda | Consulta Lambda → fila, separada do lote que segue à função | "Um mapeamento de origem de eventos consulta a fila de pedidos e invoca o Lambda em lotes." |
| Posições de veículos (Kinesis) | Consulta Lambda → fluxo | "O mapeamento de origem do Lambda lê registros do stream em lotes." |
| VPC com saída à internet por zona | Respostas NAT → instância nas duas zonas; internet ✕ instância privada | "As respostas voltam pelo NAT…"; "As instâncias privadas ficam sem entrada direta da internet." |
| Route 53 | Resolvedor → navegador; o sentido da saúde do alvo passa a partir do Route 53 | "O resolvedor repassa a resposta ao navegador."; "o Route 53 avalia a saúde dos alvos" |
| PrivateLink | O segredo volta pelo endpoint até a aplicação | "devolve o segredo à aplicação autorizada" |
| Proteção de borda (WAF) | Requisições bloqueadas não chegam à origem | "Requisições bloqueadas pela regra não chegam ao balanceador" |
| Data lake (Glue e Athena) | Esquema segue do Data Catalog ao Athena, no sentido dos demais dados | "O Athena usa esse esquema…" |
| Comparador de mensageria | Consulta do consumidor à fila SQS | rótulo da raia "Consulta a fila" |

O teste de topologia compara os 70 grafos com a main e só aceita essas mudanças. A correção do Textract continua: a aplicação chama AnalyzeExpense com a referência do objeto e recebe os campos; nenhum evento parte do objeto.

## Arranjos estreitos

O modelo declara `layouts.narrow` no próprio diagrama. O arranjo define só posições: centro e largura de rótulo dos nós, rotas das conexões e folga dos limites. Nós, conexões, limites, títulos, tipos, etapas e textos continuam vindo do modelo principal, sem segunda fonte de verdade. A função `arrangement()` rejeita nó sem posição e conexão desconhecida, e os testes exigem topologia idêntica entre os arranjos e a mesma geometria válida (sem sobreposição, rotas ortogonais, títulos dentro dos limites).

| Diagrama | Amplo | Estreito | Como se organiza no celular |
| --- | --- | --- | --- |
| EC2 em duas zonas | 856 × 960 | 336 × 1.144 | As zonas seguem lado a lado, com títulos de limite em duas linhas. As consultas da zona B e a replicação passam por corredores abaixo das zonas. |
| VPC com saída à internet | 856 × 752 | 336 × 1.176 | As zonas ficam empilhadas. A saída sobe pela coluna central, as respostas descem à direita e o caminho bloqueado entra pela esquerda. |
| SNS, SQS e Lambda | 928 × 416 | 328 × 840 | O percurso principal desce pela coluna da esquerda; auditoria e DLQ ficam à direita. |
| API com Lambda | 912 × 192 | 264 × 800 | A chamada desce e a resposta sobe pelo mesmo caminho, com os rótulos ao lado de cada linha. |
| Objetos no S3 | 888 × 192 | 208 × 800 | Aplicação, API, bucket e objeto em sequência vertical. |

No celular, o desenho estreito usa a faixa lateral de 15 px da coluna. A escala fica entre 0,95 (320 px) e 1,25. "Ampliar" continua abrindo o arranjo amplo com rolagem local, e Esc devolve o foco ao botão; a correção do fechamento do modal feita pela OP 4 em `app.js` não foi alterada.

Os outros 39 diagramas mantêm "Ampliar" e a rolagem local. Um arranjo estreito legível exige posicionar cada diagrama à mão, como nos cinco acima; a EC2, com 8 nós e 9 limites, mostrou o limite prático de cerca de 340 px sem perder rótulos. A VPC continua exportada do draw.io no arranjo amplo, com etapas numeradas e sem destaque interativo; o arranjo estreito é desenhado pelo renderizador.

## Composição das páginas

**Fichas.** No celular (390 × 844, modo demonstração, com a barra de 58 px):

- o ícone de 40 px fica ao lado do nome, e a marca "Essencial" entra na linha de metadados;
- o link do guia oficial sai do cabeçalho, porque já é o primeiro item de "Referências oficiais";
- "Marcar leitura como concluída", "Favoritar" e o aviso "As marcações ficam nesta aba durante a sessão." vão para o fim da leitura, antes da navegação seguinte; nada é ocultado;
- o índice recolhe em "Nesta ficha (8 seções)", e as áreas da Biblioteca ficam numa linha com rolagem própria.

Com isso, "O que é" sai de 1.029 px para 594 px na EC2 e no S3, e para 542 a 638 px nas demais fichas medidas. Na composição de teste com as branches da OP 4 e da OP 5, que reduz o topo, fica em 563 px na EC2 e no S3, 582 px em SQS e VPC, 511 px no Lambda e 607 px no IAM, cujo resumo ocupa três linhas.

O exemplo da EC2 repetia o cenário, os componentes e o percurso do diagrama. Ele passa a ser a versão em texto do diagrama, em "Aprofundar", depois das etapas. Exemplos com outro cenário continuam visíveis, como em SQS, Lambda, VPC, S3, Athena e IAM. Candidatos para a OP 3 avaliar: DMS, Transform MGN, EMR, ElastiCache, Kinesis, Aurora, Config, Redshift e CloudTrail. Os fundamentos relacionados mostram seis links e o restante em "Mais N".

**Fundamentos.** A ilustração vem logo após "Entenda o conceito". Como distinguir, palavras-chave e erros comuns ficam sob "Para a prova" e mantêm os endereços diretos de antes. As seções deixam de ser cartões (43 → 31 caixas e 14 → 12 títulos de seção na responsabilidade compartilhada).

- **Responsabilidade compartilhada.** A linha "Código e configuração do serviço" passou a "Código da aplicação e configurações do cliente", para não sugerir que o cliente responde pelo código interno do S3 (OP 3). As células do RDS e do Lambda em "Sistema operacional e plataforma" ganharam notas coerentes com a tabela detalhada, que não muda. A confirmação técnica final fica com a OP 3.
- **LIB-01.** A diferença entre Compute Savings Plans e EC2 Instance Savings Plans volta à camada essencial dos modelos de compra, porque decide questões existentes (Difícil 6, questão 52; Muito difícil 2, questão 48). As regras das Reserved Instances seguem em "Aprofundar".

**Comparador.** As etapas de cada opção ficam embaixo da sua raia, alinhadas com ela nas telas largas. A seção "Etapas dos fluxos", que repetia as trilhas, sai. No celular, cada opção mostra a própria raia, sem rolagem, e a tabela oferece "Comparar por dimensão", uma dimensão por vez, com "Todas as dimensões" e a tabela inteira na impressão.

**Escolha rápida (A-21).** Continua fora do produto. A OP 3 aprovou só as perguntas individuais de S3 e Step Functions; as demais precisam de requisitos mais específicos. A revisão técnica encontrou dois problemas no protótipo:

- o EventBridge também entrega o mesmo evento a vários destinos;
- o SNS também filtra pelo conteúdo, com políticas de filtro.

A regra "a primeira resposta sim indica o serviço" trataria o SNS como sempre melhor para distribuição e não será usada enquanto houver mais de um serviço capaz de atender ao requisito.

## Evidências

Capturas equivalentes da main `b16e8ab` e desta branch, com as mesmas rotas, larguras, temas e ampliação (`scripts/capture-visual-learning.mjs`). Estão em `docs/images/biblioteca-aws-visual-v4/`.

| Tela | Achado | Arquivos |
| --- | --- | --- |
| Ficha EC2, primeira tela em 390 × 844 | A-01 | [antes](images/biblioteca-aws-visual-v4/01-ficha-ec2-celular-primeira-tela-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/01-ficha-ec2-celular-primeira-tela-depois.jpg) |
| Diagrama da EC2 em 390 px: rolagem local × arranjo estreito | A-08 | [antes](images/biblioteca-aws-visual-v4/02-ficha-ec2-celular-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/02-ficha-ec2-celular-diagrama-depois.jpg) |
| Diagrama da VPC em 390 px, com respostas e entrada bloqueada | A-06, A-08 | [antes](images/biblioteca-aws-visual-v4/03-ficha-vpc-celular-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/03-ficha-vpc-celular-diagrama-depois.jpg) |
| Diagrama do SQS em 390 px, com a consulta do mapeamento | A-06, A-08 | [antes](images/biblioteca-aws-visual-v4/04-ficha-sqs-celular-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/04-ficha-sqs-celular-diagrama-depois.jpg) |
| Diagrama do Lambda em 390 px, com a resposta pelo API Gateway | A-06, A-08 | [antes](images/biblioteca-aws-visual-v4/05-ficha-lambda-celular-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/05-ficha-lambda-celular-diagrama-depois.jpg) |
| Diagrama do S3 em 390 px | A-08 | [antes](images/biblioteca-aws-visual-v4/06-ficha-s3-celular-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/06-ficha-s3-celular-diagrama-depois.jpg) |
| SQS no desktop: evento, consulta e mensagem com legenda própria | A-06 | [antes](images/biblioteca-aws-visual-v4/07-ficha-sqs-desktop-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/07-ficha-sqs-desktop-diagrama-depois.jpg) |
| Lambda no desktop: chamada e resposta | A-06 | [antes](images/biblioteca-aws-visual-v4/08-ficha-lambda-desktop-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/08-ficha-lambda-desktop-diagrama-depois.jpg) |
| VPC (draw.io): tráfego de rede, respostas e entrada bloqueada | A-06 | [antes](images/biblioteca-aws-visual-v4/09-ficha-vpc-desktop-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/09-ficha-vpc-desktop-diagrama-depois.jpg) |
| Cabeçalho no tema escuro do sistema: ícone sem placa | A-07 | [antes](images/biblioteca-aws-visual-v4/10-ficha-ec2-escuro-cabecalho-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/10-ficha-ec2-escuro-cabecalho-depois.jpg) |
| EC2 com tema Escuro escolhido e sistema claro | A-07 | [antes](images/biblioteca-aws-visual-v4/11-ficha-ec2-escuro-explicito-diagrama-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/11-ficha-ec2-escuro-explicito-diagrama-depois.jpg) |
| Responsabilidade compartilhada: matriz revisada e tabela detalhada | A-18, A-20 | [antes](images/biblioteca-aws-visual-v4/12-fundamento-responsabilidade-visual-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/12-fundamento-responsabilidade-visual-depois.jpg) |
| Comparador de mensageria em 390 px: raia e etapas por opção | A-10, A-11 | [antes](images/biblioteca-aws-visual-v4/13-comparador-mensageria-celular-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/13-comparador-mensageria-celular-depois.jpg) |
| Comparar por dimensão em 390 px | A-10 | [antes](images/biblioteca-aws-visual-v4/14-comparador-armazenamento-celular-tabela-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/14-comparador-armazenamento-celular-tabela-depois.jpg) |
| Comparador no desktop: etapas embaixo de cada raia | A-11 | [antes](images/biblioteca-aws-visual-v4/15-comparador-mensageria-desktop-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/15-comparador-mensageria-desktop-depois.jpg) |
| Ficha EC2 em 320 px com texto a 200% | A-01, reflow | [antes](images/biblioteca-aws-visual-v4/16-ficha-ec2-320-texto-200-antes.jpg) · [depois](images/biblioteca-aws-visual-v4/16-ficha-ec2-320-texto-200-depois.jpg) |

Catálogo dos 58 diagramas depois da V4, nos dois temas: `docs/images/biblioteca-aws-visual-v4/catalogo/` (30 folhas, geradas por `scripts/capture-diagram-catalog.mjs`).

## Medições

| Tela | Janela | Altura (px) | Caixas com borda | Títulos h2 | Início do conteúdo (px) | Escala do diagrama | Rolagem horizontal |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ficha EC2 | 390 × 844 | 8.123 → 7.159 | 38 → 37 | 13 → 13 | 1.029 → 594 | 0,785 → 1,161 | não → não |
| Ficha EC2 | 320 × 700 | 9.055 → 7.608 | 38 → 37 | 13 → 13 | 1.211 → 639 | 0,785 → 0,952 | não → não |
| Ficha EC2 | 320 px, texto a 200% | 29.967 → 24.656 | 39 → 38 | 13 → 13 | 3.081 → 1.885 | 0,864 → 0,952 | não → não |
| Ficha EC2 | 1440 × 1000 | 5.467 → 4.813 | 38 → 38 | 13 → 13 | 647 → 485 | 1 → 1 | não → não |
| Ficha VPC | 390 × 844 | 6.803 → 7.337 | 32 → 31 | 13 → 13 | 1.042 → 612 | 0,792 → 1,161 | não → não |
| Ficha VPC | 320 × 700 | 7.494 → 7.719 | 32 → 31 | 13 → 13 | 1.227 → 680 | 0,792 → 0,952 | não → não |
| Ficha VPC | 320 px, texto a 200% | 22.170 → 22.184 | 33 → 32 | 13 → 13 | 3.149 → 1.967 | 0,873 → 0,952 | não → não |
| Ficha VPC | 1440 × 1000 | 4.606 → 4.570 | 32 → 32 | 13 → 13 | 595 → 433 | 1 → 1 | não → não |
| Ficha SQS | 390 × 844 | 6.705 → 7.186 | 32 → 31 | 14 → 14 | 1.042 → 612 | 0,724 → 1,189 | não → não |
| Ficha SQS | 320 × 700 | 7.401 → 7.613 | 32 → 31 | 14 → 14 | 1.202 → 680 | 0,724 → 0,976 | não → não |
| Ficha SQS | 320 px, texto a 200% | 24.264 → 24.343 | 33 → 32 | 14 → 14 | 3.284 → 2.058 | 0,797 → 0,976 | não → não |
| Ficha SQS | 1440 × 1000 | 4.572 → 4.536 | 32 → 32 | 14 → 14 | 595 → 433 | 0,993 → 0,993 | não → não |
| Ficha Lambda | 390 × 844 | 6.442 → 7.053 | 32 → 31 | 14 → 14 | 977 → 542 | 0,737 → 1,25 | não → não |
| Ficha Lambda | 320 × 700 | 7.182 → 7.675 | 32 → 31 | 14 → 14 | 1.159 → 612 | 0,737 → 1,212 | não → não |
| Ficha Lambda | 320 px, texto a 200% | 22.329 → 22.604 | 33 → 32 | 14 → 14 | 2.986 → 1.725 | 0,811 → 1,212 | não → não |
| Ficha Lambda | 1440 × 1000 | 4.369 → 4.305 | 32 → 32 | 14 → 14 | 595 → 433 | 1 → 1 | não → não |
| Ficha S3 | 390 × 844 | 6.383 → 6.837 | 37 → 36 | 14 → 14 | 1.029 → 594 | 0,757 → 1,25 | não → não |
| Ficha S3 | 320 × 700 | 7.002 → 7.344 | 37 → 36 | 14 → 14 | 1.211 → 664 | 0,757 → 1,25 | não → não |
| Ficha S3 | 320 px, texto a 200% | 21.549 → 21.466 | 38 → 37 | 14 → 14 | 3.038 → 1.934 | 0,833 → 1,25 | não → não |
| Ficha S3 | 1440 × 1000 | 4.220 → 4.126 | 37 → 37 | 14 → 14 | 647 → 485 | 1 → 1 | não → não |
| Responsabilidade compartilhada | 390 × 844 | 7.444 → 7.455 | 43 → 31 | 14 → 12 | 1.075 → 815 | — → — | não → não |
| Responsabilidade compartilhada | 320 × 700 | 8.564 → 8.332 | 43 → 31 | 14 → 12 | 1.267 → 854 | — → — | não → não |
| Responsabilidade compartilhada | 320 px, texto a 200% | 31.489 → 27.956 | 43 → 31 | 14 → 12 | 3.473 → 2.491 | — → — | não → não |
| Responsabilidade compartilhada | 1440 × 1000 | 4.632 → 4.698 | 43 → 31 | 14 → 12 | 757 → 669 | — → — | não → não |
| Elasticidade e resiliência | 390 × 844 | 7.704 → 7.272 | 43 → 31 | 14 → 12 | 1.122 → 862 | — → — | não → não |
| Elasticidade e resiliência | 320 × 700 | 8.765 → 8.070 | 43 → 31 | 14 → 12 | 1.345 → 932 | — → — | não → não |
| Elasticidade e resiliência | 320 px, texto a 200% | 32.958 → 26.583 | 43 → 31 | 14 → 12 | 3.714 → 2.732 | — → — | não → não |
| Elasticidade e resiliência | 1440 × 1000 | 4.927 → 4.733 | 43 → 31 | 14 → 12 | 833 → 745 | — → — | não → não |
| Comparador de armazenamento | 390 × 844 | 10.396 → 9.239 | 56 → 65 | 10 → 9 | — → — | 0,832 → 1,095 | não → não |
| Comparador de armazenamento | 320 × 700 | 11.191 → 9.708 | 56 → 65 | 10 → 9 | — → — | 0,832 → 0,858 | não → não |
| Comparador de armazenamento | 320 px, texto a 200% | 42.967 → 34.621 | 56 → 65 | 10 → 9 | — → — | 0,916 → 0,75 | não → não |
| Comparador de armazenamento | 1440 × 1000 | 6.010 → 5.788 | 56 → 55 | 10 → 9 | — → — | 1 → 1 | não → não |
| Comparador de mensageria | 390 × 844 | 10.754 → 9.759 | 58 → 66 | 12 → 11 | — → — | 0,832 → 1,095 | não → não |
| Comparador de mensageria | 320 × 700 | 11.592 → 10.496 | 58 → 66 | 12 → 11 | — → — | 0,832 → 0,858 | não → não |
| Comparador de mensageria | 320 px, texto a 200% | 46.830 → 39.508 | 58 → 66 | 12 → 11 | — → — | 0,916 → 0,75 | não → não |
| Comparador de mensageria | 1440 × 1000 | 6.296 → 6.100 | 58 → 57 | 12 → 11 | — → — | 1 → 1 | não → não |

"Início do conteúdo" é a posição de "O que é" nas fichas e de "Entenda o conceito" nos fundamentos. Medições no modo demonstração, com a barra de 58 px. Nenhuma das 104 capturas tem rolagem horizontal da página. Com texto a 200%, as 13 telas registram fonte-raiz de 32 px antes e depois.

A altura não é o critério de sucesso. As fichas com arranjo estreito ficam mais altas no celular porque o diagrama passa a ser legível na largura da tela, em vez de reduzido a 0,72–0,79 da escala.

## Testes

- `tests/aws-visual-v4.mjs` (sem navegador): ícones sem placa e sem filtro; tipos de conexão e legenda; sentido das comunicações nos cenários revisados; conexões de rede como tráfego; arranjos estreitos com a mesma topologia; preservação do texto dos fundamentos e das comparações; matriz de responsabilidade; LIB-01; descrição única por diagrama.
- `tests/aws-visual-v4-browser.mjs` (Chromium):
  - arranjo estreito dos cinco diagramas em 320, 360 e 390 px nos dois temas;
  - texto dentro das áreas calculadas;
  - "Ampliar" com rolagem local e retorno do foco;
  - etapas pelo teclado no arranjo estreito;
  - legenda;
  - ícones em sete superfícies e três modos de aparência;
  - ficha no celular, com "O que é" antes de 600 px;
  - exemplo sob demanda, ordem dos fundamentos, consulta por dimensão e "Mais N".
- `tests/aws-visual.mjs`: o teste de topologia aceita só as mudanças documentadas e confere o registro de tipos; as verificações de geometria passam também pelos arranjos estreitos.
- Mutações dirigidas, todas detectadas: placa branca, variante Dark ausente, resposta direta do Lambda ao cliente, consulta tratada como mensagem, rótulos sobrepostos no estreito, arranjo estreito removido ou largo demais, legenda sem um tipo, caminho bloqueado com ponta e tipo sem revisão.

## Acessibilidade

- O tipo de conexão nunca depende só da cor: cada um tem traço, ponta e texto na legenda e na descrição.
- O arranjo exibido é o único exposto à tecnologia assistiva; o outro fica com `display: none`.
- "Nesta ficha", "Aprofundar", "Mais N" e "Para a prova" usam `details` e títulos nativos, com links diretos preservados.
- A consulta por dimensão usa rádios num `fieldset` com legenda, e a impressão mostra a tabela inteira.
- Reflow verificado em 320 px com texto a 200% e em 320, 360 e 390 px sem ampliação; 320 px equivale a 400% em uma janela de 1.280 px.

## Limitações

- Não houve sessões com alunos. Os efeitos sobre aprendizagem são hipóteses: veja a coluna "Validar com alunos" da matriz.
- Não houve teste com leitor de tela real. A ampliação de 400% foi verificada pela largura equivalente de 320 px, não pelo zoom do navegador.
- Só os cinco diagramas prioritários têm arranjo estreito; os demais usam "Ampliar" e rolagem local.
- O Comparador continua mais alto do que a meta da pesquisa no celular (cerca de 6.500 px).
- O exemplo em texto sob demanda foi aplicado só à EC2; os demais candidatos dependem da OP 3.
- As notas da matriz de responsabilidade aguardam a confirmação da OP 3.
- As medições usam o modo demonstração, com a barra de 58 px; numa sessão real de aluno, "O que é" fica mais acima.
- A exportação do draw.io usa Arial; o restante dos diagramas usa a fonte do portal.

## Integração

A composição de teste das branches `feat/clf-minimalist-student-experience` (OP 4), `feat/clf-minimalist-study-sessions` (OP 5) e desta mescla sem conflito textual, e os testes visuais da V4 foram executados sobre ela.

Arquivos desta entrega que a OP 4 também altera, em trechos diferentes: `frontend/pages/aws-library.js`, `frontend/aws-library.css` e `tests/aws-comparisons-browser.mjs`. A V4 não altera `app.js`, `styles.css`, a Jornada, os Flashcards, os resultados, a sincronização, contratos, persistência ou infraestrutura.

As ações de leitura continuam renderizadas por `readingActions` (Jornada, OP 4); só o espaço reservado mudou de lugar nas fichas, nos fundamentos e nas comparações.
