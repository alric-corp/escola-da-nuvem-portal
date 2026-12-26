# UX-3, variante B · título focado visível com a barra fixa e botão da Biblioteca inteiro

Capturas de demonstração com conta sintética (`example.test`), sem dados reais. Primeira tela depois da carga, como o
aluno a vê, inclusive a rolagem que o próprio app faz para mostrar o título. `antes-` é a main `d371171`; `depois-` é a
variante B.

**O que muda**
- `frontend/app.js`: o título que recebe o foco ao abrir a tela (C7.1) é revelado também quando a barra inferior está
  fixa, com o topo da barra como limite. Antes, só o menu no fluxo revelava o título; na main, a ficha da Biblioteca a
  390×844 com texto a 200% abria com o título focado sob a barra (WCAG 2.4.11).
- `frontend/styles.css`: no celular, o botão "Menu da Biblioteca" ocupa a barra inteira (`grid-column: 1 / -1`). A
  grade dos menus curtos o espremia na primeira coluna, em três ou quatro linhas.
- O menu do aluno (Jornada, Simulados) não muda de modo em nenhum perfil medido. Nas telas da Biblioteca, a barra mais
  baixa cabe no limite de 22% da janela e fica fixa em 320×640 e 320×568 com texto a 200% e em 568×320; o título focado
  continua inteiro acima dela.

**Medição** (texto a 200% = fonte padrão do navegador em 32 px; barra em px; título focado sem rolagem manual)

| Perfil | Tela | Modo da barra (main → B) | Barra (px) | Título focado na 1ª carga (main → B) |
|---|---|---|---|---|
| 320×640, 100%, Claro | Jornada | fixa → fixa | 61 → 61 | inteiro → inteiro |
| 320×640, 100%, Claro | Simulados | fixa → fixa | 61 → 61 | inteiro → inteiro |
| 320×640, 100%, Claro | Ficha da Biblioteca | fixa → fixa | 107 → 61 | inteiro → inteiro |
| 320×640, 100%, Claro | Flashcards | fixa → fixa | 107 → 61 | inteiro → inteiro |
| 320×640, 200%, Escuro | Jornada | fluxo → fluxo | 166 → 166 | inteiro → inteiro |
| 320×640, 200%, Escuro | Simulados | fluxo → fluxo | 166 → 166 | inteiro → inteiro |
| 320×640, 200%, Escuro | Ficha da Biblioteca | fluxo → fixa | 172 → 129 | inteiro → inteiro |
| 320×640, 200%, Escuro | Flashcards | fluxo → fixa | 172 → 129 | inteiro → inteiro |
| 390×844, 200%, Claro | Jornada | fixa → fixa | 165 → 165 | inteiro → inteiro |
| 390×844, 200%, Claro | Simulados | fixa → fixa | 165 → 165 | inteiro → inteiro |
| 390×844, 200%, Claro | Ficha da Biblioteca | fixa → fixa | 171 → 107 | **coberto** → inteiro |
| 390×844, 200%, Claro | Flashcards | fixa → fixa | 171 → 107 | inteiro → inteiro |
| 1440×900, 100%, Claro | Jornada | fixa → fixa | 478 → 478 | inteiro → inteiro |
| 1440×900, 100%, Claro | Simulados | fixa → fixa | 478 → 478 | inteiro → inteiro |
| 1440×900, 100%, Claro | Ficha da Biblioteca | fixa → fixa | 352 → 352 | inteiro → inteiro |
| 1440×900, 100%, Claro | Flashcards | fixa → fixa | 352 → 352 | inteiro → inteiro |
| 568×320, 100%, Claro | Jornada | fixa → fixa | 61 → 61 | inteiro → inteiro |
| 568×320, 100%, Claro | Simulados | fixa → fixa | 61 → 61 | inteiro → inteiro |
| 568×320, 100%, Claro | Ficha da Biblioteca | fluxo → fixa | 108 → 61 | inteiro → inteiro |
| 568×320, 100%, Claro | Flashcards | fluxo → fixa | 108 → 61 | inteiro → inteiro |
| 320×568, 200%, Escuro | Jornada | fluxo → fluxo | 166 → 166 | inteiro → inteiro |
| 320×568, 200%, Escuro | Simulados | fluxo → fluxo | 166 → 166 | inteiro → inteiro |
| 320×568, 200%, Escuro | Ficha da Biblioteca | fluxo → fixa | 172 → 129 | inteiro → inteiro |
| 320×568, 200%, Escuro | Flashcards | fluxo → fixa | 172 → 129 | inteiro → inteiro |

Sem rolagem lateral e sem palavra partida nova em nenhum perfil (as três de Simulados a 320 px com texto a 200% são o UX-2, já na main).
