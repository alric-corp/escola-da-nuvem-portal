# Flashcards AWS para CLF-C02

Entre em **Biblioteca AWS → Flashcards**. Tente responder de memória e revele a resposta para conferir o que conseguiu explicar. Após revelar, escolha **Não lembrei**, **Com dificuldade** ou **Lembrei**. O intervalo estimado aparece antes da confirmação. A escolha descreve sua lembrança e orienta a próxima revisão.

Uma sessão oferece até **10, 20 ou 30 cartões**, com 20 como padrão. A tela informa a quantidade disponível, a posição na fila e os resultados das avaliações. Encerrar antes do fim mantém as avaliações confirmadas. Abrir um conteúdo relacionado, revelar uma resposta ou sair antes de confirmar preserva a programação anterior do cartão.

## Modos de estudo

| Modo | Como a fila é montada |
| --- | --- |
| Revisão diária | Seleciona primeiro as revisões disponíveis, com prioridade para as mais antigas. Usa as vagas restantes para apresentar até cinco cartões novos por sessão. |
| Estudar por categoria | Usa a categoria escolhida na Biblioteca. |
| Estudar por domínio | Usa o domínio da tarefa editorial do cartão no guia CLF-C02. |
| Revisar minhas dificuldades | Prioriza cartões associados a mais questões respondidas incorretamente nas tentativas concluídas do usuário. |
| Explorar todos os cartões | Permite escolher a fila por busca, categoria e domínio. |

Em filas com variedade suficiente, a seleção pode alternar domínio ou categoria com uma opção entre os próximos cinco cartões. A separação entre vencidos e novos na revisão diária é preservada. Nas dificuldades, a alternância ocorre dentro de uma mesma prioridade. Cada sessão começa com uma fila finita.

**Estude com Flashcards** aparece nas fichas de serviços, fundamentos e comparações. O link abre a seleção de cartões relacionados e a sessão começa após a escolha do aluno. Na prática, os vínculos aparecem após confirmar a resposta. Após concluir uma tentativa, **Revisar com Flashcards** abre cartões ligados às respostas incorretas presentes no plano de revisão. Cada questão diferente acrescenta no máximo um sinal de dificuldade por cartão, ainda que haja vários vínculos. Esse sinal afeta a ordem sugerida de estudo. A avaliação de lembrança acontece na sessão do cartão.

A sessão começa no modo foco. Use a navegação nativa dos botões por teclado ou toque. As teclas **1**, **2** e **3** correspondem às três avaliações na ordem mostrada, quando a resposta já estiver revelada e o foco estiver na área de estudo. No modo foco, as ações da sessão continuam acessíveis à navegação por teclado.

Depois de revelar, compare a resposta com o que você conseguiu recuperar de memória. Use **Não lembrei** quando a informação principal escapou, **Com dificuldade** quando houve lembrança parcial ou esforço com lacunas, e **Lembrei** quando recuperou os critérios centrais. A autoavaliação orienta a próxima revisão. Para verificar sua compreensão, aplique o conceito em outro cenário.

## Agendamento

Cada cartão começa sem histórico. Para essa condição e para a recuperação após um lapso, o estágio é **−1**. Lembrar pela primeira vez avança para **0** e agenda um dia.

| Avaliação | Transição | Prazo |
| --- | --- | --- |
| Não lembrei | Volta ao estágio −1, inclusive em lapsos sucessivos. | 10 minutos. |
| Com dificuldade | Mantém o estágio atual. | 12 horas no estágio −1. Nos demais, metade do intervalo do estágio. |
| Lembrei | Avança um estágio, até o limite. | O intervalo do estágio alcançado. |

A sequência dos estágios de **0 a 6** é **1, 3, 7, 14, 30, 60 e 90 dias**. Um acerto após um lapso volta ao intervalo de um dia. O prazo parte do momento da avaliação, inclusive quando a revisão acontece depois do vencimento. Se o relógio voltar, a data da avaliação fica limitada pela última avaliação registrada para evitar regressão. Uma mudança grande no relógio pode afetar o que aparece disponível até o horário voltar à normalidade.

Os prazos usam timestamps e períodos fixos de 24 horas. A agenda mostra o horário deste dispositivo, e o contador de cartões revisados hoje usa sua data local. A proposta é uma heurística inspirada no Leitner. Alunos podem adaptar o uso com sessões livres e avaliações coerentes com sua lembrança.

## Onde o progresso fica

Com a sincronização ativa, a agenda confirmada usa as avaliações que o serviço confirmou. A interface distingue avaliações pendentes e em conflito. A fila da sessão fica nesta aba.

