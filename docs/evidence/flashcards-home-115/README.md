# Evidências · #115 · Painel minimalista dos Flashcards

As capturas usam o modo demonstração com dados fictícios (`DEMO101`), num servidor estático local. Não há chamada à API, login real nem dados de alunos.

- **Antes:** build da main `e90fc28`.
- **Depois:** build da branch `feat/flashcards-home-115`.

```sh
python3 scripts/build_frontend.py
node docs/evidence/flashcards-home-115/medir.mjs --dist <build> --out docs/evidence/flashcards-home-115 --label antes|depois --capture
```

As seis variantes combinam largura, tema e tamanho de texto: 1440 px Claro e Escuro, 390 px Claro e Escuro, 320 px Claro, e 320 px Escuro com texto a 200%. Cada variante gera uma captura `antes-<variante>.jpg` e outra `depois-<variante>.jpg`. Os números de cada execução ficam em `medicoes-antes.json` e `medicoes-depois.json`.

## Resultado

| Variante | Topo da ação de início (antes → depois) | Altura da página (antes → depois) |
| --- | --- | --- |
| 1440 Claro/Escuro | 620 → 535 px | 1170 → 1082 px |
| 390 Claro/Escuro | 743 → 629 px | 1582 → 1328 px |
| 320 Claro | 744 → 606 px | 1804 → 1341 px |
| 320 Escuro, texto a 200% | 2246 → 1801 px | 4916 → 3769 px |

- Antes e depois, há uma única ação primária visível. Depois, ela se chama "Começar revisão".
- Antes e depois, não há rolagem horizontal, palavras partidas no painel nem erros de página.
- **Limitação conhecida (antes e depois):** a 320 px com texto a 200%, o título "Flashcards AWS" do cabeçalho compartilhado da Biblioteca se parte sem redução de fonte.

A correspondência entre contagem e fila inicial, a separação de novos, vencidos e prática, e a meta sem inflação são verificadas em `tests/aws-flashcards-browser.mjs` (#115) e `tests/flashcards-home-queue-115-r3.mjs` (testes independentes do Kiro). Os estados sem conexão e em conflito são verificados em `tests/learning-sync-flashcards-browser.mjs`.
