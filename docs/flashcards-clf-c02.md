# Flashcards AWS para CLF-C02

Entre em **Biblioteca AWS → Flashcards**. Tente responder de memória e revele a resposta para conferir o que conseguiu explicar. Após revelar, escolha **Não lembrei**, **Lembrei com esforço** ou **Lembrei**. Nas revisões programadas, o intervalo estimado aparece antes da confirmação.

Uma sessão oferece até **10, 20, 30 ou 50 cartões**, com 20 como padrão. A tela informa a quantidade disponível, a posição na fila e os resultados das avaliações. Encerrar antes do fim mantém as avaliações confirmadas. Abrir um conteúdo relacionado, revelar uma resposta ou sair antes de confirmar preserva a programação anterior do cartão. Avaliar um cartão que ainda não venceu é prática e também preserva a programação.

## Painel inicial

Ao lado do título **Flashcards AWS**, confira o tamanho do catálogo e a distribuição dos cartões na agenda. Abaixo, a oferta mostra quantos cartões você receberá ao clicar em **Começar revisão**. Quando a fila tem só cartões em prática, a ação passa a ser **Começar prática**, porque a sessão não altera a agenda.

- **Catálogo e agenda:** o painel mostra o total do catálogo, quantos cartões nunca foram avaliados, quantos têm revisão disponível e quantos têm uma revisão futura. Com sincronização, a contagem de cartões sem avaliação usa os dados confirmados. Quando a agenda ainda não é conhecida, só aparece o total do catálogo.
- **Próxima sessão:** acima do botão, o painel separa revisões disponíveis, novos e cartões em prática na fila inicial. A previsão e o botão usam a mesma seleção (`selectFlashcards`). A fila pode ter menos cartões que o tamanho escolhido.
- **Oferta atualizada:** se a disponibilidade mudar entre a exibição e o clique (por exemplo, um cartão vence), o painel mostra a nova composição e não inicia uma fila diferente da que o aluno viu.
- **Reaprendizagem:** um cartão esquecido volta até duas vezes na mesma sessão. Essas reapresentações não entram na contagem prévia, não contam como novos e não entram na meta diária.
- **Meta diária:** a meta de **Minha jornada** aparece em uma linha, só para leitura. Enquanto as metas sincronizadas carregam, o painel diz que está carregando. A linha se atualiza quando a meta chega do servidor ou muda em outra aba. Ela conta os cartões distintos avaliados hoje; prática e reapresentações não somam. Sem meta definida, o painel oferece o caminho para Minha jornada.
- **Tamanho e ritmo.** O tamanho é o máximo da fila inicial. A prévia explica quando o limite de novos deixa vagas. Para uma sessão de até 50 cartões com cinco revisões disponíveis e novos suficientes, Regular oferece 15 e Intensivo oferece 35. **Explorar todos os cartões · Livre** permite chegar a 50 também com cartões em prática.
- **Escolha do conteúdo.** Ao lado da ação de início, **Explorar todos os cartões · Livre** abre a busca sem filtros anteriores. Use **Domínio, categoria e dificuldades** para escolher uma dessas formas de estudo. **Voltar à revisão diária** retoma o ritmo anterior e mantém o tamanho escolhido nesta visita. Em **Progresso no baralho**, consulte o total e os estados de cada domínio CLF-C02.
- **Primeiro acesso.** O convite ao tutorial pode ser concluído ou pulado. Depois, use **Como estudar com Flashcards** no cabeçalho para revê-lo. Uma sessão pausada também dá acesso ao atalho.
- **Pausa.** A tela mostra o tamanho da fila original e quantos cartões restam, incluindo retornos de reaprendizagem já previstos. **Retomar sessão** usa a fila salva. **Configurar a próxima sessão** abre ajustes independentes. Recarregar a aba devolve a próxima configuração a Regular e 20 cartões.
- **Continuidade:** depois de concluir, use **Continuar estudando** para conferir a próxima oferta. A sessão só começa quando você escolher a ação de início. A previsão de 14 dias considera apenas cartões com revisão programada. Cartões novos ficam disponíveis no catálogo e entram na fila conforme o ritmo.
- **Próximas revisões:** aparecem em uma linha. O aviso de conexão aparece e some na transição de rede, sem precisar navegar. Os estados da agenda são distintos: sem conexão, avaliação em conflito, avaliação pendente, avaliação salva só neste navegador e carregando.
- **Limitação conhecida:** a 320 px com texto a 200%, o título "Flashcards AWS" do cabeçalho compartilhado da Biblioteca não cabe em uma linha sem reduzir a fonte. Ele já se partia antes da #115.
- **Evidências.** [Flashcards Experience V3.1](evidence/flashcards-experience-v31/README.md), [Flashcards Experience V3](evidence/flashcards-experience-v3/README.md) e [painel da #115](evidence/flashcards-home-115/README.md).

## Ritmos e modos de estudo

| Ritmo | Cartões novos por sessão |
| --- | --- |
| Leve | Até 5, nas vagas que restarem depois das revisões disponíveis. |
| Regular (padrão) | Até 10, nas vagas que restarem depois das revisões disponíveis. |
| Intensivo | Até 30, nas vagas que restarem depois das revisões disponíveis. |
| Livre | Usa os cartões elegíveis da busca e dos filtros. O único limite de seleção é o tamanho da sessão. |

Os limites de novidades valem a cada sessão. Com uma revisão vencida, tamanho 20 e ritmo Intensivo, a fila pode ter uma revisão e 19 cartões novos. No ritmo Livre, cartões com revisão futura podem entrar como prática.

| Modo | Como a fila é montada |
| --- | --- |
| Revisão diária | Seleciona primeiro as revisões disponíveis, com prioridade para as mais antigas. Usa as vagas restantes para apresentar cartões novos até o limite do ritmo escolhido. |
| Estudar por categoria | Usa a categoria escolhida na Biblioteca. |
| Estudar por domínio | Usa o domínio da tarefa editorial do cartão no guia CLF-C02. |
| Revisar minhas dificuldades | Prioriza cartões associados a mais questões respondidas incorretamente nas tentativas concluídas do usuário. |
| Explorar todos os cartões · Livre | Permite buscar e combinar categoria e domínio, sem limite adicional de novos. |

Em filas com variedade suficiente, a seleção pode alternar domínio ou categoria com uma opção entre os próximos cinco cartões. A separação entre vencidos e novos na revisão diária é preservada. Nas dificuldades, a alternância ocorre dentro de uma mesma prioridade. Cada sessão começa com uma fila finita.

**Estude com Flashcards** aparece nas fichas de serviços, fundamentos e comparações. O link abre a seleção de cartões relacionados e a sessão começa após a escolha do aluno. Na prática, os vínculos aparecem após confirmar a resposta. Após concluir uma tentativa, **Revisar com Flashcards** abre cartões ligados às respostas incorretas presentes no plano de revisão. Cada questão diferente acrescenta no máximo um sinal de dificuldade por cartão, ainda que haja vários vínculos. Esse sinal afeta a ordem sugerida de estudo. A avaliação de lembrança acontece na sessão do cartão.

### Voltar ao estudo de origem

O painel e o resumo oferecem o retorno à atividade que levou aos Flashcards. O retorno à Jornada usa a entrada de navegação original para recuperar o filtro, as seções abertas e o foco quando o atalho ainda existe. Se o navegador não oferece a Navigation API, o botão abre a Jornada pelo endereço padrão. As fichas de Serviços e Fundamentos recuperam o convite de origem quando disponível. O Comparador preserva os participantes válidos e coloca o foco no título.

O botão **Voltar ao desafio** depende de uma validação feita nesta visita. Ele recupera a montagem e o resultado sem nova avaliação. Dois desafios podem apontar para os mesmos cartões, por isso a URL dos cartões sozinha não identifica o desafio. O portal guarda em memória uma origem por vez, confere a conta e a navegação e bloqueia a volta ao resultado em exame ativo ou com histórico indisponível. Recarregar descarta esse contexto temporário. O contrato de retomada da fila continua valendo.

### Controles da sessão

A sessão começa no modo foco. Use a navegação nativa dos botões por teclado ou toque. As teclas **1**, **2** e **3** correspondem às três avaliações na ordem mostrada, quando a resposta já estiver revelada e o foco estiver na área de estudo. No modo foco, as ações da sessão continuam acessíveis à navegação por teclado.

Depois de revelar, compare a resposta com o que você conseguiu recuperar de memória. Use **Não lembrei** quando a informação principal escapou, **Lembrei com esforço** quando houve lembrança parcial ou esforço com lacunas, e **Lembrei** quando recuperou os critérios centrais. Para verificar sua compreensão, aplique o conceito em outro cenário.

## Revisão programada e prática

Em cada sessão, a tela distingue dois tipos de apresentação.

| Tipo | Quando ocorre | Efeito da avaliação |
| --- | --- | --- |
| Revisão programada | O cartão é novo, com a agenda confirmada como vazia, ou está vencido (`dueAt` menor ou igual ao horário atual). | Mantém o fluxo e o agendamento descritos abaixo. |
| Prática | O cartão ainda não venceu, a agenda ainda não foi carregada, há avaliação pendente ou em conflito, ou o cartão está em reaprendizagem. | Registra só o desfecho local da sessão. Não envia comando de revisão e não altera `stage`, `dueAt`, `reviewedAt` nem `count`. |

Nos modos categoria, domínio, dificuldades, livre e relacionados, a seleção informa quantos cartões são de revisão programada e quantos são de prática. Durante a sessão, uma etiqueta acima da pergunta, o texto dos três botões e o resumo repetem a diferença. Na prática, os botões mostram "Prática: agenda inalterada" no lugar do intervalo. O resumo conta a prática à parte e não mostra horário de revisão para ela. A revisão diária só seleciona cartões vencidos e novos.

Uma apresentação anunciada como prática permanece prática até o fim da sessão, mesmo que o vencimento chegue antes do clique. Se uma apresentação de revisão deixar de ser elegível antes da avaliação (por exemplo, pelo relógio do dispositivo), a avaliação vira prática e a tela avisa. Quando outra aba ou dispositivo já confirmou uma revisão, a agenda preserva o registro mais recente e a resposta desta sessão também fica como prática.

Esta proteção vale para o cliente atualizado. O servidor continua aplicando a avaliação que recebe, sem checar o vencimento. Clientes anteriores e chamadas diretas à API não obedecem a esta regra.

### Contrato de fila para a FC-3 e a #114

A função `classifyFlashPresentation`, em `frontend/aws-flashcards.js`, é a fonte da classificação. Ela recebe o registro do cartão, o horário atual, se a fonte da agenda é conhecida e se há operação pendente ou em conflito.

- Revisão: fonte conhecida, sem pendência, e cartão sem registro ou com `dueAt <= agora`.
- Prática: qualquer outro caso, inclusive fonte desconhecida, relógio inválido e registro com vencimento inválido.
- A classificação não escreve nada. A sessão guarda em `practice` as chaves dos cartões anunciados como prática, e essa condição não volta a revisão.
- Apenas a primeira passagem do cartão e da sua versão na sessão pode alterar a agenda, se for elegível. Um cartão já revisado no dia pode estar vencido novamente quando começa outra sessão. Se ainda estiver no prazo, a primeira passagem também é prática.

### Reaprendizagem na sessão

Depois de **Não lembrei** na primeira passagem, o cartão volta após três outros cartões distintos. Se a fila restante terminar antes, o retorno acontece no fim. Tente recuperar a resposta de memória antes de revelá-la novamente.

Há até duas reapresentações por cartão. **Lembrei** encerra a reaprendizagem como recuperação nesta sessão. **Lembrei com esforço** e **Não lembrei** permitem um novo retorno enquanto houver cota. Depois do segundo retorno, o resumo indica os cartões que atingiram o limite e que podem ser estudados em outra sessão.

As reapresentações são prática mesmo que o prazo da revisão chegue durante a sessão. O resumo mantém as primeiras avaliações e os retornos em contagens separadas. Os retornos ficam na aba em andamento e não acrescentam progresso confirmado nem avaliações à meta diária. Pausar guarda a posição e a cota e encerrar conserva as avaliações já gravadas. Sessões antigas preservam as primeiras avaliações e a posição original de cada cartão na fila.

## Agendamento

Cada cartão começa sem histórico. Para essa condição e para a recuperação após um lapso, o estágio é **−1**. Lembrar pela primeira vez avança para **0** e agenda um dia.

| Avaliação | Transição | Prazo |
| --- | --- | --- |
| Não lembrei | Volta ao estágio −1, inclusive em lapsos sucessivos. | 10 minutos. |
| Lembrei com esforço | Mantém o estágio atual. | 12 horas no estágio −1. Nos demais, metade do intervalo do estágio. |
| Lembrei | Avança um estágio, até o limite. | O intervalo do estágio alcançado. |

A sequência dos estágios de **0 a 6** é **1, 3, 7, 14, 30, 60 e 90 dias**. Um acerto após um lapso volta ao intervalo de um dia. O prazo parte do momento da avaliação, inclusive quando a revisão acontece depois do vencimento. Se o relógio voltar, a data da avaliação fica limitada pela última avaliação registrada para evitar regressão. Uma mudança grande no relógio pode afetar o que aparece disponível até o horário voltar à normalidade.

Os prazos usam timestamps e períodos fixos de 24 horas. A agenda mostra o horário deste dispositivo, e o contador de cartões revisados hoje usa sua data local. A proposta é uma heurística inspirada no Leitner. Alunos podem adaptar o uso com sessões livres e avaliações coerentes com sua lembrança.

## Onde o progresso fica

Com a sincronização ativa, a agenda confirmada usa as avaliações que o serviço confirmou. A interface distingue avaliações pendentes e em conflito. A fila da sessão fica nesta aba.

Com a sincronização desligada, o progresso fica neste navegador. Limpar os dados do site pode apagar as avaliações. Em ambientes com armazenamento compatível, cada registro é separado por identificador da conta, certificação, cartão e versão editorial. O conteúdo publicado define a versão. Correções textuais mantêm a versão quando preservam o sentido pedagógico. Uma mudança de sentido recebe uma nova versão e começa com progresso novo para aquele cartão.

O progresso local de revisão usa `localStorage`. A sessão em andamento usa `sessionStorage` para retomar a fila original após recarregar a mesma aba, inclusive com 50 cartões. Ritmo e tamanho são escolhas em memória, por conta e certificação, para a próxima sessão. Ao recarregar ou trocar de conta, voltam a Regular e 20. Uma versão anterior do portal com limite 30 não consegue retomar uma fila de 31 a 50 cartões. As avaliações já gravadas continuam no histórico. Para salvar uma avaliação local, a aplicação serializa a operação por cartão com Web Locks e confere se o registro segue na revisão que a aba viu. Isso evita gravar a mesma confirmação duas vezes ou sobrescrever uma avaliação mais recente em outra aba do mesmo navegador.

Quando faltam o identificador da conta, o armazenamento ou Web Locks, a aplicação permite continuar com progresso temporário em memória e sinaliza essa condição. Dados inválidos são descartados na leitura. Navegadores e dispositivos diferentes mantêm progressos próprios.

## Manutenção do catálogo e validação

As tuplas editoriais em `frontend/data/aws-flashcards/` têm ID, tarefa do CLF-C02, tipo, pergunta, resposta, explicação e referências canônicas. Depois das referências, a tupla aceita link oficial adicional, versão editorial e data de revisão do cartão (`AAAA-MM-DD`). A versão padrão é 1. Os cartões sem data própria usam 04/12/2026. O build herda os links oficiais das fichas associadas, verifica IDs, enunciados e datas, e gera o baralho separado do índice de referências. O portal carrega o baralho ao entrar em Flashcards.

A [matriz editorial](matriz-flashcards-clf-c02.tsv) lista os cartões que cobrem cada serviço, fundamento e comparação. Execute os comandos na raiz do repositório para atualizar a matriz e verificar a lógica de revisão.

```sh
node scripts/build-flashcards.mjs --matrix
node --test tests/aws-flashcards.mjs
```

## Cobertura editorial

O baralho tem **339 cartões** e **796 associações**. A matriz cobre 111 fichas de serviços e recursos, 34 fundamentos e 30 comparações. Cada cartão tem um domínio e uma categoria de referência para os filtros. Os inventários das ondas detalham as lacunas e as decisões editoriais. [Onda D1](evidence/flashcards-v3-d1/) · [Onda D2](evidence/flashcards-v3-d2/)

| Domínio | Cartões |
| --- | ---: |
| Conceitos da nuvem | 71 |
| Segurança e conformidade | 91 |
| Tecnologia e serviços da nuvem | 135 |
| Cobrança, preços e suporte | 42 |

| Categoria | Cartões |
| --- | ---: |
| Computação | 41 |
| Armazenamento | 27 |
| Bancos de dados | 13 |
| Redes e entrega de conteúdo | 31 |
| Segurança, identidade e conformidade | 55 |
| Serverless | 4 |
| Containers | 6 |
| Gerenciamento e governança | 77 |
| Gestão financeira e custos | 18 |
| Integração de aplicações | 10 |
| Analytics | 8 |
| Machine Learning e IA | 11 |
| Migração e transferência | 14 |
| Ferramentas do desenvolvedor | 5 |
| Frontend web e mobile | 1 |
| Internet das Coisas (IoT) | 1 |
| Aplicações empresariais | 3 |
| Computação para usuário final | 3 |
| Capacitação e suporte | 5 |
| Conceitos transversais | 6 |

### Padrão editorial das respostas de cenário

Uma pergunta de cenário não termina no nome do serviço. A resposta traz o serviço ou conceito e o critério que o torna a escolha certa, em cerca de 12 palavras ("Amazon Macie: classifica o conteúdo de objetos S3 e localiza dados pessoais."). A pergunta descreve a necessidade sem repetir o nome da resposta. A explicação acrescenta, quando cabe, o motivo, o limite de uso ou o erro conceitual comum, como confundir CloudTrail (quem agiu) com Config (como a configuração mudou). Cada cartão trata uma ideia e herda a fonte oficial dos conteúdos canônicos (`s:`, `f:`, `c:`), com data de revisão no baralho.

A revisão FC-7 (#118) reescreveu as respostas de 76 cenários que citavam só o nome, em 107 cenários e 231 cartões. IDs e versões permanecem os da baseline, porque o objetivo de cada cartão é o mesmo. Um teste fixa essa lista em `tests/flashcards-editorial-v2.mjs`.

As [12 capturas de validação](images/flashcards-clf-c02/) usam uma conta e um histórico fictícios. Estes comandos atualizam as capturas.

```sh
npm run build
AWS_FLASHCARDS_EVIDENCE=docs/images/flashcards-clf-c02 node --test tests/aws-flashcards-browser.mjs
```
