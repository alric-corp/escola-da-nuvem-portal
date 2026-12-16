# N5 · Uma próxima ação por vez em «O que estudar hoje» (#65)

Evidência da Claude Code OP 1 para a N5, admitida na Batch 04 (D2), com a opção A do G-1.

## Como reproduzir

Na raiz do repositório, com o build feito (`python3 scripts/build_frontend.py`):

```sh
node docs/evidence/n5-proxima-acao/medir.mjs <caminho para frontend/dist> antes|depois
```

- **Antes:** build da main `c4e857a` (com #195, #225 e #238).
- **Depois:** build da branch `feat/journey-next-action-n5`.
- **Dados:** os mesmos nas duas versões, todos sintéticos. Há um erro na questão 12 do Simulado 1 Fácil há 30 h e nenhuma leitura. No cenário de exame, também há um simulado em modo exame em andamento. A conta é local e a API é simulada, sem gravação.
- Cada captura recorta só a região «O que estudar hoje». As medidas ficam em `medicoes.json`.

## Medidas

| Cenário | Altura antes (px) | Altura depois (px) | Links visíveis antes | Links visíveis depois | Rolagem horizontal antes / depois |
| --- | --- | --- | --- | --- | --- |
| 1440 px, Claro | 647 | 269 | 5 | 2 | não / não |
| 390 px, Claro | 962 | 411 | 5 | 2 | não / não |
| 320 px com texto a 200%, Escuro | 3390 | 1252 | 5 | 2 | não / não |
| Exame ativo, 1440 px | 454 | 188 | 3 | 1 | não / não |

- **Links visíveis depois:** a ação principal e o desafio do tema. As demais atividades, o percurso inicial e a nota sobre erros ficam em «Outras atividades e progresso», fechado por padrão.
- **Durante o exame:** só «Retomar simulado».
- **Antes:** a Jornada também oferecia o fundamento do tema e a leitura do percurso.

## O que mudou

- **Ação principal:** uma por vez, com «Por que esta ação» trazendo o motivo que a classe já calcula. A ordem é a de `recommendationPlan`, sem pontuação combinada.
- **Duplicação:** a linha «erro… Estude o tema» da O4 não se repete quando o mesmo tema já é a ação da fila. Antes aparecia duas vezes, com «Reestudar Responsabilidade compartilhada».
- **Hifenização a 320 px com 200%:** o título da ação passa a hifenizar em pt-BR («Responsabili-dade»). Antes a palavra se partia em «Responsabilid|ade», o mesmo padrão herdado de `overflow-wrap: anywhere`.
- **Estados sem captura aqui:** o histórico não confirmado (carregando, ou indisponível com 503 no Moto) é coberto por `tests/journey-next-action-browser.mjs`.

## Limites

- Fala de leitor de tela fora da prova.
- Os dados são sintéticos e não há telemetria nova.
