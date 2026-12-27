# Disponibilidade de peças nos Desafios AWS CLF-C02

Auditoria da [#348](https://github.com/alric-corp/escola-da-nuvem-portal/issues/348) sobre `main@6e3a4615200e4621b320dc9d34d44f5ce49beacd`, com os 30 desafios publicados pelo #347. A entrega explicita a regra de uso das peças que a #257 já aplicava à montagem, à paleta e à resposta por lista. [Aceite da V3](https://github.com/alric-corp/escola-da-nuvem-portal/issues/338#issuecomment-8125820857)

## Critério de classificação

- **Uso único** representa uma associação exclusiva dentro da montagem. A peça sai da paleta quando ocupa uma posição, mesmo numa escolha incorreta. No seletor da própria posição ela continua visível. Remover ou substituir devolve a peça desalocada à ordem original da paleta.
- **Reutilização** é necessária quando ao menos uma montagem válida repete uma peça. Também atende a cenários que pedem julgar casos independentes, em que repetir uma categoria, ferramenta ou resultado faz parte da exploração pedagógica mesmo quando nenhuma montagem correta a repete.

A política vale para todas as peças de cada desafio. Os 30 cenários não estabelecem limites mistos por peça. Decidir a disponibilidade de cada carta a partir das posições em que ela é aceita anteciparia parte da solução. O autor declara `layout.pieceUse`, e o motor lê apenas essa regra e as peças efetivamente posicionadas. A avaliação dos requisitos ocorre ao validar. [Contrato de autoria](../../desafios-conceituais-contrato-v2.md#disponibilidade-das-peças)

## Matriz dos 30 desafios

Na base, oito desafios usavam peças de uso único e 22 permitiam reutilização, dos quais 19 por nota e três pelo comportamento histórico. Com a classificação explícita, são **13 de uso único e 17 reutilizáveis**. Cinco mudam para uso único. Os outros 25 conservam a mecânica que usavam.

Uma célula cruza uma posição com uma peça. O total de montagens válidas de cada desafio inclui todas as combinações de respostas aceitas por posição. A última coluna explica a regra do cenário. A coluna de repetição conta apenas as montagens válidas que usam a mesma peça em mais de uma posição.

| Desafio | Base | Política | Células | Válidas | Com repetição | Justificativa |
| --- | --- | --- | ---: | ---: | ---: | --- |
| `clf-armazenamento-custos` | Reuso histórico | Reutilizável | 28 | 2 | 0 | Os quatro conjuntos do V1 permitem testar a mesma classe de armazenamento de forma independente. |
| `clf-integracao-aplicacoes` | Uso único | Uso único | 21 | 2 | 0 | Distribuição, retenção e processamento são papéis distintos. As alternativas de distribuição cabem em ambas as montagens. |
| `clf-responsabilidade-compartilhada` | Reuso por nota | Reutilizável | 36 | 2 | 2 | As mesmas categorias de responsabilidade se aplicam a várias tarefas. |
| `clf-identidades-menor-privilegio` | Uso único | Uso único | 66 | 1 | 0 | As seis necessidades de acesso e proteção têm mecanismos distintos no cenário. |
| `clf-central-seguranca` | Reuso por nota | Reutilizável | 49 | 2 | 1 | Uma alternativa válida usa Security Hub para consolidação e boas práticas. As duas montagens continuam possíveis. |
| `clf-infraestrutura-global` | Uso único | Uso único | 64 | 2 | 0 | Entrega, alcance da aplicação, banco e localização dos dados pedem cartas diferentes. |
| `clf-escolha-computacao` | Reuso por nota | Uso único | 88 | 1 | 0 | Cada peça posicionada cumpre um papel distinto no plano, inclusive nas duplas de orquestração e capacidade e de balanceamento e ajuste de escala. |
| `clf-escolha-bancos-de-dados` | Reuso por nota | Reutilizável | 49 | 4 | 4 | DynamoDB e, conforme a alternativa, DMS atendem a mais de uma necessidade. |
| `clf-redes-conectividade` | Reuso por nota | Uso único | 110 | 2 | 0 | A montagem de uma VPC atribui funções distintas aos componentes. As duas conexões de escritório aceitas se encaixam no mesmo papel. |
| `clf-modelos-de-preco` | Reuso por nota | Reutilizável | 90 | 2 | 2 | A opção de cobrança separada explica três itens do extrato. |
| `clf-gerenciamento-financeiro` | Reuso por nota | Reutilizável | 36 | 2 | 2 | A ferramenta escolhida para dividir os custos por equipe também pode atender outra solicitação. |
| `clf-economia-da-nuvem` | Reuso histórico | Uso único | 300 | 4 | 0 | A montagem distingue capacidades, modelos de custo, licenças e a decisão final. As quatro combinações de alternativas permanecem possíveis. |
| `clf-auditoria-governanca-conformidade` | Uso único | Uso único | 16 | 1 | 0 | Quatro fontes distintas respondem a perguntas de atividade, configuração, métricas e documentação. |
| `clf-armazenamento-objetos-blocos-arquivos` | Uso único | Uso único | 56 | 2 | 0 | Os papéis do percurso são distintos. As alternativas para a pasta Linux funcionam na mesma posição. |
| `clf-suporte-recursos` | Reuso histórico | Reutilizável | 96 | 12 | 12 | Pedidos diferentes podem usar o mesmo canal de suporte ou de parceiros, inclusive entre as alternativas. |
| `clf-pilares-well-architected` | Reuso por nota | Reutilizável | 48 | 2 | 2 | Várias recomendações apontam para o mesmo pilar, inclusive nas alternativas do catálogo. |
| `clf-adocao-migracao` | Reuso por nota | Reutilizável | 169 | 1 | 0 | As estratégias e perspectivas CAF são categorias avaliadas para cargas e equipes independentes. |
| `clf-criptografia-chaves-segredos` | Reuso por nota | Reutilizável | 72 | 4 | 4 | O percurso admite repetir proteções e precisa comportar as alternativas de transporte e proteção das cópias. |
| `clf-implantacao-operacao` | Reuso por nota | Reutilizável | 56 | 2 | 0 | Cada sistema e rotina permite avaliar os modelos de implantação e operação de forma independente. SDK e API são alternativas aceitas no mesmo caso. |
| `clf-dados-analytics-ia` | Reuso por nota | Reutilizável | 100 | 1 | 0 | As premissas apresentam pedidos separados nas duas estações. Um serviço continua disponível para ser testado em outros pedidos. |
| `clf-ferramentas-da-equipe` | Reuso por nota | Reutilizável | 220 | 1 | 1 | Amazon Connect atende tanto a ligação quanto o chat. |
| `clf-encontre-o-risco` | Reuso por nota | Reutilizável | 48 | 1 | 1 | Riscos e a escolha «Adequado» se repetem. A prática seguinte usa seleção independente no diagrama. |
| `clf-arquiteto-por-um-dia` | Reuso por nota | Reutilizável | 42 | 2 | 2 | No empate de objetivos do acervo, qualquer um dos dois pilares aceitos já atende outro parecer. |
| `clf-quem-pode-acessar` | Reuso por nota | Reutilizável | 72 | 1 | 0 | Os pedidos de acesso são julgados por suas próprias permissões e podem receber a mesma conclusão durante a análise. |
| `clf-dia-da-auditoria` | Reuso por nota | Reutilizável | 42 | 1 | 1 | AWS Artifact serve tanto para relatórios como para acordos. |
| `clf-resposta-a-incidentes` | Uso único | Uso único | 81 | 1 | 0 | Cada uma das nove ações corresponde a um momento distinto da sequência. |
| `clf-grande-migracao-aws` | Uso único | Uso único | 36 | 1 | 0 | Cada uma das seis ferramentas ocupa a frente de migração correspondente. |
| `clf-responsavel-pelo-orcamento` | Reuso por nota | Uso único | 80 | 2 | 0 | Sete conceitos ou práticas distintos e um parecer final. Os dois pareceres aceitos continuam disponíveis para a posição 8. A nota anterior descrevia os tipos de posição. |
| `clf-protegendo-organizacao-aws` | Uso único | Uso único | 63 | 1 | 0 | Sete necessidades distintas de identidade e acesso, com duas peças distratoras disponíveis. |
| `clf-investigando-fatura-inesperada` | Reuso por nota | Uso único | 64 | 1 | 0 | A premissa associa oito cartas a oito itens. A nota anterior sobre testar e reorganizar ativava o reuso por efeito colateral. |
| **Total** | **8 únicos, 22 reutilizáveis** | **13 únicos, 17 reutilizáveis** | **2.298** | **63** | **34** | **12 desafios** têm ao menos uma montagem válida com repetição. |

## Evidências de interface e regressão

As capturas comparam uma escolha incorreta já posicionada, antes de validar. Na base, a peça continua na paleta mesmo depois de colocada. Na nova mecânica, ela fica na posição escolhida e deixa de estar disponível nas demais. A mudança de disponibilidade é a mesma que ocorre ao colocar uma escolha correta.

| Desafio e perfil | Antes | Depois |
| --- | --- | --- |
| Orçamento · desktop 1440 px · Claro | [Captura anterior](orcamento-antes.jpg) | [Captura com uso único](orcamento-depois.jpg) |
| Fatura inesperada · celular 390 px · Escuro | [Captura anterior](fatura-antes.jpg) | [Captura com uso único](fatura-depois.jpg) |

No orçamento, colocar «OPEX variável com pagamento conforme o uso» na compra de infraestrutura deixava as 10 peças na paleta. Agora ficam 9. Na fatura, colocar «Custo de armazenamento» no item de computação deixava 8 peças. Agora ficam 7. Nos dois ensaios, a própria posição preservou a escolha, as demais listas desabilitaram a peça e retirar a escolha restaurou a ordem da paleta. Nenhum resultado apareceu antes da validação.

O teste também reproduz o arrasto interrompido por uma alteração via lista ou por Reiniciar. Na base, soltar depois da mudança podia recolocar a peça removida ou duplicá-la. A montagem atual descarta o gesto e preserva a ação mais recente.

O teste de contrato verifica a declaração explícita. A matriz automatizada percorre as alternativas válidas, incluindo o caso de Central de segurança, em que uma montagem funciona com uso único e a outra exige reuso. Os testes de navegador exercitam colocação pela paleta e pela lista, remoção, substituição, movimentação, troca, cancelamento e reinício, além de foco, anúncios e comportamento em diferentes larguras. [Contrato](../../../tests/aws-challenges-contract.mjs) · [Paleta e alternativas](../../../tests/aws-challenges-palette.mjs) · [Interação no navegador](../../../tests/aws-challenges-palette-browser.mjs)
