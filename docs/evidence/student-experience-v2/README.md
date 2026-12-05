# Student Experience V2 · Parte A

As capturas usam a V1 integrada (`7063b4b4`) e a V2 (`fbc59fec`), com os mesmos dados sintéticos, idioma pt-BR, relógio, preferências de aparência e dimensões de janela. Jornada e Biblioteca foram capturadas no Chromium 153 com `learningSync` desligado e requisições restritas à origem local. A validação com sincronização ativa usa a API local com Moto.

## Comparação visual

| Cenário | V1 integrada | V2 |
|---|---|---|
| Jornada no desktop, claro | [Antes](desktop-claro-jornada-antes.jpg) | [Depois](desktop-claro-jornada-depois.jpg) |
| Evidências da Jornada no desktop | [Antes](desktop-claro-evidencias-antes.jpg) | [Depois](desktop-claro-evidencias-depois.jpg) |
| Biblioteca no desktop, claro | [Antes](desktop-claro-biblioteca-antes.jpg) | [Depois](desktop-claro-biblioteca-depois.jpg) |
| Jornada no celular, escuro | [Antes](mobile-escuro-jornada-antes.jpg) | [Depois](mobile-escuro-jornada-depois.jpg) |
| Biblioteca no celular, escuro | [Antes](mobile-escuro-biblioteca-antes.jpg) | [Depois](mobile-escuro-biblioteca-depois.jpg) |
| Navegação acadêmica em 390 px, claro | [Antes](mobile-claro-navegacao-academica-antes.jpg) | [Depois](mobile-claro-navegacao-academica-depois.jpg) |
| Busca por “filas de mensagens” em 390 px, claro | [Antes](mobile-claro-busca-antes.jpg) | [Depois](mobile-claro-busca-depois.jpg) |
| Ação da Jornada em 320 px, texto a 200%, escuro | [Antes](320-texto200-acao-jornada-antes.jpg) | [Depois](320-texto200-acao-jornada-depois.jpg) |
| Navegação acadêmica em 320 px, texto a 200%, escuro | [Antes](320-texto200-navegacao-academica-antes.jpg) | [Depois](320-texto200-navegacao-academica-depois.jpg) |
| Resumo de dois Flashcards em 320 px, texto a 200%, claro | [Antes](320-texto200-resumo-flashcards-antes.png) | [Depois](320-texto200-resumo-flashcards-depois.png) |

| Medida | Janela e escala de texto | V1 integrada | V2 |
|---|---|---:|---:|
| Altura da barra e linhas de destinos | 390 × 844, 100% | 113 px, 2 linhas | 61 px, 1 linha |
| Altura da navegação no fluxo e linhas de destinos | 320 × 640, 200% | 265 px, 4 linhas | 201 px, 3 linhas |
| Posição vertical de “Retomar simulado” | 1440 × 900, 100% | 348 px | 238 px |
| Posição vertical de “Retomar simulado” | 390 × 844, 100% | 415 px | 413 px |
| Posição vertical de “Retomar simulado” | 320 × 640, 200% | 1527 px | 1212 px |
| Posição vertical do campo de busca | 390 × 844, 100% | 755 px | 592 px |
| Recomendações complementares no cenário capturado | Todas as janelas | 4 | 2 |
| Resultado Amazon SQS para “filas de mensagens” | Todas as janelas | 0 | 1, com 11 questões relacionadas |
| Largura do documento no resumo de Flashcards | 320 × 640, 200% | 380 px | 320 px |

As posições partem do topo do documento e representam esse cenário. Em 320 px com texto a 200%, a navegação entra no fluxo e a ação da Jornada continua após a primeira tela. A folha acadêmica tem rolagem interna para alcançar os cinco destinos. As capturas da folha têm como referência o menu móvel anterior, que expunha os destinos acadêmicos na própria barra. [Medições](medicoes.json)

## Roteiro de verificação

1. Na Jornada com um simulado em andamento, cartões a revisar e erros recentes, abra a ação principal. Confira questão, marcações, idioma e prazo da tentativa. Na ausência da tentativa, confira a ordem das próximas ações e seus motivos.
2. Abra “Evidências por domínio”. Alterne modo, dificuldade e intervalo por teclado. No exame sintético com 1 acerto e 1 questão incompleta no mesmo domínio, confira 1/2 sobre o total e 1/1 entre respostas completas. Em um domínio sem respostas completas, confira a ausência desse segundo percentual.
3. Na Biblioteca, busque “filas de mensagens”. Abra Amazon SQS, marque como favorito e como estudado e volte ao catálogo. Confira os filtros, as tarefas 3.6 e 3.8, a paginação A–Z, o Comparador e os links existentes. Refaça em uma segunda conta sintética e com a sincronização ativa e inativa.
4. No celular, abra “Minha turma”, percorra os cinco controles e “Fechar” com Tab e com Shift+Tab. Confira o foco após Escape e após abrir um destino. Em 320 px com a fonte padrão de 32 px, verifique a rolagem da folha e o resumo de Flashcards após avaliar dois cartões.
5. Confira Claro, Escuro e Sistema. Repita os percursos do Simulado e do Flashcard em modo foco e os destinos pré-existentes de instrutor e administrador.

Os resultados por domínio usam o histórico de tentativas acessível à conta e a última autoavaliação vigente por cartão no período. A conclusão explícita de leitura é comparada com o erro e com a versão editorial declarada no catálogo. Fichas sem versão declarada usam a marcação de leitura existente. O aceite autenticado pós-publicação, leitores de tela e dispositivos físicos estão fora desta rodada de evidência. Os títulos e pesos dos domínios seguem o guia oficial. [Guia CLF-C02 da AWS](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/)
