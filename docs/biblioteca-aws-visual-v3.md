# Biblioteca AWS · Visual Learning Experience V3

A V3 parte da main `f7c7e6d` (Learning Excellence V3) e trata dois problemas: a densidade das páginas e a qualidade das explicações visuais. Todo o conteúdo editorial permanece. As mudanças organizam a apresentação, redesenham arquiteturas e fluxos e acrescentam ilustrações conceituais. [Matriz de cobertura](matriz-biblioteca-aws-visual-v2.tsv) · [Visual V2](biblioteca-aws-visual-v2.md)

## O que mudou para o aluno

| Pilar | Mudança | Onde |
| --- | --- | --- |
| Minimalismo | Cabeçalho da ficha alinha ícone, nome e ações. O rótulo que exibia termos relacionados como sigla saiu do cabeçalho. Os termos continuam em "Palavras-chave e nomes de busca". | Fichas |
| Minimalismo | O índice agrupa as seções em Essencial, Contexto, Aprofundamento e Continuidade, na ordem real da página. | Fichas |
| Minimalismo | Diagrama, exemplo e ilustrações deixam de ser cartões dentro da seção. Na ficha EC2, as caixas com borda caíram de 61 para 38. Links de continuidade viraram lista em colunas. | Fichas, fundamentos |
| Divulgação progressiva | As etapas do cenário ficam visíveis abaixo do diagrama. Escolher uma etapa destaca o percurso correspondente, sem esconder componentes. | 32 diagramas com roteiro; 31 interativos e a VPC numerada |
| Divulgação progressiva | Camada de aprofundamento declarativa: itens avançados ficam em um bloco "Aprofundar" depois da camada essencial. Aplicada a Lambda e Modelos de compra (achado LIB-01 e cotejo da OP 3). | Fichas, fundamentos |
| Comunicação visual | Arquiteturas no padrão da documentação AWS: ícone oficial sobre o rótulo, limites com as cores oficiais, rotas ortogonais e rótulos em pílula. | 44 diagramas de serviços e 12 comparações |
| Comunicação visual | Fluxos didáticos com formas por papel e ícones oficiais quando o participante é um serviço ou recurso AWS. | 82 percursos e 111 exemplos |
| Comunicação visual | Oito ilustrações conceituais cobrem doze conceitos do exame. | 9 fundamentos |

## Linguagem visual

**Limites.** As cores seguem os grupos oficiais de arquitetura AWS. Região usa contorno tracejado `#00A4A6`. Availability Zone usa tracejado `#147EBA`. VPC usa `#8C4FFF`. Sub-rede pública usa `#7AA116` com fundo `#F2F6E8`, e a privada usa `#00A4A6` com fundo `#E6F6F7`. Auto Scaling usa tracejado `#D86613`. Conta AWS usa `#CD2264`. Ambientes fora da AWS e agrupamentos lógicos usam o cinza `#7D8998`. As cores dos ícones de grupo foram lidas nos SVGs oficiais do pacote 2026-07-31, e as dos limites na biblioteca AWS do draw.io Desktop 32.7.4. Títulos usam variações com contraste mínimo de 4,5:1 em cada tema.

A auditoria encontrou limites com significado trocado. "Datacenter local", "Escritório", "Rede local" e "Ambiente local" usavam o estilo de AZ. "Conta AWS" usava o de Região. "Borda da rede AWS" usava o de Auto Scaling. "Coleção de produtos" e "Trecho do grafo" usavam o de AZ. Cada um recebeu o tipo correspondente.

**Nós.** O ícone oficial de 48 px fica sobre o título e o subtítulo, sem cartão. Os ícones gerais (pessoas, cliente, aplicação, documento, disco, internet, logs e prédio) usam a variante oficial Dark no tema escuro. As oito variantes vêm do mesmo pacote e passam pela mesma verificação de origem e SHA-256.

