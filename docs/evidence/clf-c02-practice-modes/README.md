# Evidências · Modalidades de treino CLF-C02

Escopo validado conforme o documento 15 da Parte B. As capturas usam o build estático em Chromium com aluno e turma fictícios. A comparação usa a mesma página da certificação, conta, viewport, tema e histórico vazio. A base é a `main` em `f3d704f03de91c296214e2fc761e193f83cb866a`, que inclui o corretivo da agenda de Flashcards.

| Cenário | Base | Candidato |
| --- | --- | --- |
| Entrada, 1440 × 900, Claro | [Níveis](base-entradas-desktop-claro.png) | [Modalidades e níveis](partb-01-entradas-desktop-claro.png) |
| Entrada, 390 × 844, Escuro | [Níveis](base-entradas-390-escuro.png) | [Modalidades](partb-04-entradas-390-escuro.png) |

- A certificação apresenta as três entradas antes dos quatro níveis. O caminho de Simulado completo leva à seleção do nível e banco existentes. [Desktop escuro](partb-01-entradas-desktop-escuro.png) · [Mobile claro](partb-04-entradas-390-claro.png)
- Cobrança, nível Difícil, com limite de 20. A prévia mostra 17 questões do Simulado 4, modo prática e tempo livre. O aluno também pode usar modo exame ou escolher outro banco livre manualmente. [Treino rápido](partb-02-treino-17-desktop-claro.png)
- A revisão agrupa erros completos e questões incompletas pelo banco de origem e informa a quantidade efetiva. [Revisão com histórico local](partb-03-revisao-desktop-claro.png)
- O treino cabe a 320 × 640 com fonte padrão de 32 px, equivalente a 200% da fonte padrão de 16 px. [Treino a 320 px, Sistema](partb-05-treino-320-200-sistema.png)
- O exame completo começa em 65 questões, modo exame e 90 minutos. A configuração registrada na captura escolhe 135 minutos e oculta o relógio. [Exame a 390 px, Escuro](partb-06-exame-390-escuro.png) · [Exame a 390 px, Claro](partb-06-exame-390-claro.png)

## Verificação funcional

| Casos do documento 15 | Evidência |
| --- | --- |
| U1–U7 | Bancos e limites reais, seleção manual, desempates, reposição pelas respostas completas mais antigas e exclusão de bancos ocupados. |
| U8–U11, U15–U16 | Classificação por IDs e versão, modo e prazo, notas históricas, cartão por banco e meta semanal por simulados completos distintos. |
| U12–U14, U17 | Última conclusão, incompletas, acerto posterior, versões diferentes, expiração e prioridade das questões mais recentes. |
| B1–B5 | Tab e foco em controles preservados, treino em ambos os modos, subconjunto de 17 questões, escolhas de prazo e visibilidade sem alterar o deadline. |
| B6–B9 | Cartões e Jornada separam treinos de simulados completos. Revisão e configuração distinguem histórico vazio, ocupado, pendente e indisponível. |
| B10–B11 | Chromium e Moto confirmam payload, retomada em dois contextos, revisão confirmada, alteração pendente, correção posterior, isolamento por conta e rotas existentes. |
| B12 | Claro, Escuro e Sistema, teclado, 390 px, 320 px com texto a 200% e axe-core nas superfícies novas. A folha Turma é verificada antes e depois da atualização assíncrona da Jornada. |

Use `npm test` e `npm run test:browser` para os testes. Para reproduzir as capturas do candidato após o build, execute `PRACTICE_EVIDENCE=/tmp/clf-c02-evidencia node --test --test-name-pattern='^B[0-9]' tests/practice-browser.mjs`. A validação usou Chromium e dados sintéticos. A revisão se limita ao histórico disponível e às versões identificáveis no catálogo.
