# Refinamentos editoriais do CLF-C02

As capturas usam uma conta sintética no Chromium a 390 px, com sincronização em ambiente local. A referência anterior é a main do deploy #58, `f7c7e6d1d07a838502b761114017aa3320730734`.

| Cenário | Antes | Depois |
| --- | --- | --- |
| SIM-01 · Prévia do Treino rápido no nível Difícil | [Captura](sim-01-treino-dificil-antes.png) | [Captura](sim-01-treino-dificil-depois.png) |
| UX-10 · Data pretendida salva e formulário de metas aberto | [Captura](ux-10-data-na-jornada-antes.png) | [Captura](ux-10-data-na-jornada-depois.png) |

## SIM-01 · Aprofundamento nos simulados

O cotejo de `evidence/content/scope-candidates-24.csv`, no ZIP original, confirmou 23 cobranças complementares diretas, dez no Fácil, oito no Difícil e cinco no Muito difícil. O catálogo CLF-C02, o Treino rápido, a Revisão de erros e a configuração do simulado completo agora usam o mesmo aviso sobre a finalidade preparatória, os temas complementares e o critério editorial das dificuldades. A descrição de Muito difícil continua destacando interpretação e eliminação.

O aviso usa a mesma condição do guia de eliminação. Ambos aguardam o histórico e ficam ocultos enquanto há exame em andamento. O teste com a leitura remota retida confirma que a configuração aberta recebe o aviso sem perder a seleção de tempo ou o foco.

## UX-10 · Data pretendida da prova

A Jornada identifica a data como referência pessoal. O campo aponta para um texto que explica que as atividades, as revisões e as leituras orientam as sugestões, e que a quantidade de estudo ainda não é ajustada aos dias restantes. O teste salva duas datas e compara o plano exibido após cada gravação.

## LIB-04 · Amazon Textract

- A questão `19` de `clf-c02-very-hard-05-v1` pede entidades, expressões-chave e sentimento de artigos que já estão em formato textual. O índice associa a questão a `s:comprehend` como assunto principal e a `f:machine-learning-e-ia` como complementar. A relação com `s:textract` é pertinente para explicar, na revisão, por que extrair campos de um documento digitalizado resolve outra etapa. O Flashcard `svc-textract-formularios-digitalizados` já pratica a extração de texto e campos na tarefa 3.7 do CLF-C02. O parecer é documental e o índice mantém os vínculos existentes. [Questão 19](../../../frontend/practice-exams/clf-c02-very-hard-05.js#L434) · [Flashcard](../../../frontend/data/aws-flashcards/services.js#L395) · [Amazon Comprehend](https://docs.aws.amazon.com/comprehend/latest/dg/concepts-insights.html) · [Amazon Textract](https://docs.aws.amazon.com/textract/latest/dg/what-is.html)
- Na questão `34` de `clf-c02-very-hard-04-v1`, o Textract é uma etapa do cenário. O requisito decisivo é orquestrar as etapas, e o índice já aponta `s:step-functions` como assunto principal. [Questão 34](../../../frontend/practice-exams/clf-c02-very-hard-04.js#L576)

## Handoff visual

No diagrama original, a seta entre o objeto S3 e o Textract deixava implícito quem iniciava a análise. As reproduções em desktop e mobile foram compartilhadas na pasta de evidências da frente visual. O Claude Code OP 1 recebeu o achado e registrou no próprio trabalho que o sistema financeiro chama `AnalyzeExpense` com a referência do objeto e recebe o resultado. [API AnalyzeExpense](https://docs.aws.amazon.com/textract/latest/APIReference/API_AnalyzeExpense.html)

## Verificação

- 768 testes Node e 83 testes Chromium nas suítes de simulados, persistência de tentativas e Jornada, incluindo migração e concorrência das metas.
- Build do frontend, verificação do OpenAPI e verificação do catálogo gerado contra a main publicada.
- Comparação dos objetos completos dos bancos com a main publicada confirmou os 20 bancos idênticos, com 65 questões por banco, 1.300 identidades e os quatro níveis.
