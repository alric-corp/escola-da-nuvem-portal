# Flashcards V3.2 no celular

Na [sessão sintética da #369](https://github.com/alric-corp/escola-da-nuvem-portal/issues/369), o número de cartões que exigiram rolagem manual só para alcançar as avaliações caiu de **9 em 10 para 0 em 10**. O botão **Revelar resposta** ficou visível nos dez cartões em ambas as versões.

## Comparação em 390 × 844

| Momento | [Base publicada](https://github.com/alric-corp/escola-da-nuvem-portal/commit/c9aba186f03b46c603ab4fbc08fd9efac517b3dc) | V3.2 |
| --- | --- | --- |
| Pergunta | [Antes](antes-pergunta.png) | [Depois](depois-pergunta.png) |
| Resposta curta | [Antes](antes-resposta-1.png) | [Depois](depois-resposta-1.png) |
| Resposta média | [Antes](antes-resposta-2.png) | [Depois](depois-resposta-2.png) |
| Resposta longa | [Antes](antes-resposta-3.png) | [Depois](depois-resposta-3.png) |

As capturas mostram a janela imediatamente após a ação, antes de qualquer rolagem de leitura ou busca. Ao revelar, a página se alinha automaticamente quando as três opções não cabem na posição inicial. Ela mantém o progresso e a pergunta quando há espaço. No cartão 3, o início da resposta ganha prioridade. A pergunta continua disponível acima. A avaliação segue o texto e as fontes no fluxo da página.

Em [390 × 600 sem modo foco](depois-sem-foco-390-600.png), a pergunta longa e o botão de revelação ficam acima do menu inferior. Em [320 × 844 com texto a 200%](depois-leitura-320-200.png), a rolagem de leitura permite alcançar a última linha sem uma barra sobre a resposta.

| Ordem | Assunto | Extensão | Caracteres | Antes (px extras) | Depois (px extras) |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Console da AWS | Curta | 93 | 249 | 0 |
| 2 | Agilidade | Média | 207 | 309 | 0 |
| 3 | Sub-redes na mesma zona | Longa | 425 | 504 | 0 |
| 4 | Amazon DocumentDB | Curta | 106 | 248 | 0 |
| 5 | Intenção e slots | Média | 205 | 349 | 0 |
| 6 | AWS Health API | Longa | 389 | 0 | 0 |
| 7 | Amazon Translate | Curta | 138 | 332 | 0 |
| 8 | AWS Pricing Calculator | Média | 212 | 335 | 0 |
| 9 | Residência dos dados | Longa | 403 | 501 | 0 |
| 10 | Persistência no EBS | Curta | 152 | 331 | 0 |

## Como medir

1. Usar o [teste de 10 avaliações](../../../tests/flashcards-focus-116-browser.mjs#L659) com Chromium 153.0.8010.12, toque emulado, tema claro e fonte padrão. Retomar a fila sintética em modo foco com dez cartões reais do catálogo de 339. A extensão soma resposta e explicação. Nesta amostra as curtas têm até 160 caracteres, as médias têm de 205 a 212 e as longas têm de 389 a 425.
2. Tocar em **Revelar resposta** por coordenadas e verificar o texto completo. Se o fim da explicação ultrapassar a janela, rolar 75% da altura para continuar a leitura, ou mais se necessário para chegar à última linha. Essa rolagem ocorreu só na base, no cartão 6, em que faltavam 15 px de texto. Ela já trouxe os controles para a tela.
3. Medir o que ainda falta para mostrar por inteiro o último botão, arredondando para cima em pixels CSS. Cada valor positivo é uma rolagem exclusiva para alcançar as avaliações. Verificar os três alvos por posição e por teste de toque no centro. Tocar em **Lembrei** e seguir até o resumo. O Playwright não rola a página para localizar os botões nesses passos.
4. Contar as dez gravações. Os testes adicionais exercitam **Não lembrei**, **Lembrei com esforço**, toque duplo, Enter repetido, último cartão, pausa e retomada, recarga, interrupção, vencidos, novos e isolamento entre contas. O [teste de leitura ampliada](../../../tests/flashcards-focus-116-browser.mjs#L738) verifica o início e a última linha de uma resposta maior que a tela.

A [linha de base](https://github.com/alric-corp/escola-da-nuvem-portal/issues/369#issuecomment-8179015220) foi registrada antes da alteração. Os deslocamentos automáticos de foco e alinhamento ficam fora da contagem de rolagens manuais. A amostra não prevê o número de gestos de uma pessoa, nem garante que todo cartão caiba em telas menores ou com texto ampliado. A verificação usou dados sintéticos, sem aparelho físico ou leitor de tela manual.

## Reprodução

Com as dependências e o Chromium do Playwright instalados, rode na revisão a conferir. Para reproduzir a base em uma worktree separada, use o mesmo arquivo de teste da V3.2 sobre o build do commit indicado acima. A asserção de acesso direto deve falhar na base depois das dez avaliações.

```sh
npm run build
AWS_FLASHCARDS_EVIDENCE="$(mktemp -d)" node --test --test-name-pattern='#369: dez avaliações' tests/flashcards-focus-116-browser.mjs
```
