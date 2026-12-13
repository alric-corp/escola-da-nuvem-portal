# Evidências da #164: navegação contextual da Biblioteca AWS (fatia 1)

Capturas comparáveis antes e depois, geradas por `medir.mjs` no modo demonstração. Os dados são fictícios (turma DEMO101, contas `@example.test`), servidos por um servidor estático local, sem dados de alunos.

- **Antes:** main `096bd96e`.
- **Depois:** branch `feat/contextual-navigation-164`.

```sh
python3 scripts/build_frontend.py
node docs/evidence/contextual-navigation-164/medir.mjs --out docs/evidence/contextual-navigation-164 --label antes   # na main
node docs/evidence/contextual-navigation-164/medir.mjs --out docs/evidence/contextual-navigation-164 --label depois  # na branch
```

## Combinações

| Eixo | Valores |
|---|---|
| Janela e tema | 1440 px Claro, 1440 px Escuro, 768 px Claro, 390 px Escuro, 320 px Claro, 320 px Escuro com texto a 200% |
| Perfil | aluno e instrutor |
| Áreas medidas | Serviços, Fundamentos, Comparador, Flashcards e Desafios |
| Áreas capturadas | Fundamentos e Flashcards |

Capturas extras do depois:
- `*-gaveta-*`: no celular, a gaveta aberta na rota do Comparador.
- `*-menu-principal-*`: no desktop e no tablet, o menu do perfil restaurado pela seta, na mesma rota.

## Medições (`medicoes-antes.json` e `medicoes-depois.json`)

| | Medições | Rolagem horizontal | Palavra partida no menu | Erros de página |
|---|---|---|---|---|
| Antes | 60 | 0 | 1 (aluno, 320 px: "Flashcards" na barra inferior) | 0 |
| Depois | 66 | 0 | 0 | 0 |

- **Item ativo no depois:** em cada uma das cinco áreas, o item com `aria-current="page"` é a área da rota. Isso vale nos dois perfis e nas seis combinações.
- **Item ativo no antes:** o menu marcava só "Biblioteca AWS", ou "Flashcards" para o aluno na área de Flashcards.

## O que mudou nesta fatia

- **Desktop e tablet:** a barra lateral mostra "← Menu principal", "Biblioteca AWS · CLF-C02" e as cinco áreas, com os ícones e a marca de item ativo do menu. A seta troca só o menu: a rota, o histórico e o conteúdo continuam.
- **Celular:** a barra inferior mostra "Menu da Biblioteca" e a área atual. O botão abre a gaveta, um `dialog` nativo como o menu da tentativa. Ela tem Escape, foco preso, retorno do foco ao botão e a seta para o menu do perfil.
- **Barra horizontal:** a barra horizontal de áreas continua nesta fatia. A retirada fica para a fatia 2, depois de #158 e #159.
