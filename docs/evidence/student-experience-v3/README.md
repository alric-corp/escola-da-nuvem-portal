# Student Experience V3 · Onboarding, Jornada e Biblioteca

As capturas usam a mesma conta sintética sem turma, o mesmo Chromium e as mesmas dimensões na base `a9fe6d6faca6cda23a0f56fa138e60e96ac4c0a4` e no candidato. A comparação usa desktop claro de 1440 × 900 e mobile escuro de 320 × 640 com fonte base de 32 px. A fonte original de 16 px corresponde a 100%.

| Cenário | Base | Após a alteração | Resultado observado |
| --- | --- | --- | --- |
| Primeiro acesso em desktop | [Antes](antes-onboarding-desktop.jpg) | [Depois](depois-onboarding-desktop.jpg) | A Jornada ganha a ação principal do conteúdo. A Biblioteca e a verificação do vínculo ficam disponíveis. |
| Primeiro acesso em 320 px a 200% | [Antes](antes-onboarding-mobile.jpg) | [Depois](depois-onboarding-mobile.jpg) | A largura do documento passou de 413 px para 320 px. O e-mail quebra dentro do cartão. |
| Primeira leitura em 320 px a 200% | [Antes](antes-etapa-1-mobile.jpg) | [Depois](depois-etapa-1-mobile.jpg) | O título usa a escala compacta do Hybrid. A palavra “computação” passou de duas linhas para uma. O cabeçalho identifica a etapa. |
| Continuar a partir de EC2 em 320 px a 200% | [Antes](antes-etapa-6-continuar-mobile.jpg) | [Depois](depois-etapa-6-continuar-mobile.jpg) | A sequência editorial segue de EC2 para S3. A ficha aberta pelo catálogo mantém seus vizinhos. |

A medição encontrou seis destinos diferentes da ordem editorial nas sete transições da base e zero no candidato. O final do percurso oferece o retorno ao conjunto de etapas. [Medição da base](antes-medicoes.json) · [Medição do candidato](depois-medicoes.json)

## Comportamento validado

- A conta sem turma abre a Jornada ou a Biblioteca. A conta vinculada continua abrindo a experiência acadêmica.
- A Biblioteca e a Jornada oferecem links do percurso com a etapa no endereço. Recarga, voltar e avançar mantêm o contexto. A lista completa permite abrir qualquer etapa. Abrir pelo catálogo mantém a navegação por fundamentos ou serviços.
- Consultar uma ficha registra a visita. A conclusão exige a ação explícita. A troca de conta preserva a etapa do endereço e aplica as conclusões da conta atual.
- A Biblioteca aguarda o progresso remoto para sugerir a próxima leitura. Se a consulta falhar, a Jornada e a Biblioteca deixam o percurso acessível e apresentam a indisponibilidade. A atualização recupera a sugestão. Uma atualização em outra aba mantém o foco na entrada da lista acessada por teclado.
- A recomendação por tema considera os erros recentes das tentativas. Um acerto posterior pode atualizar “Revisar meus erros” e o resultado anterior permanece no histórico. Uma atualização em outra aba mantém abertas as tentativas do recorte.
- A agenda usa o fuso local do dispositivo e a marcação confirmada da conta quando a sincronização está ativa. Os horários do histórico de simulados continuam em Brasília.
- A ponte da Biblioteca aponta para o simulado que contém questões ligadas à leitura. Os atalhos contextuais de Flashcards e desafios continuam disponíveis nos contextos previstos.

## Reprodução local

```sh
npm run build
node --test tests/study-journey-browser.mjs tests/aws-learning-browser.mjs
node --test tests/learning-journey-browser.mjs tests/learning-practice-browser.mjs tests/learning-sync-flashcards-browser.mjs
```

Os três últimos arquivos usam Chromium e Moto com dados sintéticos. As capturas e medições documentam a interface. Os testes verificam as transições, a persistência explícita e o isolamento por conta.
