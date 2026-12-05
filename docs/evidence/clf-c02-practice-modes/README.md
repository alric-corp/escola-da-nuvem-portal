# Evidências · Modalidades de treino CLF-C02

As capturas usam o build estático em Chromium com aluno e turma fictícios. Os pares de comparação abrem a mesma rota de entrada pelo menu **Simulados AWS**, com a mesma conta, viewport, tema e sem tentativas anteriores. A base é a `main` em `f3d704f03de91c296214e2fc761e193f83cb866a`, que já inclui o corretivo da agenda de Flashcards.

| Cenário | Base | Candidato |
| --- | --- | --- |
| Entrada, 1440 × 900, claro | [Catálogo](base-entradas-desktop-claro.png) | [Três modalidades e catálogo](partb-01-entradas-desktop-claro.png) |
| Entrada, 390 × 844, escuro | [Catálogo](base-entradas-390-escuro.png) | [Três modalidades](partb-04-entradas-390-escuro.png) |

- As três entradas precedem a seleção de certificação e os quatro níveis permanecem acessíveis. [Desktop escuro](partb-01-entradas-desktop-escuro.png)
- Cobrança, nível Difícil, com limite de 20. A prévia mostra 17 questões do Simulado 4, prática e prazo ausente. Integração, nível Fácil, produz duas questões do Simulado 1 pela ordem estável do catálogo. [Treino rápido](partb-02-treino-17-desktop-claro.png)
- A revisão apresenta separadamente erros completos e questões incompletas. O botão do grupo abre apenas as questões daquele banco. [Revisão com histórico local](partb-03-revisao-desktop-claro.png)
- A tela de treino se ajustou a 320 × 640 com fonte padrão de 32 px, equivalente a 200% da fonte padrão de 16 px. Os controles e a ação principal ficaram acessíveis por teclado. [Treino a 320 px, Sistema](partb-05-treino-320-200-sistema.png)
- O exame apresenta banco, 65 questões, tempo padrão de 90 minutos e correção ao final. O teste alterna 135 minutos, 180 minutos e sem prazo e verifica o aviso de condições adaptadas. [Exame a 390 px, Escuro](partb-06-exame-390-escuro.png)

## Verificação funcional

| Cenário | Evidência automatizada |
| --- | --- |
| Seleção de banco | Limites de 10 e 20, conjunto menor, vazio, desempate por total e ordem estável, domínio, categoria, repetição explícita após esgotar todos os bancos elegíveis. |
| Revisão | Última conclusão por identidade, acerto posterior, seleção incompleta, IDs coincidentes em bancos diferentes, versões históricas, tentativas em andamento ou descartadas e expiração definitiva. |
| Estado remoto | Chromium e Moto seguram a leitura inicial do histórico, retomam a mesma tentativa sem prazo em contextos distintos e verificam conclusão offline, reconexão, acerto posterior e troca de conta. |
| Histórico e Jornada | Rótulo derivado, distinção entre prática parcial e exame completo, denominadores originais e contagem semanal por bancos distintos. |
| Biblioteca | SQS mantém os bancos relacionados e indica alternativas, pois cada banco oferece no máximo uma questão. S3 abre o treino contextual com o assunto preenchido. |
| Interface | Claro, Escuro e Sistema, teclado, desktop, 390 px e 320 px com fonte a 200%. O teste segura a carga do índice de categorias e verifica a ordem de Tab e o contorno do controle ativo antes e depois da atualização. O axe-core executou os recortes das novas entradas e das três páginas em Claro e Escuro sem violações. |

Use `npm test` para as regras de seleção, revisão e métricas e `npm run test:browser` para os fluxos com navegador. Para reproduzir as capturas do candidato após o build, use `PRACTICE_EVIDENCE=/tmp/clf-c02-evidencia node --test --test-name-pattern='^modalidades' tests/practice-browser.mjs`. A validação usou Chromium e dados sintéticos. A evidência não inclui leitura de tela manual nem contas ou serviços de produção.
