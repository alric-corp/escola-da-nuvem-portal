# Experiência minimalista CLF-C02

As medições comparam a `main` em `b16e8ab07b1c9d4e8e20f57987af26e4d5e0b5e0` (release #59) com a entrega da Jornada, da navegação e do catálogo. O roteiro usa Chromium e Moto com contas sintéticas. Viewport, tema do sistema, tamanho do texto, rotas e estados são iguais em cada par. As posições são medidas em pixels CSS a partir do topo, com a página sem rolagem.

| Estado | Jornada — ação principal | Catálogo — busca | Ficha EC2 — título |
| --- | ---: | ---: | ---: |
| Desktop 1440 × 900, claro | 295 → 266 | 476 → 315 | 297 → 297 |
| Celular 390 × 844, claro | 443 → 331 | 663 → 388 | 441 → 384 |
| Celular 320 × 640, escuro, texto a 200% | 1.615 → 1.310 | 2.129 → 1.225 | 1.548 → 1.265 |

## Jornada

- **A-12.** A primeira leitura aparecia em “O que estudar hoje” e “Próximo conteúdo”. Agora aparece uma vez. “Em seguida” reúne as demais recomendações e mostra a próxima etapa do percurso quando ela ainda não aparece no plano. A ação “Retomar leitura” permanece no progresso da Biblioteca e abre a rota canônica.
- **A-13.** A Jornada sem histórico exibia seis cartões numéricos antes da análise, todos com zero no numerador. Os mesmos contadores agora aparecem em sequência nas seções Revisões de Flashcards e Biblioteca. A agenda continua distinguindo confirmações, avaliações pendentes e conflitos.
- **A-14.** “Resultados por domínio” apresenta acertos e denominadores em prática e exame, além de leituras explicitamente concluídas. “Histórico e análise por domínio” dá acesso a filtros, períodos, aproveitamento entre respostas completas e autoavaliação de Flashcards. A conta sintética com atividade exibiu as mesmas duas tentativas da base. O resultado apresenta desempenho observado. A data pretendida da certificação continua sendo uma referência pessoal.

## Navegação e Biblioteca

- **A-01.** A altura do status sincronizado caiu de 71 para 44 px em 390 × 844. Em 320 × 640 a 200%, caiu de 334 para 86 px. Identidade e estado da sincronização continuam acessíveis. Avisos de falha e conflitos permanecem visíveis durante o exame em modo foco. Na ficha EC2, “O que é” passou de y=988 para y=931 em 390 px. A meta da pesquisa de levar essa seção a y<600 depende da composição interna da ficha, avaliada em separado neste recorte.
- **A-28.** O seletor de turma do aluno usa a mesma família tipográfica da navegação. O corte histórico do valor não apareceu nos casos sintéticos “Sem turma” e “BRSA0267”. O teste com turma em 320 px a 200% verificou os cinco rótulos do menu inteiros, abertura da folha pelo teclado, retorno do foco e ausência de rolagem horizontal. A regra adaptativa continua usando a proporção da altura disponível, com a faixa de 20–22%.
- **A-15.** Cada domínio informa quantos conteúdos distintos estão disponíveis. A rota EFS por tarefa continua exigindo a abertura do domínio e da tarefa 3.6. A busca por EFS encontra a ficha diretamente. Os grupos continuam fechados na primeira visita. A escolha de uma abertura padrão depende de teste com alunos.
- **A-16.** Os controles anteriores à busca passaram de sete para um, o link de navegação do breadcrumb. A busca é o primeiro controle depois do título. Os filtros opcionais têm um único controle de abertura que indica a quantidade ativa. Fundamentos, Comparador, Flashcards, Desafios e o guia oficial continuam no catálogo, inclusive quando o carregamento do catálogo falha. Durante o carregamento do histórico e durante exames, a guarda existente mantém as sugestões de desafio ocultas.
- **A-17.** Alunos continuam entrando pelo guia, com opções de categoria e A–Z. Instrutores continuam encontrando o catálogo por categorias. Foram mantidos o percurso de oito leituras, as sete transições e as rotas diretas. O ensaio demonstra a descoberta de EFS por busca e por tarefa. Ainda falta observar qual caminho um aluno iniciante escolhe.

## Capturas pareadas

| Cenário | Antes | Depois |
| --- | --- | --- |
| Jornada sem atividade, celular | [390 px](antes/jornada-vazia-celular.jpg) | [390 px](depois/jornada-vazia-celular.jpg) |
| Jornada com atividade, desktop | [1440 px](antes/jornada-historico-desktop.jpg) | [1440 px](depois/jornada-historico-desktop.jpg) |
| Jornada com fonte ampliada | [320 px e 200%](antes/jornada-vazia-320-200.jpg) | [320 px e 200%](depois/jornada-vazia-320-200.jpg) |
| Catálogo, celular | [390 px](antes/catalogo-celular.jpg) | [390 px](depois/catalogo-celular.jpg) |
| Ficha EC2, celular | [390 px](antes/ec2-celular.jpg) | [390 px](depois/ec2-celular.jpg) |

## Reproduzir

O [roteiro de medição](medir.mjs) produz as capturas e os dados brutos [antes](antes/medicoes.json) e [depois](depois/medicoes.json). Use `npm ci` e `npm run build` em cada checkout. Selecione um Python com as dependências de `requirements-dev.txt` pelo mesmo `LEARNING_TEST_PYTHON` utilizado nas suítes de navegador. Rode o roteiro a partir do checkout da entrega. Passe `EDN_V4_SOURCE` com o diretório do checkout de referência ao medir a base.

```sh
EDN_V4_SOURCE=/caminho/da/base EDN_V4_EVIDENCE=/tmp/clf-v4-antes \
  node --test docs/evidence/clf-minimalist-student-experience/medir.mjs
EDN_V4_EVIDENCE=/tmp/clf-v4-depois \
  node --test docs/evidence/clf-minimalist-student-experience/medir.mjs
```

A regressão do botão nativo “Fechar” usa a mesma ficha e cobre toque, clique e Enter, incluindo a devolução do foco. O teste falha na base porque o evento `submit` é cancelado e o diálogo continua aberto. Rode o recorte com `node --test --test-name-pattern='a caixa de ampliar' tests/study-journey-browser.mjs` após compilar.