Com a sincronização desligada, o progresso fica neste navegador. Limpar os dados do site pode apagar as avaliações. Em ambientes com armazenamento compatível, cada registro é separado por identificador da conta, certificação, cartão e versão editorial. O conteúdo publicado define a versão. Correções textuais mantêm a versão quando preservam o sentido pedagógico. Uma mudança de sentido recebe uma nova versão e começa com progresso novo para aquele cartão.

O progresso local de revisão usa `localStorage`. A sessão em andamento usa `sessionStorage` para retomar a fila após recarregar a mesma aba. Para salvar uma avaliação local, a aplicação serializa a operação por cartão com Web Locks e confere se o registro segue na revisão que a aba viu. Isso evita gravar a mesma confirmação duas vezes ou sobrescrever uma avaliação mais recente em outra aba do mesmo navegador.

Quando faltam o identificador da conta, o armazenamento ou Web Locks, a aplicação permite continuar com progresso temporário em memória e sinaliza essa condição. Dados inválidos são descartados na leitura. Navegadores e dispositivos diferentes mantêm progressos próprios.

## Manutenção do catálogo e validação

As tuplas editoriais em `frontend/data/aws-flashcards/` têm ID, tarefa do CLF-C02, tipo, pergunta, resposta, explicação e referências canônicas. Um link oficial adicional e a versão editorial são opcionais. A versão padrão é 1. O build herda os links oficiais das fichas associadas, verifica IDs e enunciados, e gera o baralho separado do índice de referências. O portal carrega o baralho ao entrar em Flashcards.

A [matriz editorial](matriz-flashcards-clf-c02.tsv) lista os cartões que cobrem cada serviço, fundamento e comparação. Execute os comandos na raiz do repositório para atualizar a matriz e verificar a lógica de revisão.

```sh
node scripts/build-flashcards.mjs --matrix
node --test tests/aws-flashcards.mjs
```

## Cobertura editorial

O baralho tem **231 cartões** e **559 associações**. A matriz cobre 111 fichas de serviços e recursos, 34 fundamentos e 28 comparações. Cada cartão tem um domínio e uma categoria de referência para os filtros.

| Domínio | Cartões |
| --- | ---: |
| Conceitos da nuvem | 27 |
| Segurança e conformidade | 50 |
| Tecnologia e serviços da nuvem | 130 |
| Cobrança, preços e suporte | 24 |

| Categoria | Cartões |
| --- | ---: |
| Computação | 18 |
| Armazenamento | 23 |
| Bancos de dados | 13 |
| Redes e entrega de conteúdo | 28 |
| Segurança, identidade e conformidade | 35 |
| Serverless | 3 |
| Containers | 6 |
| Gerenciamento e governança | 30 |
| Gestão financeira e custos | 11 |
| Integração de aplicações | 10 |
| Analytics | 8 |
| Machine Learning e IA | 11 |
| Migração e transferência | 13 |
| Ferramentas do desenvolvedor | 5 |
| Frontend web e mobile | 1 |
| Internet das Coisas (IoT) | 1 |
| Aplicações empresariais | 3 |
| Computação para usuário final | 3 |
| Capacitação e suporte | 4 |
| Conceitos transversais | 5 |

### Padrão editorial das respostas de cenário

Uma pergunta de cenário não termina no nome do serviço. A resposta traz o serviço ou conceito e o critério que o torna a escolha certa, em cerca de 12 palavras ("Amazon Macie: classifica o conteúdo de objetos S3 e localiza dados pessoais."). A pergunta descreve a necessidade sem repetir o nome da resposta. A explicação acrescenta, quando cabe, o motivo, o limite de uso ou o erro conceitual comum, como confundir CloudTrail (quem agiu) com Config (como a configuração mudou). Cada cartão trata uma ideia e herda a fonte oficial dos conteúdos canônicos (`s:`, `f:`, `c:`), com data de revisão no baralho.

A revisão FC-7 (#118) reescreveu as respostas de 76 cenários que citavam só o nome, em 107 cenários e 231 cartões. IDs e versões permanecem os da baseline, porque o objetivo de cada cartão é o mesmo. Um teste fixa essa lista em `tests/flashcards-editorial-v2.mjs`.

As [12 capturas de validação](images/flashcards-clf-c02/) usam uma conta e um histórico fictícios. Estes comandos atualizam as capturas.

```sh
npm run build
AWS_FLASHCARDS_EVIDENCE=docs/images/flashcards-clf-c02 node --test tests/aws-flashcards-browser.mjs
```
