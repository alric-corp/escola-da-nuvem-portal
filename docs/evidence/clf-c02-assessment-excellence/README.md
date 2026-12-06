# Assessment Excellence V1 · CLF-C02

Base `a9fe6d6faca6cda23a0f56fa138e60e96ac4c0a4`. As capturas e os testes de navegador usam dados sintéticos.

## Evidências por achado

| Achado | Evidência |
| --- | --- |
| SIM-01 | O catálogo, a lista por dificuldade, a configuração do simulado completo e a prévia do Treino rápido explicam o objetivo do nível. O Muito difícil explicita o aprofundamento, inclusive além do escopo principal. [Nível Muito difícil](sim-muito-dificil-antes-da-tentativa.png) |
| SIM-02 | A página da certificação distingue as 50 questões pontuadas e as 15 não pontuadas na prova da AWS do percentual sobre todas as questões da tentativa do portal. A AWS avalia as 15 para possível uso futuro e mantém sua identidade reservada durante a prova. O guia de eliminação fica disponível após carregar o histórico, quando a conta está sem exame em andamento. [Captura](sim-guia-oficial-e-eliminacao-mobile.png) · [Guia CLF-C02](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html) · [Revisões do guia](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-revisions.html) |
| SIM-03 | O catálogo conta o par banco e ID da questão. Os objetos dos 20 bancos, com 65 itens cada, são iguais aos da base. A questão 59 do Simulado Intermediário 1 e a 37 do Intermediário 2 mostram por que o total se refere ao cadastro, pois têm o mesmo enunciado com alternativas próprias. [Intermediário 1, q59](../../../frontend/practice-exams/clf-c02-01.js#L610) · [Intermediário 2, q37](../../../frontend/practice-exams/clf-c02-02.js#L374) |
| UX-07 | Na base, a 320 px com texto a 200%, “Todos os domínios” exigia 253,7 px para uma caixa útil de 226 px. A largura do documento era 320 px. O candidato mantém o `select` nativo e permite que o valor apresentado quebre linha. O teste confere foco, seleção por teclado, valor atual, prévia de 17 questões e ausência de rolagem horizontal nos temas claro e escuro. [Base](ux07-base-320-200.png) · [Seleção padrão](ux07-dominio-320-200-light.png) · [Domínio selecionado](ux07-dominio-filtrado-320-200-dark.png) |

## Rubrica editorial

Use `banco/ID`, versão do banco, idioma, seção do guia e referência técnica datada para registrar cada observação. Aplique os critérios a seguir antes de propor uma alteração.

| Critério | Evidência de um bom item | Quando encaminhar revisão |
| --- | --- | --- |
| Objetivo e requisitos | O enunciado contém o suficiente para identificar o objetivo e distinguir requisitos de preferências. | A resposta depende de uma condição que só aparece na explicação. |
| Eliminação e distratores | Alternativas plausíveis satisfazem alguma parte do cenário. Cada alternativa incorreta pode ser eliminada por um requisito ou fato verificável. | Duas opções atendem às mesmas condições ou a maioria pode ser descartada só pela categoria do serviço. |
| Precisão técnica e idiomas | O conjunto do gabarito atende aos requisitos nos dois idiomas. Explicações citam a capacidade, a condição e a fonte que sustentam a distinção. | Documentação vigente contradiz o enunciado, uma alternativa ou a explicação. Tradução, nomenclatura ou mudança de serviço altera o sentido. |
| Raciocínio e abrangência | Identifique a ação exigida, como reconhecimento, aplicação ou comparação de vários requisitos. Registre separadamente se um serviço listado fora do escopo é necessário para resolver, aparece só como contexto ou é distrator. | Um item de reconhecimento em nível avançado depende só de uma sigla pouco conhecida. Examine se os requisitos podem exigir um passo de raciocínio adicional na próxima revisão. |

O nível descreve a finalidade pedagógica. Uma medida empírica de dificuldade exigiria dados de aplicação. Quando uma correção alterar o sentido de uma alternativa ou o gabarito, proponha uma revisão específica, com a evidência e o efeito sobre a versão e sobre tentativas já concluídas.

## Aplicação dirigida ao catálogo

Os exemplos abaixo foram conferidos diretamente no catálogo da base. A comparação com `amostra-80-questoes.csv`, `scope-candidates-24.csv` e os demais documentos da auditoria depende do acesso ao pacote `escola-da-nuvem-learning-excellence-audit.zip`.

| Item | Observação editorial | Evidência |
| --- | --- | --- |
| `clf-c02-very-hard-05-v1/6` | Boa eliminação. O CloudFront pode fornecer IPs estáticos anycast, mas o protocolo UDP próprio é o requisito decisivo. O Route 53 atende à parte de DNS e o Global Accelerator tem listeners UDP. O Global Accelerator consta na lista do CLF-C02 e o item ainda exige combinar vários requisitos. | [Questão](../../../frontend/practice-exams/clf-c02-very-hard-05.js#L287) · [Serviços no escopo](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html) · [CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/request-static-ips.html) · [Listeners](https://docs.aws.amazon.com/global-accelerator/latest/dg/about-listeners.html) |
| `clf-c02-very-hard-05-v1/5` | O Device Farm amplia o repertório e está na lista de serviços fora do escopo. O item cobra principalmente reconhecer o serviço pelos aparelhos físicos. Boletins de segurança, comunicação com satélites e painéis de BI são distratores distantes do objetivo. Uma revisão futura pode avaliar opções de teste e entrega de aplicações mais plausíveis. | [Questão](../../../frontend/practice-exams/clf-c02-very-hard-05.js#L276) · [Fora do escopo](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) · [Device Farm](https://docs.aws.amazon.com/devicefarm/latest/developerguide/welcome.html) |
| `clf-c02-hard-01-v1/1` | Candidato a revisão técnica de precisão. O Instance Store atende ao cenário quando os discos são locais e os dados de trabalho podem ser reconstruídos após a perda da instância. A solução já menciona essa condição. Proposta para futura edição em português e inglês: explicitar que os arquivos de trabalho são temporários e recuperáveis. | [Questão](../../../frontend/practice-exams/clf-c02-hard-01.js#L190) · [Instance Store](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html) |

## Reprodução

```sh
npm ci
npm run build
npm test
node --test --test-concurrency=2 tests/practice-browser.mjs tests/learning-practice-browser.mjs tests/study-journey-browser.mjs
```

Use Chromium do Playwright e um Python com boto3 e Moto para os testes de sincronização. O arquivo de teste aceita `LEARNING_TEST_PYTHON` para selecionar o ambiente. Os testes cobrem os 20 bancos, os quatro níveis, treino, revisão de erros, prática, exame, classificação, meta semanal, histórico, retomada e português/inglês. O novo cenário em dois contextos segura a primeira resposta remota de tentativas, confirma o exame em andamento e verifica que a orientação volta depois da conclusão. [Navegador](../../../tests/practice-browser.mjs) · [Dois contextos](../../../tests/learning-practice-browser.mjs) · [Meta semanal](../../../tests/study-journey-browser.mjs)