**Conexões.** Rotas ortogonais com cantos suaves partem dos lados do ícone. Linha contínua indica o caminho principal, pontilhada indica evento, consulta ou controle, e tracejada indica replicação ou contingência. A V4 substituiu essa convenção por tipos semânticos de conexão; veja [biblioteca-aws-visual-v4.md](biblioteca-aws-visual-v4.md). Os rótulos ficam em pílulas. Um número na pílula liga a conexão à etapa do roteiro.

**Fluxos didáticos.** Cada participante tem um papel. Serviço e recurso AWS usam o ícone oficial sem moldura. Pessoa usa círculo, sistema usa quadrado arredondado, dado usa a forma de documento e ação usa contorno tracejado. Evento usa hexágono azul, decisão usa losango âmbar, falha usa octógono vermelho e resultado usa círculo verde. Os pictogramas são desenhos originais no traço dos ícones do Design System. Quando o texto não identifica o serviço, como "Balanceador", o pictograma continua genérico. As etapas textuais formam um trilho numerado, e os exemplos prioritários mostram os serviços de cada etapa.

**Ilustrações conceituais.** São composições em HTML e CSS com ícones oficiais e gráficos SVG decorativos. O texto acompanha a ampliação e o reflow.

| Fundamento | Conceitos | Formato |
| --- | --- | --- |
| Responsabilidade compartilhada | Responsabilidade compartilhada | Matriz de responsabilidades |
| Modelos de implantação e de serviço | IaaS, PaaS e SaaS | Matriz de camadas |
| Regiões, zonas e pontos de presença | Infraestrutura global | Camadas de localização |
| Escalabilidade, elasticidade e resiliência | Elasticidade, escala vertical e horizontal | Comparação lado a lado e linha do tempo |
| Multi-AZ, Multi-Region e recuperação | Alta disponibilidade | Falha isolada em uma zona |
| Blocos, arquivos e objetos | Objetos, blocos e arquivos | Comparação lado a lado |
| Modelos de compra de computação | Modelos de compra | Agrupamento por família |
| Economia da nuvem e dimensionamento | Consumo sob demanda | Linha do tempo de capacidade |
| Mensagens, eventos e desacoplamento | Desacoplamento, processamento síncrono e assíncrono | Sequências comparadas |

As matrizes derivam das tabelas editoriais. As três exibições anteriores tiveram os textos preservados na nova ilustração, e um teste verifica cada frase.

## Modelo declarativo

`frontend/data/aws-library/diagrams/graph.js` define nós pelo centro do ícone no grid de 8 px. Os limites derivam dos membros, e as rotas são calculadas a partir dos lados dos ícones. O mesmo modelo calculado alimenta o SVG do portal, a exportação do draw.io, a descrição textual e os testes. Os dados visuais ficam separados do texto editorial em `frontend/data/aws-library/visual/`. Fluxos usam a forma `"papel:família/id"`. Componentes usam o ícone oficial só quando nomeiam um único serviço ou recurso.

A VPC continua híbrida. O draw.io desenha limites, conexões e textos na mesma geometria, e o portal sobrepõe os ícones da release. Para regenerar:

```sh
node scripts/export-aws-vpc.mjs /Applications/draw.io.app/Contents/MacOS/draw.io
python3 -B scripts/build_frontend.py
```

## Correção técnica

