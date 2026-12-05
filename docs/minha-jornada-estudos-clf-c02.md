# Minha jornada de estudos · CLF-C02

No menu do portal, abra **Minha jornada de estudos**, ao lado de Simulados AWS e Biblioteca AWS. O endereço `?jornada=clf-c02` também abre o painel da conta autenticada. Na Biblioteca, as páginas de serviço, fundamento e comparação oferecem os controles de leitura e favoritos.

## Origem dos indicadores

| Indicador | Fonte e regra |
| --- | --- |
| Simulados e tentativas | Modelos locais dos bancos ativos do CLF-C02. O painel consulta os registros disponíveis por conta e banco, com até 20 tentativas concluídas em cada banco. |
| Último e melhor resultado | Dentro de cada modo. O melhor usa a razão exata de acertos pelo total de questões. Em empate, aparece o resultado mais recente. |
| Histórico, domínios e dificuldades | Os filtros usam modo, dificuldade e 7, 30 ou 90 dias corridos incluindo hoje. Os percentuais somam acertos e dividem pela soma de questões no recorte de cada modo. Uma resposta com seleção incompleta fica em “incompletas”. Zero acertos em questões disponíveis e ausência de questões são estados distintos. |
| Leituras e favoritos | Serviços, fundamentos e comparações do catálogo canônico gerado no build. Só o botão **Marcar como estudado** registra leitura concluída. Abrir uma ficha registra apenas a última consulta. É possível desfazer ambas as marcações. |
| Flashcards | Agendamento e avaliações existentes. Revisões disponíveis são as que já chegaram à data prevista. A distribuição mostra a avaliação mais recente de cada cartão. O índice leve contém somente identificadores e versões dos cartões. |
| Metas | Flashcards distintos cuja última revisão ocorreu hoje, conteúdos distintos marcados desde segunda-feira e simulados distintos com uma tentativa concluída desde segunda-feira. Os limites do dia e da semana usam o fuso do navegador. A data pretendida para a prova é uma preferência editável. |

Os percentuais descrevem os simulados do portal. As avaliações de lembrança são autorrelatadas. Esses registros pertencem à preparação individual, separada da pontuação acadêmica, graduação e voucher.

## O que estudar hoje

A lista deduplica por simulado, sessão ou ID canônico e apresenta até cinco ações nesta ordem:

1. Retomar a tentativa válida iniciada mais recentemente. Uma sessão de Flashcards em andamento vem a seguir. A Jornada exibe uma tentativa expirada separadamente e o fluxo original do simulado consolida o resultado ao abrir o banco.
2. Revisar os Flashcards já disponíveis.
3. Reforçar até dois conteúdos vinculados a respostas incorretas de tentativas concluídas nos últimos 30 dias. A ordem considera número de erros relacionados, data do erro mais recente e identificador. Se a leitura foi marcada após o erro mais recente, o conteúdo sai dessa recomendação.
4. Continuar o último conteúdo consultado se ainda estiver sem marcação.
5. Abrir um fundamento inicial ou outro conteúdo ainda sem marcação. Sem tentativa em andamento, a lista pode oferecer a configuração de um simulado ainda sem conclusão.

A Jornada usa o plano da Aprendizagem Integrada para os erros. Durante uma tentativa, apenas a posição, o modo e o prazo entram na retomada. Abrir a Jornada preserva as respostas, o cronômetro e as marcações. A sessão ou tentativa começa ou continua após a ação do aluno.

## Persistência e evolução

Os controles salvam favoritos, leituras, última consulta e metas no computador atual, usando o identificador interno da conta e da certificação. A Jornada consulta o histórico dos simulados e os agendamentos dos Flashcards em suas fontes originais. Chaves de conteúdo vêm das fichas canônicas. Revisões de layout mantêm os IDs. A camada de persistência aceita versão editorial explícita por conteúdo e pode invalidar somente a marcação correspondente. As fichas atuais usam seus IDs estáveis. Os Flashcards já usam versões próprias.

Entre abas, as gravações com Web Locks releem o registro antes de aplicar a mudança. Se as metas foram modificadas desde o início da edição, o formulário mostra os valores salvos e permite revisá-los. Com armazenamento indisponível ou sem escrita concorrente segura, as novas alterações ficam na sessão da aba. Limpar os dados do site elimina o progresso local. O painel respeita a retenção do simulado e mostra a avaliação mais recente por cartão, pois o agendamento atual não guarda todo o histórico de avaliações.

O modelo da Jornada recebe um catálogo, modelos de tentativa e um repositório de progresso. Essa separação permite trocar o adaptador local por sincronização futura com resolução de conflitos por conta, certificação e conteúdo. O único catálogo disponível nesta versão é o CLF-C02. O painel carrega seus índices sob demanda. A casca do portal ainda carrega os módulos de Simulados e Serviços usados no restante da aplicação.

## Evidências

- [Desktop claro, com tentativa ativa, revisão vencida e erros recentes](images/minha-jornada-clf-c02/jornada-desktop-claro.jpg)
- [Desempenho por domínio e modo](images/minha-jornada-clf-c02/jornada-desempenho-desktop.jpg)
- [Mobile escuro a 320 px com texto a 200%](images/minha-jornada-clf-c02/jornada-mobile-320-escuro.jpg)
