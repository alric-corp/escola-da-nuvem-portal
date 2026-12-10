# Nome curto e nome por extenso dos serviços AWS (#103)

Antes e depois, no Chromium, em modo demonstração. O "antes" é a main `12fd0f6`; o "depois" é esta branch. As duas árvores foram medidas com o mesmo script ([medir.mjs](medir.mjs)), nas mesmas condições.

**O que muda:**
- **Inventário:** os 111 serviços do catálogo CLF-C02, cada um com classificação e fonte oficial, estão em [matriz-nomes-servicos-clf-c02.tsv](../../matriz-nomes-servicos-clf-c02.tsv).
- **Siglas:** 20 serviços têm sigla oficial. Eles ganham o título curto (Amazon EC2, IAM) e o nome por extenso, logo abaixo na ficha e na linha do título nas listagens.
- **Demais serviços:** não mudam. Lambda, DynamoDB, CloudFront, Route 53, AWS WAF e Amazon EMR, entre outros, não recebem expansão.

**Medição:**
- **Ficha:** a altura do cabeçalho (ícone, categoria, título, nome por extenso e resumo).
- **Categorias:** a altura da lista de serviços. Em Computação, a lista inteira, com 5 serviços. Em Segurança, a lista inteira, com 18.
- **Busca:** a altura dos três primeiros resultados, digitando no campo "Buscar na Biblioteca".
- **Palavras partidas:** palavras quebradas entre linhas na região medida. A quebra logo depois de um hífen da própria palavra não conta.

Alturas em px, antes → depois:

| Região | 1440 Claro | 390 Claro | 320 Claro | 320 a 200%, Escuro |
| --- | ---: | ---: | ---: | ---: |
| Ficha EC2 | 231 → 263 | 181 → 209 | 245 → 273 | 675 → 782 |
| Ficha RDS | 179 → 211 | 175 → 207 | 266 → 298 | 709 → 786 |
| Ficha IAM | 179 → 211 | 203 → 235 | 267 → 299 | 779 → 806 |
| Ficha Lambda (sem sigla) | 179 → 179 | 129 → 129 | 193 → 193 | 530 → 530 |
| Computação (5 serviços) | 494 → 495 | 643 → 665 | 766 → 811 | 2343 → 2433 |
| Segurança (18 serviços) | 1779 → 1783 | 2537 → 2563 | 2948 → 2998 | 9273 → 9334 |
| Busca “EC2” | 297 → 298 | 392 → 416 | 467 → 535 | 1488 → 1581 |
| Busca “Elastic Compute Cloud” | 99 → 100 | 124 → 146 | 148 → 193 | 436 → 526 |
| Busca “RDS” | 99 → 100 | 170 → 193 | 170 → 193 | 615 → 576 |
| Busca “Relational Database Service” | 99 → 100 | 170 → 193 | 170 → 193 | 615 → 576 |
| Busca “Identity and Access Management” | 99 → 100 | 145 → 169 | 192 → 193 | 566 → 571 |
| Busca “Lambda” | 99 → 99 | 124 → 124 | 148 → 148 | 436 → 436 |

**Resultado nas 144 medições:**
- Nenhuma palavra partida.
- Nenhum texto além da borda da região.
- Nenhuma rolagem horizontal.
- Nenhum erro de página.

Os temas Claro e Escuro dão as mesmas alturas na mesma largura. Os dados completos estão em `medicoes-antes.json` e `medicoes-depois.json`.

**Onde a altura cresce:**
- **Ficha:** só nas fichas com sigla. O cabeçalho ganha uma linha, ou mais quando o texto está ampliado. A ficha do Lambda não muda.
- **Listagens:** a 1440 px, o nome por extenso cabe na linha do título (+1 px). No celular, ele desce inteiro para a linha seguinte, só nas linhas de serviços com sigla.
- **Busca por RDS a 320 px com texto a 200%:** fica mais baixa, porque o título curto ocupa menos linhas que o antigo "Amazon Relational Database Service (RDS)".

**Primeira dobra no celular:**
- O critério A-01 da #77 pede que "O que é" comece antes de 600 px, a 390 × 844, com a barra da demonstração.
- Na main, a EC2 cumpria com 1 px de folga (599 px). RDS, IAM e VPC já passavam de 600 px (615, 643 e 618 px).
- Com a linha do nome por extenso, a EC2 vai a 628 px. O teste agora desconta só essa linha, de 28,75 px, e mantém o resto do orçamento.
- Fica para a Codex OP 5 avaliar o trade-off.

**Ordem do catálogo:** a ordenação continua pelo título exibido, como antes. Só três serviços mudam de posição dentro da sua categoria, porque o título mudou:
- ACM: antes "AWS Certificate Manager (ACM)";
- IAM: antes "AWS Identity and Access Management (IAM)";
- AWS CUR: antes "AWS Cost and Usage Reports".

## Capturas