O diagrama do Textract ligava o objeto no S3 ao serviço e entregava os campos diretamente à equipe. A versão V3 segue o cenário. O sistema financeiro grava a imagem no S3 e chama AnalyzeExpense com a referência do objeto. O Textract lê o documento, devolve campos e níveis de confiança ao sistema, e a aplicação monta a tela de conferência. A gravação do objeto não aciona a análise sem um mecanismo próprio, ausente neste cenário. [Análise de recibos](https://docs.aws.amazon.com/textract/latest/dg/analyzing-document-expense.html) · [Operações do Textract](https://docs.aws.amazon.com/textract/latest/dg/how-it-works.html)

Nenhum outro diagrama mudou de topologia. Um fixture gerado a partir da main registra nós, ícones, rótulos, conexões, limites e roteiros dos 70 grafos. O teste compara a V3 com ele e trata o Textract como a única exceção verificada.

## Evidências

As capturas usam dados sintéticos, o mesmo build local e os mesmos estados antes e depois: base `f7c7e6d` e branch `feat/clf-visual-learning-experience-v3`. O script recusa capturas uniformes (achado EVI-01). Páginas mais altas que a superfície do Chromium são capturadas em blocos do tamanho da janela.

| Vista | Antes | Depois |
| --- | --- | --- |
| Cabeçalho da ficha EC2 | [Antes](images/biblioteca-aws-visual-v3/01-cabecalho-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/01-cabecalho-depois.jpg) |
| Organização editorial da ficha EC2 | [Antes](images/biblioteca-aws-visual-v3/02-organizacao-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/02-organizacao-depois.jpg) |
| Arquitetura do EC2 | [Antes](images/biblioteca-aws-visual-v3/03-ec2-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/03-ec2-depois.jpg) |
| VPC exportada do draw.io | [Antes](images/biblioteca-aws-visual-v3/04-vpc-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/04-vpc-depois.jpg) |
| Arquitetura do SQS | [Antes](images/biblioteca-aws-visual-v3/05-sqs-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/05-sqs-depois.jpg) |
| Arquitetura do Lambda | [Antes](images/biblioteca-aws-visual-v3/06-lambda-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/06-lambda-depois.jpg) |
| Armazenamento: objetos, blocos e arquivos | [Antes](images/biblioteca-aws-visual-v3/07-armazenamento-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/07-armazenamento-depois.jpg) |
| Responsabilidade compartilhada | [Antes](images/biblioteca-aws-visual-v3/08-responsabilidade-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/08-responsabilidade-depois.jpg) |
| Elasticidade e fluxo sem serviços AWS | [Antes](images/biblioteca-aws-visual-v3/09-elasticidade-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/09-elasticidade-depois.jpg) |
| Comparador de mensageria | [Antes](images/biblioteca-aws-visual-v3/10-mensageria-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/10-mensageria-depois.jpg) |
| Comparador de armazenamento | [Antes](images/biblioteca-aws-visual-v3/11-comparador-armazenamento-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/11-comparador-armazenamento-depois.jpg) |
| Fluxo com serviços AWS (exemplo do SQS) | [Antes](images/biblioteca-aws-visual-v3/12-fluxo-aws-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/12-fluxo-aws-depois.jpg) |
| Tema Claro (ficha EC2) | [Antes](images/biblioteca-aws-visual-v3/13-claro-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/13-claro-depois.jpg) |
| Tema Escuro (arquitetura do EC2) | [Antes](images/biblioteca-aws-visual-v3/14-escuro-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/14-escuro-depois.jpg) |
| Mobile a 390 px (exemplo do SQS) | [Antes](images/biblioteca-aws-visual-v3/15-mobile-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/15-mobile-depois.jpg) |
| 320 px com texto a 200% | [Antes](images/biblioteca-aws-visual-v3/16-texto-200-antes.jpg) | [Depois](images/biblioteca-aws-visual-v3/16-texto-200-depois.jpg) |

O catálogo dos 58 diagramas, nos dois temas e em folhas de contato, é gerado por `node scripts/capture-diagram-catalog.mjs --dist frontend/dist --out test-results/visual/catalogo`. Cada diagrama foi conferido individualmente nesse catálogo. [Folhas da V3](images/biblioteca-aws-visual-v3/catalogo/)

## Medições

Os valores vêm de `test-results/visual/*/medicoes.json`, gerados pelo mesmo script nas duas versões, com 1440 px no desktop e 320 px com texto a 200%. "Caixas" conta elementos com borda em pelo menos três lados dentro da página.

| Vista | Caixas antes → depois | Altura desktop (px) | Altura 320 px · 200% (px) |
| --- | --- | --- | --- |
| Ficha EC2 | 61 → 38 | 4.744 → 5.467 | 8.043 → 9.055 |
| Ficha S3 | 58 → 37 | 4.245 → 4.220 | 7.200 → 7.002 |
| Ficha SQS | 39 → 32 | 4.104 → 4.572 | 6.784 → 7.401 |
| Ficha VPC | 50 → 32 | 4.214 → 4.606 | 7.119 → 7.494 |
| Ficha IAM | 49 → 34 | 4.049 → 4.105 | 6.821 → 6.762 |
| Ficha Lambda | 44 → 32 | 4.018 → 4.369 | 6.854 → 7.182 |
| Ficha CloudWatch | 40 → 26 | 3.204 → 3.192 | 5.512 → 5.378 |
| Responsabilidade compartilhada | 55 → 43 | 4.302 → 4.632 | 7.910 → 8.564 |
| Elasticidade | 61 → 43 | 4.418 → 4.927 | 8.226 → 8.765 |
| Modelos de nuvem | 48 → 37 | 3.980 → 4.594 | 7.370 → 8.632 |
| Tipos de armazenamento | 57 → 46 | 3.985 → 4.427 | 7.135 → 8.219 |
| Comparador de armazenamento | 64 → 56 | 6.165 → 6.010 | 11.002 → 11.191 |
| Comparador de mensageria | 68 → 58 | 6.408 → 6.296 | 11.443 → 11.592 |

Nenhuma das 65 vistas tem rolagem horizontal da página. As caixas diminuem em todas. A altura cresce onde a V3 acrescenta conteúdo visual: diagramas maiores, etapas visíveis e ilustrações conceituais. Fichas sem diagrama novo ficaram iguais ou mais curtas.

| Release | Base `f7c7e6d` | V3 |
| --- | --- | --- |
| Arquivos | 326 | 344 |
| Bytes | 8.468.545 | 8.575.863 (+1,27%) |

Os 18 arquivos novos são as oito variantes oficiais Dark e dez módulos e dados da V3, com cerca de 80 KB de fonte. Os diagramas continuam carregando sob demanda com o módulo de visuais. Os dados dos fluxos e das camadas acompanham as páginas que os usam.

## Acessibilidade

Cada diagrama mantém título, descrição textual com todas as conexões e o roteiro em texto. O seletor de etapas usa botões de opção nativos, operáveis por teclado, sem preferência guardada. O destaque não depende de movimento, e a transição de opacidade respeita o movimento reduzido. A matriz usa papéis de tabela explícitos e, em telas estreitas, rotula cada célula com a coluna. As ilustrações têm título e descrição associados. Os pictogramas e ícones são decorativos quando o texto já nomeia o participante. Os blocos "Aprofundar" usam `details` nativo, encontrado pela busca da página. As cores dos limites e dos papéis sempre acompanham um texto ou uma forma.

Os testes de navegador cobrem 320 px com texto a 200%, Claro e Escuro, teclado no seletor de etapas, ausência de rolagem horizontal da página e a medição do texto real dentro das áreas calculadas. Isso não equivale a uma auditoria WCAG completa: leitores de tela reais e ampliação de 400% não foram testados nesta rodada.

## Limitações

- A eficácia pedagógica das formas e do destaque por etapa ainda precisa de observação com alunos. O protocolo da OP 5 descreve como medir.
- A matriz de responsabilidades simplifica nuances que continuam na tabela, como o modo de atualização do Lambda.
- Diagramas largos continuam com rolagem local e opção de ampliar no celular.
- A camada de aprofundamento cobre apenas os dois casos apontados. Ampliar o uso depende de decisão editorial sobre o que é essencial em cada conteúdo.
- A comunicação sobre a data da prova na Jornada pertence à OP 3. Esta entrega não altera a Jornada.

## Integração

A branch parte da main vigente e não altera sincronização, Jornada, simulados, percurso inicial, rotas guiadas ou canônicas. Em `pages/aws-library.js`, as mudanças se limitam ao cabeçalho, ao índice, ao exemplo e aos pontos de atenção. Em `pages/aws-fundamentals.js`, à explicação e à ilustração. Em `pages/aws-comparisons.js`, aos percursos. O CSS da representação visual fica em `frontend/aws-visual.css`. Os componentes reutilizáveis ficam em `aws-library-diagrams.js`, `aws-visual-flows.js`, `aws-visual-pictograms.js`, `aws-visual-concepts.js` e `aws-reading-layers.js`.
