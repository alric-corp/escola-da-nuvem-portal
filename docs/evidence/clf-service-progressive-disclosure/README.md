# V5: Aprofundar e Praticar nas fichas de serviço (#99)

Antes e depois nas fichas EC2 e VPC, que têm demonstração, e Lambda, que não tem. As capturas foram feitas no Chromium, em modo demonstração. O "antes" é a main `d88477d`; o "depois" é esta branch. As duas árvores foram medidas com o mesmo script ([medir.mjs](medir.mjs)), nas mesmas condições.

**Trecho medido:** do fim da seção Analogia ao fim do último bloco visível da página. A medida é feita no estado inicial, sem nada aberto, depois que fundamentos, comparações, Flashcards, simulados e progresso carregaram.

**Contagens:**
- **Blocos:** os blocos de primeiro nível desse trecho.
- **Links e controles:** só os visíveis; o conteúdo de um bloco recolhido não entra na conta.
- **Palavras partidas:** palavras quebradas entre linhas no trecho. A quebra logo depois de um hífen da própria palavra não conta.

As medidas do "antes" coincidem com o baseline publicado pelo Kiro na #99.

| Ficha | Largura | Altura (px) | Variação | Blocos | Links | Controles | Palavras partidas |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| EC2 | 1440 Claro | 1850 → 796 | −57% | 10 → 3 | 23 → 3 | 27 → 10 | 0 → 0 |
| VPC | 1440 Claro | 1595 → 773 | −52% | 10 → 3 | 20 → 4 | 23 → 11 | 0 → 0 |
| Lambda | 1440 Claro | 1864 → 842 | −55% | 11 → 3 | 22 → 5 | 26 → 12 | 0 → 0 |
| EC2 | 390 Claro | 2867 → 914 | −68% | 10 → 3 | 23 → 3 | 27 → 10 | 0 → 0 |
| VPC | 390 Claro | 2440 → 1001 | −59% | 10 → 3 | 20 → 4 | 23 → 11 | 0 → 0 |
| Lambda | 390 Claro | 2684 → 1114 | −58% | 11 → 3 | 22 → 5 | 26 → 12 | 0 → 0 |
| EC2 | 320 Claro | 3151 → 983 | −69% | 10 → 3 | 23 → 3 | 27 → 10 | 0 → 0 |
| VPC | 320 Claro | 2668 → 1070 | −60% | 10 → 3 | 20 → 4 | 23 → 11 | 0 → 0 |
| Lambda | 320 Claro | 2963 → 1207 | −59% | 11 → 3 | 22 → 5 | 26 → 12 | 0 → 0 |
| EC2 | 320 a 200%, Escuro | 10177 → 2723 | −73% | 10 → 3 | 23 → 3 | 27 → 10 | 10 → 0 |
| VPC | 320 a 200%, Escuro | 7917 → 2943 | −63% | 10 → 3 | 20 → 4 | 23 → 11 | 6 → 0 |
| Lambda | 320 a 200%, Escuro | 8587 → 3320 | −61% | 11 → 3 | 22 → 5 | 26 → 12 | 8 → 0 |

**Temas e rolagem:** os temas Claro e Escuro dão as mesmas alturas a 1440 e a 390 px (as 36 medições estão em `medicoes-antes.json` e `medicoes-depois.json`). Nenhuma combinação tem rolagem horizontal da página ou erro de página.

**Tudo aberto:** com todos os blocos e a lista de simulados abertos, o trecho da EC2 mede 2205 px a 1440 px e 12696 px a 320 px com texto a 200%. É mais que o "antes", porque a lista completa de simulados aparece inteira; antes, ela mostrava três simulados e escondia o resto. Nenhum conteúdo foi retirado: a altura menor vem só do recolhimento.

## Capturas

| Ficha | 1440 Claro | 390 Escuro | 320 a 200%, Escuro |
| --- | --- | --- | --- |
| EC2 | [antes](antes-ec2-1440-claro.jpg) · [depois](depois-ec2-1440-claro.jpg) · [aberto](depois-ec2-1440-claro-aberto.jpg) | [antes](antes-ec2-390-escuro.jpg) · [depois](depois-ec2-390-escuro.jpg) | [antes](antes-ec2-320-texto-200-escuro.jpg) · [depois](depois-ec2-320-texto-200-escuro.jpg) · [aberto](depois-ec2-320-texto-200-escuro-aberto.jpg) |
| VPC | [antes](antes-vpc-1440-claro.jpg) · [depois](depois-vpc-1440-claro.jpg) | [antes](antes-vpc-390-escuro.jpg) · [depois](depois-vpc-390-escuro.jpg) | [antes](antes-vpc-320-texto-200-escuro.jpg) · [depois](depois-vpc-320-texto-200-escuro.jpg) |
| Lambda | [antes](antes-lambda-1440-claro.jpg) · [depois](depois-lambda-1440-claro.jpg) | [antes](antes-lambda-390-escuro.jpg) · [depois](depois-lambda-390-escuro.jpg) | [antes](antes-lambda-320-texto-200-escuro.jpg) · [depois](depois-lambda-320-texto-200-escuro.jpg) |

## Para reproduzir

Compile a main e esta branch, e rode o script nas duas:

```sh
node docs/evidence/clf-service-progressive-disclosure/medir.mjs --dist <dist da main> --out /tmp/v5 --label antes --capture
node docs/evidence/clf-service-progressive-disclosure/medir.mjs --dist frontend/dist --out /tmp/v5 --label depois --capture
```
