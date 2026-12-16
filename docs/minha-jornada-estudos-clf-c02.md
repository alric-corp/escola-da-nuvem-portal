# Minha jornada de estudos · CLF-C02

No menu do portal, abra **Minha jornada de estudos**, ao lado de Simulados AWS e Biblioteca AWS. O endereço `?jornada=clf-c02` também abre o painel da conta autenticada. Na Biblioteca, as páginas de serviço, fundamento e comparação oferecem os controles de leitura e favoritos.

No primeiro acesso de uma conta de aluno sem turma vinculada, a tela começa pela preparação, que já está disponível. **Começar minha preparação** é a ação principal e abre a Jornada. O **Acompanhamento acadêmico** aparece num bloco secundário, sem tom de erro: explica que notas, atividades e histórico dependem do vínculo com uma turma da Escola da Nuvem e mantém **Verificar novamente**, **Entrar com outra conta** e o pedido de acesso de instrutor. No menu, o grupo **Minha turma** dessa conta tem uma entrada só para esse bloco, mais o Guia do curso e o Feedback (#230). Aluno com turma, instrutor e administrador continuam como antes.

## Origem dos indicadores

| Indicador | Fonte e regra |
| --- | --- |
| Simulados e tentativas | Tentativas dos bancos CLF-C02 disponíveis por conta. O painel conta bancos distintos com conclusão de todas as questões da versão e apresenta os treinos concluídos e as tentativas em andamento separadamente. Cada banco mantém até 20 conclusões no formato local legado. |
| Último e melhor resultado | Mostra apenas simulados completos, separando prática e exame. O perfil informa o tipo e o prazo. Em empate no percentual, aparece a conclusão mais recente. |
| Histórico, domínios e dificuldades | Os filtros usam modo, tipo de tentativa, dificuldade e 7, 30 ou 90 dias corridos incluindo hoje. Os percentuais somam acertos e dividem pela soma de questões no recorte de cada modo. Uma resposta com seleção incompleta fica em “incompletas”. Zero acertos em questões disponíveis e ausência de questões são estados distintos. |
| Leituras e favoritos | Serviços, fundamentos e comparações do catálogo canônico gerado no build. O botão **Marcar leitura como concluída** registra a conclusão. Abrir uma ficha atualiza a última consulta. É possível desfazer ambas as marcações. |
| Flashcards | As revisões ficam disponíveis na data prevista. A agenda usa o fuso horário local do dispositivo. A distribuição mostra a autoavaliação mais recente de cada cartão. O índice leve contém identificadores e versões dos cartões. |
| Metas | Flashcards distintos cuja última revisão ocorreu hoje, conteúdos distintos marcados desde segunda-feira e bancos distintos com um simulado completo concluído desde segunda-feira. O valor salvo em `examsPerWeek` permanece o mesmo e passa a contar apenas conclusões de bancos completos. Os limites do dia e da semana usam o fuso do navegador. A data pretendida para a prova é uma preferência editável. |

Os percentuais descrevem os simulados do portal. As avaliações de lembrança são autorrelatadas. Esses registros pertencem à preparação individual, separada da pontuação acadêmica, graduação e voucher.

## O que estudar hoje

A lista deduplica por simulado, sessão ou ID canônico e apresenta uma ação principal e até duas complementares, seguindo esta ordem.

1. Retomar a tentativa válida iniciada mais recentemente. Uma sessão de Flashcards em andamento vem a seguir. A Jornada exibe uma tentativa expirada separadamente e o fluxo original do simulado consolida o resultado ao abrir o banco.
2. Revisar os Flashcards já disponíveis.
3. Reforçar um tema vinculado a respostas incorretas de tentativas concluídas nos últimos 30 dias. A ordem considera número de erros relacionados, data do erro mais recente e identificador. Se a leitura foi concluída após o erro mais recente, o conteúdo sai dessa recomendação.
4. Abrir a próxima leitura ainda sem conclusão no percurso editorial **Comece por aqui**.
5. Configurar um treino rápido no Intermediário com até 10 questões quando há um banco livre nesse nível. A seção de desempenho oferece **Revisar meus erros** quando a conta tem questões elegíveis no histórico confirmado ou, sem sincronização, no histórico deste navegador.

A Jornada usa o plano da Aprendizagem Integrada para os erros. Durante uma tentativa, apenas a posição, o modo e o prazo entram na retomada. Abrir a Jornada preserva as respostas, o cronômetro e as marcações. A sessão ou tentativa começa ou continua após a ação do aluno.

**Revisar meus erros** usa a última conclusão disponível de cada questão da mesma versão do banco. Um acerto posterior pode remover a questão dessa lista. Os assuntos associados aos erros na Jornada descrevem as tentativas do período e preservam o resultado de cada tentativa.

O percurso **Comece por aqui** tem oito leituras na Biblioteca. Entrar pelo percurso ou pela próxima leitura na Jornada coloca a etapa no endereço. Cada leitura oferece a etapa anterior e a próxima na ordem editorial. As fichas abertas pelo catálogo mantêm os vizinhos do catálogo e oferecem a entrada no percurso quando a leitura faz parte dele.

## Análise de aprendizagem

O motor de **Temas que precisam de atenção** agrega as conclusões dos simulados CLF-C02 da própria conta. Usa todas as referências editoriais principais da versão registrada, inclusive nas respostas corretas. Uma questão conta uma vez por tema e tentativa. Quando a mesma questão se associa a mais de um tema, o total geral continua contando uma única resposta. Acompanhe a taxa com o denominador, por exemplo, **2 erros em 5 respostas completas (40%)**.

- **Amostra.** Um tema precisa de pelo menos três respostas completas em duas questões versionadas distintas para entrar nas prioridades. As respostas parciais e omitidas ficam fora do denominador. Questões totalmente respondidas sem referência principal conhecida ficam nos totais gerais e na contagem de questões sem vínculo. Se o banco da tentativa não estiver disponível, o motor informa que aquelas questões ficaram sem avaliação.
- **Erro em aberto.** Um acerto estritamente posterior na mesma identidade cobre as ocorrências anteriores para a revisão. Um novo erro depois do acerto reabre o item. A taxa e a recorrência históricas preservam todas as respostas do período. Acerto posterior em outra questão do tema é uma observação adicional. Os limiares são critérios iniciais do piloto, e a melhora observada em questões conhecidas pode incluir memória da resposta.
- **Prioridade.** Entram os temas com amostra suficiente e erro em aberto. Primeiro vêm os erros em aberto em pelo menos duas questões distintas **e** duas tentativas distintas. Depois, maior taxa histórica exata, mais tentativas com erro em aberto, erro em aberto mais recente, maior amostra e referência canônica em ordem crescente. O nível editorial pode filtrar a amostra. Ao apresentar a taxa arredondada, preserve a ordem calculada pela fração exata.
- **Período.** Por padrão são 30 dias na análise. Os filtros de 7, 30 e 90 dias incluem hoje, desde a meia-noite local do primeiro dia até o instante atual. A análise usa a conclusão efetiva, inclusive quando houve expiração terminal consolidada. Prazo passado sem conclusão, descarte, início e hora de importação ficam fora do cálculo. A compensação usa somente conclusões dentro do mesmo período e dos mesmos filtros.
- **Cobertura.** Com sync, o motor espera a lista paginada de tentativas confirmadas da conta, ignora projeções locais e mostra pendências e conflitos separadamente. Se uma leitura posterior falhar, os resultados disponíveis conservam o indicador de sincronização. Sem sync, vale o histórico local da Jornada, com até 20 conclusões por banco no formato legado. Ausência de histórico, índice indisponível, pouca amostra e zero erros observados têm estados distintos.

### Apresentação na Jornada

A seção **Temas que precisam de atenção** fica logo depois de **O que estudar hoje**. A página só lê `model.analytics` e não recalcula a ordem, as taxas ou os estados.

- **Temas.** Até cinco temas aparecem na ordem do motor. Os demais ficam em **Ver mais**, numerados a partir do sexto, e a expansão continua aberta quando a Jornada se atualiza. Cada tema mostra o tipo, a taxa com o denominador (**3 erros em 3 respostas completas (100%)**), as questões com erro em aberto e, quando há recorrência em aberto, o número de tentativas e a marca **Recorrente**. Também aparecem a data do último erro em aberto e os acertos posteriores na mesma questão ou em outra questão do tema. A porcentagem é arredondada só na tela.
- **Evolução observada.** Temas cujos erros tiveram acerto posterior na mesma questão saem das prioridades e ficam num bloco recolhido próprio, com a taxa do período. Quando nenhum tema tem erro em aberto, a mensagem fala só desses temas. Erros em questões sem tema associado não entram na frase, e a seção diz quantos ficaram de fora.
- **Links.** **Ler conteúdo** abre a ficha do tema na Biblioteca. **Flashcards (n)** abre os cartões relacionados quando o tema tem cartões no índice que a Jornada já carrega. **Revisar meus erros** usa o fluxo existente, com a mesma regra de disponibilidade da seção de desempenho. Com um simulado em modo exame em andamento, a seção continua mostrando a leitura, mas sem links de estudo: a ficha e os cartões do tema poderiam ajudar a responder a questão aberta. Os links voltam quando o exame termina, sem alterar a tentativa.
- **Período e filtros.** O seletor **Período da análise** altera o mesmo filtro de 7, 30 ou 90 dias do histórico da Jornada. Com **Todo o histórico** no histórico, a análise usa 30 dias e o seletor mostra esse valor. Modo, dificuldade e tipo do histórico também restringem a análise e aparecem na nota da seção quando estão ativos.
- **Estados.** Carregamento, indisponibilidade do motor, do histórico ou do índice, ausência de histórico, respostas sem avaliação, sem tema associado, amostra pequena, zero erros e evolução têm mensagens próprias. Indisponibilidade nunca aparece como taxa. Zero erros sempre vem com o denominador e, sem amostra suficiente por tema, com a ressalva. A nota de cobertura informa as alterações pendentes ou em conflito na sincronização (operações da fila: criar e atualizar a mesma tentativa contam como duas alterações, não como duas tentativas) e lembra que só resultados concluídos e confirmados entram na análise. Também informa a leitura do último histórico confirmado quando a sincronização está indisponível, o limite do histórico local, respostas incompletas, respostas sem tema e tentativas sem avaliação ou divergentes.
- **Como a análise funciona.** Um bloco recolhido explica o critério de entrada e a ordem. Também lembra que acertar de novo a mesma questão pode refletir a lembrança da resposta.
- **Atualizações e foco.** Os três blocos recolhíveis mantêm o estado aberto quando a Jornada se atualiza, inclusive por mudança feita em outra aba. Links e resumos têm ids estáveis, e o foco volta ao mesmo controle. Se o controle sumir na atualização, o foco vai ao resumo do bloco que o continha ou ao seletor **Período da análise**. Quando a atualização encolhe a página e deixa o destino fora da janela, a Jornada rola até ele, também a 320 px com texto a 200%.
- **Telas estreitas.** Até 480 px, os temas viram linhas com divisória, sem moldura lateral. Assim, palavras longas dos títulos, como “Responsabilidade”, cabem inteiras com texto a 200% em 320 px, sem hifenização e sem reduzir a fonte.

[Desktop claro com cinco temas](images/minha-jornada-clf-c02/jornada-atencao-desktop-claro.jpg) · [390 px claro](images/minha-jornada-clf-c02/jornada-atencao-390-light.jpg) · [320 px escuro com texto a 200%](images/minha-jornada-clf-c02/jornada-atencao-320-dark-200.jpg) · [título longo em 320 px a 200%](images/minha-jornada-clf-c02/jornada-atencao-320-dark-200-titulo.jpg). As capturas usam dados sintéticos.

### Contrato para Jornada, simulado adaptativo e revisão mensal

`buildLearningAnalytics({ history, exams, learning, filters, range, now })` em [learning-analytics.js](../frontend/learning-analytics.js) é um cálculo sem escrita. A Jornada já passa o retorno à página como `model.analytics`. Outros consumidores podem usar o mesmo [adaptador de histórico](../frontend/learning-analytics.js) e o índice editorial existente (`primaryReferences(bankVersion, questionId)`).

| Campo | Valor e uso |
| --- | --- |
| `period`, `filters` | Intervalo efetivo em milissegundos, com início inclusivo e fim exclusivo, e filtros de modo, dificuldade e tipo. `filters.days` aceita 7, 30 ou 90. Sem filtro de período na Jornada, a análise usa 30 dias. Para o mês civil da #107, o consumidor calcula `range: { from, until }` em Brasília. A data atual também limita os resultados. |
| `history`, `indexStatus` | Fonte `confirmed` ou `local`, disponibilidade, estado de sync e contagens de pendências e conflitos de tentativa, quando há sync. O índice pode estar `ready`, `loading` ou `unavailable` separadamente. |
| `totals` | `answered = correct + errors`, `incomplete = partial + omitted`; `unmapped` e `unmappedErrors` são subconjuntos das respostas completas avaliadas. `unscorable` conta questões sem avaliação. `unscorableAttempts` identifica tentativas cujo banco ou registro não permite avaliar respostas. `conflictingAttempts` conta revisões iguais com conteúdo divergente excluídas da análise. Totais são `null` enquanto o histórico estiver indisponível ou carregando. Contagens de vínculo são `null` quando falta o índice. |
| `status`, `topics` | `ready` indica ao menos um tema na ordem de atenção. Os demais estados informam `loading`, `unavailable`, `index-loading`, `index-unavailable`, `no-history`, `no-evaluable-answers`, `no-mapping`, `no-mapped-errors`, `insufficient-sample`, `no-errors` ou `improvement-observed`. Cada tema inclui chave e rota canônicas, `answered`, `errors`, `errorRate` entre 0 e 1, `errorAttempts`, `latestErrorAt`, `distinctQuestions`, `recurring` histórico e `rank` de atenção ou `null`. |
| `topic.open`, `topic.improvement` | `open` separa questões, ocorrências, tentativas, última data e recorrência em aberto. `improvement` conta identidades com acerto posterior na mesma questão, identidades totalmente cobertas e questões acertadas depois de um erro em outra identidade do tema. |
| `topic.questions` | Identidades `(examId, bankVersion, questionId)` com contagens e datas agregadas. Banco, versão e questão formam a chave. O retorno exclui seleções de resposta, gabaritos, identificadores de aluno e IDs de tentativas. |

O motor deduplica pela identidade da tentativa dentro do simulado e usa a maior revisão confirmada. Uma revisão terminal descartada prevalece sobre uma anterior. Sem versão explícita, uma tentativa legada só é associada ao banco original cujo ID coincide com o do simulado. Filtros de dificuldade e tipo podem excluir versões cujo metadado não esteja disponível. O atalho **Revisar meus erros** mantém sua regra e fluxo próprios.

O motor carrega separadamente do painel. Enquanto seu módulo está carregando ou indisponível, o modelo conserva `status` e `topics: []`, com período, filtros efetivos, histórico, índice e totais em `null`. Uma lista de questões inválida entra como tentativa sem avaliação. A contagem de questões nesse estado inclui somente os IDs conhecidos.

O contrato atual de tentativa fixa um simulado e uma versão desde a criação. A #106 pode usar as identidades retornadas para planejar seleção de questões, após a decisão arquitetural sobre persistência multibanco. A #107 pode fixar seu ranking com o intervalo do mês e calcular observações posteriores em recorte separado.

## Persistência e evolução

Os controles registram favoritos, leituras, última consulta e metas pelo identificador interno da conta e pela certificação. Quando a sincronização está ativa, o navegador enfileira alterações e agrega os resultados e agendamentos das fontes sincronizadas. As alterações pendentes ficam disponíveis nos recursos já carregados do navegador e voltam a ser enviadas após reconexão. O estado da sincronização aparece no portal.

Uma consulta mantém a data original da marcação de estudo. A nova marcação confirmada recebe a hora do servidor. Alterações editoriais de conteúdo podem definir a propriedade opcional `studyVersion` na entrada do catálogo. A Jornada usa essa versão para considerar válida a leitura daquele conteúdo. Favoritos e datas de consulta usam o mesmo identificador canônico e continuam disponíveis nas novas versões editoriais.

Entre abas, os Web Locks coordenam a escrita na cópia local. O formulário salva os quatro valores juntos e verifica a revisão observada no início da edição. Quando o servidor recebe uma edição desatualizada, conserva a versão atual e permite ao aluno revisar os valores. É possível retirar uma meta ou a data da prova limpando o campo correspondente.

Com a ativação desabilitada, o portal mantém a experiência local. Desativar a sincronização mantém os registros remotos e as operações pendentes para retomada depois. A Jornada carrega seus índices sob demanda e permanece limitada ao CLF-C02. [Contrato e implantação](cloud-learning-persistence.md)

## Evidências

- [Onboarding e percurso antes e depois, medições e reprodução](evidence/student-experience-v3/README.md)
- [Desktop claro, com tentativa ativa, revisão vencida e erros recentes](images/minha-jornada-clf-c02/jornada-desktop-claro.jpg)
- [Desempenho por domínio e modo](images/minha-jornada-clf-c02/jornada-desempenho-desktop.jpg)
- [Mobile escuro a 320 px com texto a 200%](images/minha-jornada-clf-c02/jornada-mobile-320-escuro.jpg)
