# Comparador AWS do CLF-C02

Abra **Biblioteca AWS → Comparador**. A busca aceita nomes, siglas e termos em inglês. O filtro por categoria pode ser combinado com a busca. Em cada grupo, a seleção atualiza a tabela, os casos de uso, os fluxos e os cenários. Grupos com dois participantes têm seleção fixa. Os demais aceitam de duas a quatro opções.

**Compartilhar seleção** gera um link com o grupo e os participantes. O endereço compartilhado leva somente o caminho do portal, a configuração de demonstração quando ativa e os identificadores da comparação. Um grupo desconhecido abre o catálogo. Uma seleção inválida usa a recomendação do grupo. Ao voltar ao catálogo na mesma sessão do portal, a busca e o filtro são preservados.

## Grupos

| Categoria | Comparações |
| --- | --- |
| Computação e contêineres | EC2 × Lambda × Fargate × Elastic Beanstalk<br>ECS × EKS × Fargate × ECR |
| Armazenamento | S3 × EBS × EFS × Instance Store<br>classes do S3<br>AWS Backup × Elastic Disaster Recovery |
| Bancos de dados | RDS × Aurora × DynamoDB<br>RDS Multi-AZ × Read Replicas |
| Redes | Direct Connect × Site-to-Site VPN<br>Security Groups × Network ACLs<br>PrivateLink × Transit Gateway × VPC Peering<br>Route 53 × CloudFront × Global Accelerator<br>NAT Gateway × Internet Gateway<br>Gateway Endpoint × Interface Endpoint |
| Integração | SNS × SQS × EventBridge × Step Functions |
| Segurança e governança | GuardDuty × Inspector × Macie × Security Hub<br>Shield × WAF<br>IAM × Cognito × IAM Identity Center<br>KMS × CloudHSM × Secrets Manager<br>CloudWatch × CloudTrail × Config × X-Ray |
| Custos e modelos de compra | Budgets × Cost Explorer × Pricing Calculator × CUR<br>On-Demand × Reserved Instances × Spot × Savings Plans |
| Inteligência artificial | Polly × Transcribe × Translate |
| Analytics | Athena × Redshift × Glue × EMR |
| Conceitos fundamentais | IaaS × PaaS × SaaS<br>alta disponibilidade × tolerância a falhas × recuperação de desastres<br>escalabilidade × elasticidade × agilidade<br>scale up × scale out<br>rehost × replatform × refactor |

As recomendações do catálogo seguem prioridades de ensino. Aprofundamentos sobre recursos, modalidades e conceitos têm rótulos próprios. Cada grupo inclui fontes oficiais e a data de revisão. O [guia CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html) publica objetivos e listas de serviços e funcionalidades.

## Pratique a escolha

Nos grupos com `practice`, a seção **Pratique a escolha** substitui **Cenários concretos**. Cada situação oferece todos os participantes do grupo como opções, inclusive os que estão fora da seleção da tabela. Cada opção é um `<details>` nativo. A justificativa, a pista decisiva e o vínculo para a próxima situação ficam recolhidos até a escolha e abrem sem depender de script. O retorno diz em texto se a opção atende, também atende ou não atende ao requisito. Não há nota, e nada é gravado nem enviado.

- `practice` lista as situações na ordem de apresentação. O ID de um participante usa o `scenario` dele. Um objeto com `id` e `answer` traz uma situação extra.
- No cenário, `clue` é a pista decisiva e `whyNot[id]` explica por que cada alternativa não atende. `alsoValid[id]` aceita outra resposta e explica por quê.
- `practicePremise`, opcional no grupo, fixa uma premissa que vale para todas as situações e aparece antes delas. Exemplo: o Lambda no modelo padrão.
- `practiceLabel`, opcional no participante, é o nome de apresentação na prática. Ele só acrescenta hífens opcionais (U+00AD) a um nome longo em português, como "Escalabilidade", para caber a 320 px com texto a 200%. Nomes de serviço e de recurso em inglês não são hifenizados.
- `practiceAt`, opcional no grupo, leva a uma prática que já existe na ficha de um fundamento (`decisionScenarios` em `frontend/data/aws-library/visual/decisions.js`), em vez de repetir as situações. A seção **Pratique a escolha** informa quantas situações há e abre a ficha, cujo índice tem a entrada da prática. O grupo mantém os cenários nos dados, mas não os mostra. Exemplos: os 7 Rs e as classes do S3.
- A situação não cita o nome de nenhum participante nem o jargão curado da resposta. A ordem das situações não repete a das opções. Grupos com dois participantes têm uma terceira situação, para a segunda resposta não sair por eliminação.
- `node --test tests/aws-comparisons-practice.mjs` verifica:
  - o contrato e o vazamento por nome ou por jargão curado;
  - a ordem das situações e o HTML recolhido;
  - a lista dos grupos que ainda mostram **Cenários concretos**, que só pode diminuir.
- `tests/aws-comparisons-practice-browser.mjs` cobre teclado, toque, 320 px com texto a 200%, os dois temas, movimento reduzido e a leitura sem o script da página.

## Manutenção

- Os três módulos editoriais em `frontend/aws-comparisons/` registram grupos, opções, dimensões, cenários, analogias e fontes. Preserve os IDs do grupo e dos participantes ao revisar textos.
- Cada opção tem uma referência `[tipo, identificador]` para uma ficha canônica de serviço ou fundamento. Use `relatedRefs` para fichas que contextualizam todo o grupo. O índice gera os links nas fichas a partir das mesmas referências.
- `frontend/pages/aws-comparisons.js` reaproveita a tabela acessível e os fluxos da Biblioteca. Em telas estreitas, a tabela agrupa as respostas por dimensão. Ela também empilha quando o espaço da página deixaria as colunas estreitas demais, como num tablet com o menu aberto ou com o texto a 200%: o limite é de 44em do contêiner, ou 52em com 4 participantes, e acompanha o tamanho do texto. `tests/aws-comparisons-table-browser.mjs` mede as palavras partidas em todas as tabelas. `frontend/aws-library-navigation.js` preserva as rotas existentes e resolve `?biblioteca=clf-c02/comparador/<grupo>/<opção>,<opção>`.
- `node --test tests/aws-comparisons.mjs` verifica seleção, integridade de dados, busca, rotas e referências. Os testes de navegador usam a release local com dados fictícios.
- A base desta entrega ainda não inclui as referências das questões à Biblioteca. Os IDs do Comparador e os vínculos canônicos permitem relacionar as duas áreas assim que esses dados estiverem disponíveis.

As [capturas da versão de demonstração](images/biblioteca-aws-comparador/) usam somente dados sintéticos.

Com o Chromium do Playwright instalado, estes comandos atualizam as capturas.

```sh
npm run build
AWS_COMPARISON_SCREENSHOTS=docs/images/biblioteca-aws-comparador node --test --test-name-pattern='Capturas sintéticas' tests/aws-comparisons-browser.mjs
```
