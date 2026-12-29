# Minha Jornada de Estudos · Guided Learning Experience V1

[Issue #356](https://github.com/alric-corp/escola-da-nuvem-portal/issues/356) · CLF-C02 · Base [2c4e1b6](https://github.com/alric-corp/escola-da-nuvem-portal/commit/2c4e1b61fcf7a30f45a29d4477ac6dedddeda870)

Em 64 combinações, a ação principal ficou mais perto do topo da página. As combinações que exigem rolagem para mostrar o botão inteiro passaram de 22 para 16. As 16 restantes são de celulares com texto a 200%. A comparação usa Chromium com perfis sintéticos e mede a posição na tela. Não houve pesquisa de compreensão com estudantes.

## Quatro pontos de partida

| Perfil a 390 px | Antes | Agora | O que acontece em seguida |
| --- | --- | --- | --- |
| Iniciante | [Leitura sugerida](antes-iniciante-390-100-claro.png) | [Comece por aqui](depois-iniciante-390-100-claro.png) | A primeira leitura explica a base do percurso. Tab e Enter abrem o conteúdo. Após marcar a leitura por toque e voltar, a Jornada mostra uma leitura concluída e sugere a segunda. |
| Com dificuldade | [Tema e desafio](antes-dificuldade-390-100-escuro.png) | [Tema, motivo e como continuar](depois-dificuldade-390-100-escuro.png) | Um erro recente leva à leitura sobre responsabilidade compartilhada. O desafio é opcional. Se a leitura já estava marcada antes do erro, a orientação é reler e praticar. |
| Retomando estudos | [Em andamento](antes-retomada-390-100-claro.png) | [Continue de onde parou](depois-retomada-390-100-claro.png) | A prática continua na questão 7 de 65. Ao concluir, o estudante pode consultar as explicações. A retomada mantém a precedência sobre outras sugestões. |
| Com exame ativo | [Exame](antes-exame-390-100-escuro.png) | [Somente retomada](depois-exame-390-100-escuro.png) | O exame prevalece mesmo com erro anterior. O único link de atividade na Jornada reabre a tentativa. As demais atividades voltam depois do exame. |

Outras comparações visuais incluem o primeiro acesso em 320 px com texto a 200% ([antes](antes-iniciante-320-200-escuro.png) e [depois](depois-iniciante-320-200-escuro.png)) e a dificuldade em 1440 px ([antes](antes-dificuldade-1440-100-claro.png) e [depois](depois-dificuldade-1440-100-claro.png)).

## Do erro à confirmação

1. [Após ler e voltar](ciclo-intervalo.png), aparecem as datas do erro e da leitura. Uma prática posterior ao erro também pode iniciar o intervalo. Sem informação sobre a origem, a Jornada identifica apenas um estudo registrado.
2. [Com confirmação disponível](ciclo-disponivel.png), o resumo indica a atividade entre as alternativas. A ordem vem do plano existente. A disponibilidade depende do intervalo de pelo menos 24 horas e de questões que não aparecem no histórico disponível.
3. [Ao concluir o treino e voltar](ciclo-resultado.png), a confirmação se refere às respostas posteriores avaliadas. A tela informa a amostra e o resultado observado. Um resultado insuficiente orienta o reestudo. Se faltarem questões, o treino comum pode ser oferecido para praticar, sem valer como confirmação.

O teste usa cenários sintéticos independentes para o retorno da leitura e o início do treino já elegível. Neste último, o navegador abre as questões selecionadas, responde, conclui a tentativa e volta à Jornada. As datas dessas três imagens variam a cada execução. Nenhuma delas contém identificação de conta, enunciado, gabarito ou trilha privada.

## Distância e rolagem

Valores em pixels CSS, antes → depois. A distância vai do topo do documento até o início do botão principal. Os resultados coincidiram nos temas claro e escuro.

| Largura × altura | Texto | Iniciante | Dificuldade | Retomada | Exame |
| --- | --- | --- | --- | --- | --- |
| 320 × 640 | 100% | 474 → 334 | 499 → 334 | 450 → 310 | 400 → 310 |
| 320 × 640 | 200% | 1510 → 1109 | 1659 → 1109 | 1413 → 1012 | 1218 → 1012 |
| 390 × 844 | 100% | 342 → 314 | 379 → 362 | 421 → 314 | 371 → 314 |
| 390 × 844 | 200% | 1091 → 780 | 1239 → 780 | 1042 → 731 | 894 → 731 |
| 768 × 1024 | 100% | 308 → 246 | 308 → 270 | 308 → 246 | 260 → 246 |
| 768 × 1024 | 200% | 1103 → 823 | 1202 → 823 | 1054 → 775 | 906 → 775 |
| 1440 × 900 | 100% | 272 → 221 | 272 → 221 | 272 → 221 | 224 → 221 |
| 1440 × 900 | 200% | 605 → 536 | 632 → 557 | 581 → 508 | 520 → 508 |

A rolagem mínima considera a borda inferior do botão e desconta a barra fixa de navegação quando presente. A 100% e em 1440 px a 200%, o botão já cabia nas duas versões.

| Largura a 200% | Iniciante | Dificuldade | Retomada | Exame |
| --- | --- | --- | --- | --- |
| 320 | 947 → 546 | 1095 → 546 | 891 → 491 | 697 → 491 |
| 390 | 488 → 177 | 637 → 177 | 440 → 129 | 291 → 129 |
| 768 | 149 → 0 | 248 → 0 | 101 → 0 | 0 → 0 |

- A Jornada tinha um link para o guia antes da ação principal em 48 combinações. Agora a primeira ação vem antes do guia em todas elas. No exame, esse atalho já ficava oculto.
- Com as alternativas recolhidas, o bloco manteve uma ação primária nas 64 combinações de cada versão. Só o perfil com dificuldade tem um segundo link visível no bloco, o desafio opcional. A contagem exclui a navegação geral do portal e os controles de expansão.
- Nenhum cenário apresentou excesso de largura. Em telas estreitas, o botão precede visualmente o texto de apoio. O texto ampliado foi mantido.

## Foco depois da conclusão

Quatro regressões em `tests/journey-next-action-browser.mjs` cobrem o primeiro acesso e a dificuldade recente em 320 e 390 px com texto a 200%. Ao concluir a leitura e acionar “Voltar à Jornada”, a recomendação passa a ter outra rota. Os quatro casos reproduziram o foco no título fora da janela antes do ajuste e passaram a encontrar a nova ação em foco visível pelo teclado.

Na conferência por toque em tema claro, a borda superior do elemento focado ficou em −333 px antes e 282 px depois em 320 × 640. Em 390 × 844, passou de −210 px para 302 px. Essas posições são relativas à janela já rolada. O ajuste só vale para a ação principal da fila pronta, na mesma conta, com os mesmos filtros e sem exame ativo. Os demais destinos mantêm a validação da origem.

## Volta do Guia pelo navegador

Com o atalho do Guia abaixo da recomendação, a volta pelo histórico podia deixar o foco no título fora da tela. Em 320 × 640 com texto a 200%, os testes de primeiro acesso e de dificuldade reproduziram o problema em `88bbb352`. Agora o próprio atalho recebe o foco, mantendo abertas as alternativas que o estudante consultava.

O retorno contextual depende da identificação da entrada pelo navegador (Navigation API), da mesma conta, dos mesmos filtros e da rota do atalho. Com um exame iniciado em outra aba, o atalho sai da Jornada. As três regressões em `tests/journey-next-action-browser.mjs` cobrem tanto o início do exame depois de voltar quanto o início com o Guia ainda aberto.

## Como reproduzir

Use os builds locais da base e do candidato, com as dependências de teste do repositório, Chromium do Playwright e o ambiente Python dos testes de sincronização. Gere cada build com `npm run build` na respectiva árvore antes das verificações. Execute os comandos a seguir na raiz do candidato com `BASE_DIST` apontando para o diretório de saída da base.

```sh
npm run build
npm run test:browser:check
npm test
node docs/evidence/guided-learning-v1/medir.mjs "$BASE_DIST" antes
node docs/evidence/guided-learning-v1/medir.mjs frontend/dist depois
JOURNEY_GUIDED_EVIDENCE=docs/evidence/guided-learning-v1 node --test --test-concurrency=2 \
  tests/study-journey.mjs tests/study-confirmation-journey.mjs \
  tests/journey-next-action-browser.mjs tests/study-confirmation-journey-browser.mjs \
  tests/study-journey-browser.mjs
```

[Script](medir.mjs) · [64 registros da base](antes.json) · [64 registros do candidato](depois.json)

O script fixa o relógio e o fuso, intercepta as requisições e abre um contexto limpo por cenário. Usa fonte padrão de 16 ou 32 px e emulação de toque até 768 px. As medidas são feitas antes de aumentar a altura da janela para capturar somente a região “O que estudar hoje”, sem sobreposição da barra inferior. O script restaura a altura e, nas 64 combinações do candidato, verifica o foco visível ao usar Tab e aciona o botão por toque até 768 px ou por Enter em 1440 px. Confere a abertura e a volta da leitura ou a retomada da questão 7. Filtros, histórico indisponível e confirmação têm testes funcionais separados. A matriz cobre emulação em Chromium. Dispositivos físicos e outros navegadores ficaram fora desta verificação.
