# Learning Excellence V3 · CLF-C02

A integração parte de `a9fe6d6faca6cda23a0f56fa138e60e96ac4c0a4`, referência da release `a9fe6d6faca6-a66044fbd646` e do deploy #57.

| Operação | Commit integrado | Entrega e evidências |
| --- | --- | --- |
| OP 1 | `231438995a6ad86c0a72feafc51c80b64be25622`, `a79d14da3cd05f79918c64cf23773e1cc4dcd202` | A fixture da agenda cria a sessão sintética usando o relógio fixado pelo teste. A asserção da Jornada verifica a rota guiada e a ficha canônica. |
| OP 2 | `67f2bb4444869975d83d64bcc82b167879d1067e` | A apresentação de sincronização separa estados e identifica tentativas homônimas pela dificuldade e Flashcards pela pergunta da versão. [Roteiro e evidências](clf-sync-experience.md) |
| OP 3 | `bc6f77704178752e8e4a1a6612cba4a609aa5694` | Os Simulados explicam dificuldade, condições de prova e destino do treino. O seletor de domínio mostra o valor inteiro em 320 px com texto ampliado. [Roteiro e evidências](evidence/clf-c02-assessment-excellence/README.md) |
| OP 4 | `375c7a74bdfc0e474a0643b3042b13e6151314e0` | O primeiro acesso oferece a preparação antes do vínculo acadêmico. O percurso usa oito leituras em ordem editorial, preserva a navegação dos links diretos e deixa o aluno escolher qualquer etapa. A Jornada explica os sinais de progresso. [Roteiro e evidências](evidence/student-experience-v3/README.md) |
| OP 5 | `2838c3a00ec5fb10256a3c8aebca31437731017e` | Flashcards explicam a avaliação e a agenda. Desafios ajustam a leitura e o uso em telas estreitas. [Flashcards](flashcards-clf-c02.md) · [Desafios](desafios-conceituais-clf-c02.md) |

O pacote experimental da OP 5 permanece disponível como protótipo separado. A comparação com a amostra editorial da auditoria e a avaliação dos cenários LIB-01, LIB-04 e UX-10 dependem do ZIP de referência. As regressões do produto têm reproduções próprias com dados sintéticos.

## Verificação da integração

- Confira as modalidades e a Jornada com o histórico de tentativas em carregamento, com exame ativo e depois da conclusão confirmada. Em Biblioteca e Jornada, as sugestões de desafios aguardam a carga e ficam ocultas durante o exame. O guia contextual dos Simulados segue o estado da tentativa.
- Confira a leitura de progresso em duas contas e a agenda dos Flashcards com sincronização ativa e inativa. Em cada conflito, compare o nome na lista, o nome na confirmação e a intenção local selecionada.
- Confira o primeiro acesso sem turma, o painel da conta vinculada, os links diretos, as sete passagens do percurso, a marcação explícita e a navegação em 320 px com texto a 200%.
- Confira o conteúdo dos vinte bancos, os 1.300 IDs, os quatro níveis, as fórmulas de pontuação e a repetição espaçada pela comparação com a base e pelas suítes de regressão.
- Registre no PR o merge temporário, seus pais e a árvore Git. Cada um dos quatro jobs tem de registrar esse checkout na mesma tentativa. Após a integração pelo Owner, acompanhe o deploy automático e confira o manifesto servido pelo ponteiro público antes de outra integração. [Prova do CI](ci-pr-evidence.md) · [Publicação](../infra/FRONTEND-RELEASES.md)
