# Refinamentos da Biblioteca AWS: catálogo (#77) e descrição no ampliado (#67)

As medições comparam a `main` em `9ce5cc90b6118b778f125f1c2110f8339dcc90da` com o candidato `bbcdb664d84f68e24c1a24fb2941f47f10c745f4`, no Chromium e no modo demonstração. Cada par usa a mesma rota, largura, tema e tamanho de texto. As posições e larguras estão em pixels CSS. As capturas recortam a área da Biblioteca. A barra superior, com a turma e a conta sintéticas, fica de fora, e o código de turma da demonstração é trocado por `DEMO101`.

## Grade de categorias

Na entrada do catálogo, a grade passa a ocupar a largura útil do catálogo. As 18 categorias ficam em 6, 3, 2 ou 1 coluna, conforme a largura real do container, e Segurança, identidade e conformidade ocupa a última linha inteira. Comece por aqui sai da lateral e vira uma faixa horizontal acima da grade. A coluna “Palavras partidas” conta as palavras de nomes de categoria quebradas entre linhas.

| Largura | Colunas | Largura usada pela grade, do total do catálogo (px) | Segurança na última linha inteira | Palavras partidas | Sobreposições | Rolagem horizontal | Altura da página (px) |
| --- | ---: | ---: | --- | ---: | ---: | --- | ---: |
| 2560 px | 5 → 6 | 1.011 de 1.448 → 1.720 de 1.720 | não → sim | 2 → 0 | 0 → 0 | não → não | 1.659 → 1.585 |
| 1920 px | 5 → 6 | 1.011 de 1.448 → 1.572 de 1.572 | não → sim | 2 → 0 | 0 → 0 | não → não | 1.659 → 1.651 |
| 1440 px | 3 → 3 | 776 de 1.115 → 1.115 de 1.115 | não → sim | 0 → 0 | 0 → 0 | não → não | 1.935 → 2.152 |
| 1280 px | 3 → 3 | 669 de 964 → 964 de 964 | não → sim | 0 → 0 | 0 → 0 | não → não | 2.094 → 2.174 |
| 1024 px | 2 → 2 | 492 de 764 → 764 de 764 | não → sim | 0 → 0 | 0 → 0 | não → não | 2.536 → 2.717 |
| 768 px | 2 → 2 | 508 de 508 → 508 de 508 | não → sim | 0 → 0 | 0 → 0 | não → não | 2.821 → 3.085 |
| 430 px | 1 → 1 | 390 de 390 → 390 de 390 | não → sim | 0 → 0 | 0 → 0 | não → não | 3.416 → 3.699 |
| 390 px | 1 → 1 | 360 de 360 → 360 de 360 | não → sim | 0 → 0 | 0 → 0 | não → não | 3.620 → 3.856 |
| 360 px | 1 → 1 | 330 de 330 → 330 de 330 | não → sim | 0 → 0 | 0 → 0 | não → não | 3.665 → 4.010 |
| 320 px | 1 → 1 | 290 de 290 → 290 de 290 | não → sim | 0 → 0 | 0 → 0 | não → não | 3.848 → 4.428 |
| 1440 px, texto a 200% | 2 → 1 | 824 de 824 → 824 de 824 | não → sim | 0 → 0 | 0 → 0 | não → não | 5.596 → 6.774 |
| 320 px, texto a 200%, Escuro | 1 → 1 | 290 de 290 → 290 de 290 | não → sim | 12 → 0 | 0 → 0 | não → não | 12.500 → 12.002 |

Com texto a 200%, as faixas de colunas usam rem e acompanham a fonte: a 1440 px a grade passa a uma coluna, e a 320 px os 12 nomes partidos da base caem para zero. Na coluna única, entre 18rem e 30rem de container, cada categoria vira uma linha com o ícone à esquerda. Abaixo de 18rem, o ícone fica acima do nome.

A página fica mais alta em algumas larguras, porque os ícones passam de 34 para 48 px e os cartões têm largura uniforme. A 1920 e a 2560 px, onde seis colunas substituem as cinco da base, a página fica um pouco mais baixa.

## Ícones por contexto