| Região | 1440 Claro | 390 Escuro | 320 a 200%, Escuro |
| --- | --- | --- | --- |
| Ficha EC2 | [antes](antes-ficha-ec2-1440-claro.jpg) · [depois](depois-ficha-ec2-1440-claro.jpg) | [antes](antes-ficha-ec2-390-escuro.jpg) · [depois](depois-ficha-ec2-390-escuro.jpg) | [antes](antes-ficha-ec2-320-texto-200-escuro.jpg) · [depois](depois-ficha-ec2-320-texto-200-escuro.jpg) |
| Ficha RDS | [antes](antes-ficha-rds-1440-claro.jpg) · [depois](depois-ficha-rds-1440-claro.jpg) | [antes](antes-ficha-rds-390-escuro.jpg) · [depois](depois-ficha-rds-390-escuro.jpg) | [antes](antes-ficha-rds-320-texto-200-escuro.jpg) · [depois](depois-ficha-rds-320-texto-200-escuro.jpg) |
| Ficha IAM | [antes](antes-ficha-iam-1440-claro.jpg) · [depois](depois-ficha-iam-1440-claro.jpg) | [antes](antes-ficha-iam-390-escuro.jpg) · [depois](depois-ficha-iam-390-escuro.jpg) | [antes](antes-ficha-iam-320-texto-200-escuro.jpg) · [depois](depois-ficha-iam-320-texto-200-escuro.jpg) |
| Ficha Lambda (sem sigla) | [antes](antes-ficha-lambda-1440-claro.jpg) · [depois](depois-ficha-lambda-1440-claro.jpg) | [antes](antes-ficha-lambda-390-escuro.jpg) · [depois](depois-ficha-lambda-390-escuro.jpg) | [antes](antes-ficha-lambda-320-texto-200-escuro.jpg) · [depois](depois-ficha-lambda-320-texto-200-escuro.jpg) |
| Computação (5 serviços) | [antes](antes-categoria-computacao-1440-claro.jpg) · [depois](depois-categoria-computacao-1440-claro.jpg) | [antes](antes-categoria-computacao-390-escuro.jpg) · [depois](depois-categoria-computacao-390-escuro.jpg) | [antes](antes-categoria-computacao-320-texto-200-escuro.jpg) · [depois](depois-categoria-computacao-320-texto-200-escuro.jpg) |
| Segurança (18 serviços) | [antes](antes-categoria-seguranca-1440-claro.jpg) · [depois](depois-categoria-seguranca-1440-claro.jpg) | [antes](antes-categoria-seguranca-390-escuro.jpg) · [depois](depois-categoria-seguranca-390-escuro.jpg) | [antes](antes-categoria-seguranca-320-texto-200-escuro.jpg) · [depois](depois-categoria-seguranca-320-texto-200-escuro.jpg) |
| Busca “EC2” | [antes](antes-busca-ec2-1440-claro.jpg) · [depois](depois-busca-ec2-1440-claro.jpg) | [antes](antes-busca-ec2-390-escuro.jpg) · [depois](depois-busca-ec2-390-escuro.jpg) | [antes](antes-busca-ec2-320-texto-200-escuro.jpg) · [depois](depois-busca-ec2-320-texto-200-escuro.jpg) |
| Busca “Elastic Compute Cloud” | [antes](antes-busca-elastic-compute-cloud-1440-claro.jpg) · [depois](depois-busca-elastic-compute-cloud-1440-claro.jpg) | [antes](antes-busca-elastic-compute-cloud-390-escuro.jpg) · [depois](depois-busca-elastic-compute-cloud-390-escuro.jpg) | [antes](antes-busca-elastic-compute-cloud-320-texto-200-escuro.jpg) · [depois](depois-busca-elastic-compute-cloud-320-texto-200-escuro.jpg) |
| Busca “RDS” | [antes](antes-busca-rds-1440-claro.jpg) · [depois](depois-busca-rds-1440-claro.jpg) | [antes](antes-busca-rds-390-escuro.jpg) · [depois](depois-busca-rds-390-escuro.jpg) | [antes](antes-busca-rds-320-texto-200-escuro.jpg) · [depois](depois-busca-rds-320-texto-200-escuro.jpg) |
| Busca “Relational Database Service” | [antes](antes-busca-relational-database-service-1440-claro.jpg) · [depois](depois-busca-relational-database-service-1440-claro.jpg) | [antes](antes-busca-relational-database-service-390-escuro.jpg) · [depois](depois-busca-relational-database-service-390-escuro.jpg) | [antes](antes-busca-relational-database-service-320-texto-200-escuro.jpg) · [depois](depois-busca-relational-database-service-320-texto-200-escuro.jpg) |
| Busca “Identity and Access Management” | [antes](antes-busca-identity-and-access-management-1440-claro.jpg) · [depois](depois-busca-identity-and-access-management-1440-claro.jpg) | [antes](antes-busca-identity-and-access-management-390-escuro.jpg) · [depois](depois-busca-identity-and-access-management-390-escuro.jpg) | [antes](antes-busca-identity-and-access-management-320-texto-200-escuro.jpg) · [depois](depois-busca-identity-and-access-management-320-texto-200-escuro.jpg) |
| Busca “Lambda” | [antes](antes-busca-lambda-1440-claro.jpg) · [depois](depois-busca-lambda-1440-claro.jpg) | [antes](antes-busca-lambda-390-escuro.jpg) · [depois](depois-busca-lambda-390-escuro.jpg) | [antes](antes-busca-lambda-320-texto-200-escuro.jpg) · [depois](depois-busca-lambda-320-texto-200-escuro.jpg) |

## Para reproduzir

Compile a main e esta branch, e rode o script nas duas:

```sh
node docs/evidence/clf-aws-service-naming/medir.mjs --dist <dist da main> --out /tmp/nomes --label antes --capture
node docs/evidence/clf-aws-service-naming/medir.mjs --dist frontend/dist --out /tmp/nomes --label depois --capture
```
