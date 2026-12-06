# Minha jornada de estudos · CLF-C02

No menu do portal, abra **Minha jornada de estudos**, ao lado de Simulados AWS e Biblioteca AWS. O endereço `?jornada=clf-c02` também abre o painel da conta autenticada. Na Biblioteca, as páginas de serviço, fundamento e comparação oferecem os controles de leitura e favoritos.

No primeiro acesso, **Começar minha preparação** abre a Jornada mesmo enquanto a turma ainda não aparece. A verificação acadêmica continua disponível nessa tela.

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