| Contexto | Antes (px) | Depois (px) |
| --- | ---: | ---: |
| Categorias | 34 | 48 |
| Segurança, identidade e conformidade | 34 | 56 |
| Lista de uma categoria (390 px) | 29 | 48 |
| Serviços de A a Z (1440 px) | 29 | 48 |
| Busca (1440 px) | 29 | 44 |
| Cabeçalho da ficha EC2, celular | 40 | 56 |
| Cabeçalho da ficha EC2, desktop | 64 | 64 |

Os ícones oficiais são os mesmos arquivos transparentes. A moldura cinza dos ícones de categoria faz parte do arquivo publicado pela AWS. Arquiteturas, fluxos, animações e áreas de montagem dos Desafios mantêm as medidas da base. O teste `ícones das arquiteturas, dos fluxos, das animações e dos Desafios mantêm o tamanho` compara essas medidas a 1440 e a 390 px.

Na ficha EC2 em 390 × 844, “O que é” continua em y=599 (base: y=599), abaixo da referência de 600 px da V4, com o ícone de 56 px ao lado do nome.

## Hierarquia dos resultados

| Busca “armazenamento” (1440 px) | Título antes → depois (px) | Resumo (px) | Título maior que o resumo |
| --- | ---: | ---: | --- |
| Serviços (8) | 12 → 16 | 15 | não → sim |
| Fundamentos (2) | 12 → 16 | 15 | não → sim |
| Comparações (3) | 12 → 16 | 15 | não → sim |

O link de cada linha é o título, como na base. O leitor de tela anuncia um nome curto e lê o resumo e as marcações (Favorito, Estudado, questões relacionadas) como texto. A linha inteira continua clicável. O contorno de foco fica no título, que o navegador mantém acima da barra inferior do celular, e a linha inteira ganha destaque. Os cartões de categoria continuam sendo o próprio link, sem `aria-label`, e o nome inclui a contagem e a descrição, como na base.

## Teclado e foco

| Cenário | Foco alcançado por Tab | Contorno visível | Fora da barra inferior |
| --- | --- | --- | --- |
| Cartão de categoria, 1440 px | sim → sim | 3px → 3px, sim | sim → sim |
| Cartão de categoria, 390 px, Escuro | sim → sim | 3px → 3px, sim | sim → sim |
| Linha de fundamento na busca, 390 px | sim → sim | 3px → 3px, sim | sim → sim |

## Descrição no ampliado (#67)

| Cenário | Descrição dentro do diálogo | Descrições na figura | Linhas da árvore de acessibilidade do diálogo | Rolagem horizontal |
| --- | --- | ---: | ---: | --- |
| VPC, 1440 px, Claro | não → sim | 1 → 1 | 5 → 30 | não → não |
| EC2, 320 px, texto a 200%, Escuro | não → sim | 1 → 1 | 5 → 38 | não → não |

A descrição é o mesmo nó da ficha, movido para dentro do diálogo enquanto ele está aberto e devolvido à posição original ao fechar, com o estado aberto ou fechado preservado. Não há cópia de conteúdo nem ids duplicados. Ampliação, rolagem local, fechamento por clique, toque, Enter e Escape e o retorno do foco a “Ampliar” seguem cobertos pelos testes de navegador.

## Capturas pareadas

