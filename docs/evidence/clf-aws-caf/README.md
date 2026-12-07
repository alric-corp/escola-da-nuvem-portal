# AWS CAF: diagrama e descrição das seis perspectivas (#86)

Capturas do fundamento `clf-c02/fundamentos/aws-caf` no Chromium, no modo demonstração. Cada imagem recorta a seção "Veja o exemplo", sem a barra que mostra a turma e a conta sintéticas.

| Cenário | Captura | Blocos por linha em cada grupo | Rolagem horizontal |
| --- | --- | ---: | --- |
| Desktop, 1440 px, Claro | [imagem](desktop-1440-claro.jpg) | 3 | não |
| Desktop, 1440 px, Escuro | [imagem](desktop-1440-escuro.jpg) | 3 | não |
| Celular, 390 px, Claro | [imagem](celular-390-claro.jpg) | 1 | não |
| Celular, 390 px, Escuro | [imagem](celular-390-escuro.jpg) | 1 | não |
| Celular, 320 px, texto a 200%, Escuro | [imagem](celular-320-texto-200-escuro.jpg) | 1 | não |

Em todos os cenários, os dois grupos, os seis cartões e os três exemplos de cada perspectiva estão presentes. Os dados brutos estão em [medicoes.json](medicoes.json).

O diagrama e as descrições são HTML: o texto acompanha o zoom e o leitor de tela lê grupos, perspectivas e exemplos, sem versão textual à parte. Cada bloco do diagrama é um link para a descrição da perspectiva. A tabela anterior, com perguntas centrais e participantes, continua logo abaixo.

Para reproduzir, a partir de um checkout compilado:

```sh
node docs/evidence/clf-aws-caf/medir.mjs --dist frontend/dist --out /tmp/clf-aws-caf
```
