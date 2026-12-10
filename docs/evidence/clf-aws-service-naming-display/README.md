# Título composto dos serviços AWS (#103, refinamento)

Este é o antes e depois da [decisão do Owner de 10/12/2026](https://github.com/alric-corp/escola-da-nuvem-portal/issues/103#issuecomment-7599786668).
- **Padrão:** **Marca + sigla (expansão sem a marca)**, com o mesmo destaque em todo o título.
- **Antes:** a main `d657132`. Mostra o nome curto e o nome por extenso em linha separada, como no #104.
- **Depois:** esta branch.

As duas árvores foram medidas com o mesmo script ([medir.mjs](medir.mjs)), derivado do script do #104. O ambiente foi o mesmo: Chromium em modo demonstração, com dados fictícios.

## O que muda

- **Os 20 serviços com sigla** mostram o título composto nos seguintes lugares:
  - listagens por categoria, A–Z e busca, com o título inteiro dentro do link;
  - H1 da ficha, sem a linha separada do nome por extenso;
  - cartão do participante no comparador, quando o rótulo é o próprio nome curto.
- **Prefixo de marca:** vem do `fullName` do inventário.
  - IAM e ACM, sem prefixo no nome curto, ficam AWS IAM (Identity and Access Management) e AWS ACM (Certificate Manager).
  - AWS CUR fica AWS CUR (Cost and Usage Reports).
- **A expansão** tem `lang="en"`, com cor, peso, tamanho e estilo iguais aos do título.
- **Sem mudança:**
  - os demais 91 serviços;
  - breadcrumbs e controles do comparador;
  - diagramas, navegação entre fichas e vínculos compactos;
  - busca, aliases, ordenação A–Z (pelo nome curto: ACM continua primeiro), IDs, rotas, ícones e progresso.
- **Comparador em 320 px com texto a 200%:** as grades de participantes e cenários herdavam o recuo de lista de 1,25em. Agora não herdam, e em telas estreitas os cartões ficam sem moldura lateral.

## Medição

Alturas em px, antes → depois. A ficha é o cabeçalho (ícone, categoria, título e resumo). As listagens contam as linhas indicadas, e o comparador conta os três cartões de participantes.

| Região | 1440 Claro | 390 Escuro | 320 a 200%, Escuro |
| --- | ---: | ---: | ---: |
| Ficha EC2 | 263 → 231 | 209 → 202 | 782 → 804 |
| Ficha S3 | 263 → 231 | 209 → 202 | 782 → 804 |
| Ficha RDS | 211 → 179 | 207 → 175 | 786 → 709 |
| Ficha VPC | 211 → 179 | 185 → 178 | 722 → 744 |
| Ficha IAM | 211 → 179 | 235 → 203 | 806 → 779 |
| Ficha KMS | 211 → 179 | 235 → 228 | 806 → 779 |
| Ficha ACM | 211 → 179 | 210 → 203 | 757 → 736 |
| Ficha Lambda (sem sigla) | 179 → 179 | 129 → 129 | 530 → 530 |
| Computação (5 serviços) | 495 → 494 | 665 → 664 | 2433 → 2430 |
| Segurança (18 serviços) | 1783 → 1779 | 2563 → 2537 | 9334 → 9316 |
| A–Z (24 primeiros) | 2379 → 2372 | 3396 → 3390 | 12463 → 12523 |
| Busca “EC2” | 298 → 297 | 416 → 414 | 1581 → 1574 |
| Busca “RDS” | 100 → 99 | 193 → 170 | 576 → 615 |
| Busca “Identity and Access Management” | 100 → 99 | 169 → 145 | 571 → 566 |
| Busca “Lambda” | 99 → 99 | 124 → 124 | 436 → 436 |
| Comparador Computação | 872 → 880 | 1369 → 1295 | 8016 → 5253 |

**Resultado nas 108 medições do depois** (18 cenários × 6 combinações de largura, tema e texto):
- **Rolagem e borda:** nenhuma rolagem horizontal e nenhum texto além da borda.
- **Erros:** nenhum erro de página.
- **Palavras partidas:** zero, exceto uma no comparador a 320 px com 200%. Na main eram 30 nesse cenário.
  - A palavra restante é "desnecessário.", no texto de um cartão, e não no título.
  - Ela fica limitada pelo recuo geral das seções da ficha, que não mudou neste PR, e está registrada para avaliação.
- **Dados completos:** `medicoes-antes.json` e `medicoes-depois.json`.

## Primeira dobra no celular (A-01 da #77)

"O que é" deve começar antes de 600 px em 390 × 844, com a barra da demonstração. O título composto substitui a linha separada do nome por extenso, por isso o início de "O que é" sobe em todas as fichas com sigla:

| Ficha | Antes (#104) | Depois |
| --- | ---: | ---: |
| EC2 | 628 | 621 |
| S3 | 628 | 621 |
| RDS | 626 | 594 |
| VPC | 604 | 597 |
| IAM | 654 | 622 |
| KMS | 654 | 647 |
| ACM | 629 | 622 |
| Lambda (sem sigla) | 547 | 547 |

RDS e VPC voltam a cumprir os 600 px. Nas demais, o título ocupa uma segunda linha a 390 px. Essa linha recebe o mesmo desconto aprovado no #104 para a linha do nome por extenso, de no máximo 40 px, e o resto do orçamento continua valendo (`tests/aws-visual-v4-browser.mjs`).

**Trade-off para a OP 5 avaliar:** a fonte não foi reduzida para forçar uma linha.

## Capturas

As capturas estão em `antes-*.jpg` e `depois-*.jpg`, em 1440 Claro, 390 Escuro e 320 a 200% Escuro. Exemplos:
- [Computação, antes 390](antes-categoria-computacao-390-escuro.jpg) → [depois](depois-categoria-computacao-390-escuro.jpg).
- [Ficha IAM, antes 1440](antes-ficha-iam-1440-claro.jpg) → [depois](depois-ficha-iam-1440-claro.jpg).
- [Comparador, antes 320 a 200%](antes-comparador-computacao-320-texto-200-escuro.jpg) → [depois](depois-comparador-computacao-320-texto-200-escuro.jpg).

Para reproduzir: `node docs/evidence/clf-aws-service-naming-display/medir.mjs --dist <frontend/dist> --out <pasta> --label antes|depois --capture`.