| Cenário | Antes | Depois |
| --- | --- | --- |
| Catálogo, 2560 px, Claro pelo sistema | [antes](antes/catalogo-2560.jpg) | [depois](depois/catalogo-2560.jpg) |
| Catálogo, 1920 px, Claro pelo sistema | [antes](antes/catalogo-1920.jpg) | [depois](depois/catalogo-1920.jpg) |
| Catálogo, 1440 px, Claro pelo sistema | [antes](antes/catalogo-1440.jpg) | [depois](depois/catalogo-1440.jpg) |
| Catálogo, 1280 px, Claro pelo sistema | [antes](antes/catalogo-1280.jpg) | [depois](depois/catalogo-1280.jpg) |
| Catálogo, 1024 px, Claro pelo sistema | [antes](antes/catalogo-1024.jpg) | [depois](depois/catalogo-1024.jpg) |
| Catálogo, 768 px, Claro pelo sistema | [antes](antes/catalogo-768.jpg) | [depois](depois/catalogo-768.jpg) |
| Catálogo, 430 px, Claro pelo sistema | [antes](antes/catalogo-430.jpg) | [depois](depois/catalogo-430.jpg) |
| Catálogo, 390 px, Claro pelo sistema | [antes](antes/catalogo-390.jpg) | [depois](depois/catalogo-390.jpg) |
| Catálogo, 360 px, Claro pelo sistema | [antes](antes/catalogo-360.jpg) | [depois](depois/catalogo-360.jpg) |
| Catálogo, 320 px, Claro pelo sistema | [antes](antes/catalogo-320.jpg) | [depois](depois/catalogo-320.jpg) |
| Catálogo, 1440 px, Escuro pelo sistema | [antes](antes/catalogo-1440-escuro.jpg) | [depois](depois/catalogo-1440-escuro.jpg) |
| Catálogo, 390 px, Escuro pelo sistema | [antes](antes/catalogo-390-escuro.jpg) | [depois](depois/catalogo-390-escuro.jpg) |
| Catálogo, 1440 px, Escuro escolhido em Aparência | [antes](antes/catalogo-1440-escuro-explicito.jpg) | [depois](depois/catalogo-1440-escuro-explicito.jpg) |
| Catálogo, 1440 px, texto a 200% | [antes](antes/catalogo-1440-texto-200.jpg) | [depois](depois/catalogo-1440-texto-200.jpg) |
| Catálogo, 320 px, texto a 200%, Escuro | [antes](antes/catalogo-320-texto-200-escuro.jpg) | [depois](depois/catalogo-320-texto-200-escuro.jpg) |
| Catálogo, 320 px, texto a 200%, Escuro, menu Áreas aberto | [antes](antes/catalogo-320-texto-200-areas-abertas.jpg) | [depois](depois/catalogo-320-texto-200-areas-abertas.jpg) |
| Foco pelo teclado num cartão, 1440 px | [antes](antes/catalogo-1440-foco-teclado.jpg) | [depois](depois/catalogo-1440-foco-teclado.jpg) |
| Foco pelo teclado num cartão, 390 px, Escuro | [antes](antes/catalogo-390-foco-teclado.jpg) | [depois](depois/catalogo-390-foco-teclado.jpg) |
| Busca “armazenamento”, 1440 px | [antes](antes/busca-1440.jpg) | [depois](depois/busca-1440.jpg) |
| Foco pelo teclado numa linha da busca, 390 px | [antes](antes/busca-390-foco-teclado.jpg) | [depois](depois/busca-390-foco-teclado.jpg) |
| Categoria Armazenamento, 390 px | [antes](antes/categoria-armazenamento-390.jpg) | [depois](depois/categoria-armazenamento-390.jpg) |
| Serviços de A a Z, 1440 px | [antes](antes/servicos-a-z-1440.jpg) | [depois](depois/servicos-a-z-1440.jpg) |
| Cabeçalho da ficha EC2, 390 px | [antes](antes/ficha-ec2-390.jpg) | [depois](depois/ficha-ec2-390.jpg) |
| Cabeçalho da ficha EC2, 1440 px | [antes](antes/ficha-ec2-1440.jpg) | [depois](depois/ficha-ec2-1440.jpg) |
| Ampliado da VPC com a descrição, 1440 px | [antes](antes/ampliado-vpc-1440.jpg) | [depois](depois/ampliado-vpc-1440.jpg) |
| Ampliado da EC2 com a descrição, 320 px, texto a 200%, Escuro | [antes](antes/ampliado-ec2-320-texto-200-escuro.jpg) | [depois](depois/ampliado-ec2-320-texto-200-escuro.jpg) |

## Limitações

- O zoom nativo a 400% não está disponível no Chromium sem interface. A largura de 320 px equivale ao reflow de 400% numa janela de 1280 px.
- Não houve teste com leitor de tela real. A verificação usa a árvore de acessibilidade do Chromium.
- No desktop, a barra lateral não tem estado recolhido; no celular, o menu “Áreas” aparece aberto e fechado.
- Não houve sessões com alunos. A validação com estudantes segue em #70.

## Reproduzir

Compile cada checkout com `npm ci` e `npm run build`. O roteiro não usa backend: abre o modo demonstração num servidor estático local.

```sh
node docs/evidence/clf-library-visual-refinements/medir.mjs --dist /caminho/da/base/frontend/dist --out /tmp/refinamentos/antes
node docs/evidence/clf-library-visual-refinements/medir.mjs --dist frontend/dist --out /tmp/refinamentos/depois
```
