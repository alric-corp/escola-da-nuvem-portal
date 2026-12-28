# Flashcards V3 · Onda D1

A [#351](https://github.com/alric-corp/escola-da-nuvem-portal/issues/351) amplia Conceitos da nuvem com situações curtas de recuperação ativa. O Domínio 1 vale 24% do conteúdo pontuado no CLF-C02. A onda usa as quatro tarefas do domínio e mantém o nível de reconhecer, distinguir e justificar princípios em linguagem familiar. [Guia oficial do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html)

## Inventário e lacunas

A base `6e3a4615200e4621b320dc9d34d44f5ce49beacd` tem 274 cartões, 42 no Domínio 1. O [inventário de base](inventario-base.tsv) lista ID, pergunta, tarefa, categoria, tipo e referências dos 42. A classificação vem da tarefa principal do cartão. As referências relacionadas podem alcançar outros domínios.

| Tarefa | Antes | O que o inventário já cobre | Reforço da onda |
| --- | ---: | --- | --- |
| 1.1 · Benefícios | 7 | Definição de nuvem, implantação híbrida, prototipagem, alcance global, disponibilidade e ajuste de capacidade. | Evidência de agilidade, limites do alcance global e reposição por falha versus ajuste à demanda. |
| 1.2 · Princípios de design | 6 | Well-Architected Tool, resiliência, estado externo, disponibilidade versus recuperação, valor em função do gasto e uso de recursos. | Decisões nos seis pilares, identificação pelo objetivo e interpretação de situações que tocam mais de um pilar. |
| 1.3 · Adoção e migração | 15 | Seis perspectivas do CAF, Pessoas e Governança, 7 Rs, descoberta, acompanhamento e ferramentas de migração. | Priorizar resultados, avaliar prontidão, aprender com piloto e planejar dependências. |
| 1.4 · Economia | 14 | Custos fixos e variáveis, comparação de custo total, dimensionamento com métricas, automação agendada, economias de escala e elegibilidade BYOL. | Orçamento de transição, ciclo de medição, consistência operacional e escolha do modelo de licença. |

| Pilar | Cobertura direta entre os seis cartões 1.2 da base | Lacuna |
| --- | --- | --- |
| Excelência operacional | A ferramenta de revisão cita o quadro geral. | Reconhecer sinais do resultado esperado, responsabilidade de plantão e limites seguros para mudanças. |
| Segurança | A ferramenta de revisão cita o quadro geral. | Identificar critérios de sensibilidade, autorização em camadas e exposição mínima em rotinas de operação. |
| Confiabilidade | Resiliência após falha, estado compartilhado e conceitos de disponibilidade e recuperação. | Decidir frente a uma dependência comum, uma falha detectada e um erro que chega às cópias. |
| Eficiência de desempenho | A ferramenta de revisão cita o quadro geral. | Interpretar evidências de tempo de resposta, escalabilidade e adequação ao uso real. |
| Otimização de custos | Escolha explícita por valor entregue em relação ao gasto. | Usar custo por entrega, fim de vida de recursos e custo de transferência no desenho. |
| Sustentabilidade | Escolha explícita por consumo de energia e recursos. | Avaliar emissões da rede elétrica, vida útil de aparelhos e impacto por unidade de trabalho. |

A classificação dos pilares segue o objetivo predominante de cada situação. Um alarme pode informar tanto o plantão quanto a recuperação automática, e reduzir recursos pode beneficiar custos e sustentabilidade. A resposta depende do resultado que a equipe precisa obter ou medir. [Definições dos seis pilares](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html)

## Cobertura final

| Tarefa | Antes | Novos | Total |
| --- | ---: | ---: | ---: |
| 1.1 | 7 | 3 | 10 |
| 1.2 | 6 | 18 | 24 |
| 1.3 | 15 | 4 | 19 |
| 1.4 | 14 | 4 | 18 |
| **Domínio 1** | **42** | **29** | **71** |

O baralho passa de 274 para 303 cartões e de 643 para 701 associações com as mesmas 175 referências. Os domínios 2, 3 e 4 conservam 55, 135 e 42 cartões. Na tarefa 1.2 são três cartões por pilar. Dois pedem o pilar e seu critério, e o terceiro pratica uma decisão ou distinção mais específica.

Os 11 cartões das outras tarefas aproveitam lacunas de aplicação. Economias de escala já têm uma definição e um cenário que separa custo unitário de custo total (`concept-economies-of-scale-definition` e `concept-economies-of-scale-scenario`). As estratégias dos 7 Rs já têm cobertura individual e comparação. A nova decisão de migração trata de dependências entre componentes. [Matriz editorial gerada](../../matriz-flashcards-clf-c02.tsv)

## Justificativa de cada cartão

Os IDs abaixo têm o prefixo `recall-d1-`. A coluna de fonte registra a página oficial principal de cada cartão, conferida em 27/12/2026. A categoria para os filtros vem da primeira referência canônica.

| ID sem prefixo | Tarefa ou pilar | Critério e lacuna que cobre | Fonte AWS |
| --- | --- | --- | --- |
| `agilidade-tempo-ideia-teste` | 1.1 | Tempo até o primeiro teste como evidência de agilidade, além da definição dos três benefícios. | [Vantagens da nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| `alcance-global-recurso-regional` | 1.1 | A disponibilidade do recurso pode determinar a Região, mesmo com infraestrutura mais próxima. | [Regiões da AWS](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html) |
| `disponibilidade-repor-capacidade-fixa` | 1.1 | Repor capacidade perdida por falha é uma decisão de disponibilidade. O ajuste elástico responde à demanda. | [Métodos de ajuste de capacidade](https://docs.aws.amazon.com/autoscaling/ec2/userguide/scaling-overview.html) |
| `wa-entrega-metrica` | Excelência operacional | Revisar as medidas que orientam a rotina da equipe quando muda a prioridade da escola. | [OPS02-BP01](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops02-bp01.html) |
| `wa-alerta-plantao` | Excelência operacional | Definir quem age diante de um sinal conhecido e quando acionar apoio. | [OPS06-BP03](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops06-bp03.html) |
| `wa-automacao-com-limite` | Excelência operacional | Parar a propagação de uma mudança com erro antes de atingir as demais filiais. | [Princípios de excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html) |
| `wa-nivel-de-protecao` | Segurança | Escolher controles pelo grau de sigilo quando a equipe já conhece os dados. | [SEC07-BP02](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec07-bp02.html) |
| `wa-controle-em-camadas` | Segurança | Autorizar cada registro no portal mesmo quando a rede já restringe a entrada. | [Princípios de segurança](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html) |
| `wa-suporte-sem-dado-direto` | Segurança | Limitar o que a interface de suporte expõe à informação exigida no atendimento. | [Princípios de segurança](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html) |
| `wa-zona-copia-correta` | Confiabilidade | Restaurar dados válidos anteriores à importação porque a cópia entre zonas pode repetir o erro. | [Opções de recuperação](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) |
| `wa-funcao-opcional-falha` | Confiabilidade | Preservar a função essencial quando um recurso opcional para de funcionar. | [REL05-BP01](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel05-bp01.html) |
| `wa-dependencia-unica` | Confiabilidade | Identificar o ponto de falha compartilhado por servidores redundantes. | [Princípios de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html) |
| `wa-reducao-sem-perder-pedidos` | Eficiência de desempenho | Testar se o ajuste pode liberar capacidade e preservar pedidos em curso. O teste de crescimento já demonstrou escalabilidade. | [PERF02-BP04](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf02-bp04.html) |
| `wa-prazo-em-pico` | Eficiência de desempenho | Escolher a proporção de respostas no prazo como medida da meta no pico. | [PERF01-BP03](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf01-bp03.html) |
| `wa-teste-padrao-de-uso` | Eficiência de desempenho | Comparar opções com o padrão real de leitura e escrita antes de escolher. | [PERF01-BP06](https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/perf_architecture_use_benchmarking.html) |
| `wa-custo-por-entrega` | Otimização de custos | Dividir a despesa pelo resultado quando a conta aumenta junto com o número de pedidos. | [COST02-BP02](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost02-bp02.html) |
| `wa-recursos-apos-encerramento` | Otimização de custos | Rever dependências e retenção antes de retirar os recursos de um projeto encerrado. | [COST01-BP03](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost01-bp03.html) |
| `wa-estimar-fluxo-de-dados` | Otimização de custos | Estimar o custo pelo volume e pelo trajeto quando computação e prazo empatam. | [COST04-BP02](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost04-bp02.html) |
| `wa-regiao-energia` | Sustentabilidade | Comparar emissões da geração elétrica entre Regiões que já atendem às restrições da carga. | [SUS01-BP03](https://docs.aws.amazon.com/wellarchitected/latest/framework/sus01-bp03.html) |
| `wa-vida-util-dos-aparelhos` | Sustentabilidade | Contabilizar o impacto de encurtar a vida útil dos aparelhos dos usuários. | [SUS03-BP04](https://docs.aws.amazon.com/wellarchitected/latest/sustainability-pillar/sus_sus_software_a5.html) |
| `wa-impacto-total-por-envio` | Sustentabilidade | Comparar rede e processamento pela mesma unidade entregue se um deles consome mais e o outro menos. | [Princípios de sustentabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/sus-design-principles.html) |
| `caf-investimento-resultado` | 1.3 | Usar a perspectiva Negócios para ligar investimento ao prazo de entrega desejado. | [Perspectiva Negócios](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/business-perspective.html) |
| `caf-prontidao-plano` | 1.3 | Usar lacunas de pessoas, processos e tecnologia para montar um plano de ação. | [Avaliação de prontidão](https://docs.aws.amazon.com/prescriptive-guidance/latest/evaluating-migration-readiness/introduction.html) |
| `caf-piloto-producao` | 1.3 | Medir o tempo de aprovação no uso real para decidir pela expansão do piloto. | [Jornada de transformação](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/your-cloud-transformation-journey.html) |
| `migracao-dependencias-juntas` | 1.3 | Mover na mesma etapa componentes que precisam continuar no mesmo ambiente. | [Planejamento em ondas](https://docs.aws.amazon.com/prescriptive-guidance/latest/application-portfolio-assessment-guide/wave-planning.html) |
| `economia-transicao-paralela` | 1.4 | Orçar as despesas simultâneas de dois ambientes durante os testes de migração. | [Estudo de viabilidade](https://docs.aws.amazon.com/prescriptive-guidance/latest/application-portfolio-assessment-guide/directional-business-case.html) |
| `dimensionamento-ciclo-completo` | 1.4 | Medir também os picos antes de reduzir a capacidade com base na utilização. | [PERF02-BP03](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf02-bp03.html) |
| `automacao-conferencia-por-conta` | 1.4 | Provar que a rotina de etiquetas executou em cada conta antes de interpretar resultados vazios. | [COST02-BP01](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost02-bp01.html) |
| `licenca-incluida-sem-portabilidade` | 1.4 | Escolher a tarifa com licença quando a licença que a empresa tem só permite uso local. | [Preços do RDS para Oracle](https://aws.amazon.com/rds/oracle/pricing/) |

Uma leitura interna separada da redação cotejou os 29 cartões com o catálogo anterior e com as fontes da AWS. Essa leitura levou à revisão da evidência de redução elástica sem perda de trabalho, à separação entre prontidão e resultado de piloto e à explicitação do objetivo de custos na conferência de etiquetas.

A revisão pedagógica do Draft identificou dois ajustes em 1.2. A mudança deliberada da meta da escola, com o portal operando normalmente, torna o cartão de indicadores uma decisão sobre a rotina da equipe. A detecção de falhas por um indicador de entrega também cabe em Confiabilidade. No cartão das duas zonas, a resposta agora exige recuperar uma versão dos dados anterior ao erro de importação, dando um critério específico além de testar o prazo de recuperação. [OPS02-BP01](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops02-bp01.html) · [REL11-BP01](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel11-bp01.html)

## Validação

- Compilação estática da base e do candidato. Comparação exata de cada um dos 274 objetos de `deck.json` e das 274 entradas correspondentes de `schedule.json`, incluindo IDs, versões, fontes, ordem e datas de revisão. As 175 referências retêm chaves e destinos. O teste editorial também fixa a impressão SHA-256 do JSON compilado dos cartões anteriores.
- Os 29 novos IDs são únicos, de versão 1 e revisão em 27/12/2026. O décimo campo da tupla permite registrar a data por cartão. A data padrão e a data geral do baralho continuam em 04/12/2026. A validação verifica a existência do dia no calendário.
- Os testes conferem as quatro tarefas, fontes AWS, destinos canônicos e correspondência do TSV com o gerador. As 28 URLs oficiais distintas do novo conteúdo devolveram HTTP 200. Passaram a compilação, os 1.741 testes Node, a conferência do bundle OpenAPI e a checagem de distribuição dos 83 arquivos de teste de navegador em três grupos.
- O guia resultante da união em cópia com a edição UX da #350, blob `30c8f35183495f904942dc84ddef4b0a900f2952`, preserva as seções UX e mostra 303 cartões e 701 associações.

### Navegador a 320 px com texto a 200%

Prova local em Chromium com Playwright 1.63, usando o build estático servido em loopback e o modo de demonstração. A janela tem 320 × 844 CSS px e o ajuste de fonte do navegador mantém a raiz em 32 px. Na exploração por domínio, a busca selecionou cada cartão novo pelo enunciado. A resposta apareceu após Tab e Espaço, com foco no título da resposta. O teste abriu os links relacionados pelo teclado, verificou destinos e fontes, percorreu os controles de avaliação e confirmou o foco no resumo da sessão.

Os 58 estados de cartão cobrem os 29 cartões em tema claro e escuro. A auditoria mediu pergunta, resposta e explicação por intervalos de texto do navegador. A largura do documento ficou em 320 px e houve zero palavras partidas ou recortadas. A segunda passagem repetiu os quatro estados dos dois cartões ajustados na revisão pedagógica. O teste de navegador da Biblioteca conferiu a contagem exibida com o total do baralho compilado. [Medições dos 58 estados](medicoes-320-200.tsv)

| Cartão | Tema | Captura do estado revelado |
| --- | --- | --- |
| 1.1 · Agilidade | Claro | [Ideia ao primeiro teste](capturas/01-agilidade-claro.png) |
| 1.2 · Segurança | Escuro | [Controle em camadas](capturas/02-seguranca-escuro.png) |
| 1.2 · Eficiência de desempenho | Claro | [Prazo no pico](capturas/03-desempenho-claro.png) |
| 1.2 · Sustentabilidade | Escuro | [Emissões da rede elétrica](capturas/04-sustentabilidade-escuro.png) |
| 1.3 · AWS CAF | Claro | [Resultado do piloto](capturas/05-caf-claro.png) |
| 1.4 · Licenciamento | Escuro | [Licença incluída](capturas/06-licenca-escuro.png) |
