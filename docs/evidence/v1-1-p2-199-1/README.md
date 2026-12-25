# V1.1 · P2-199-1 — Acesso ao diagrama após Testar previsão (#186)

Evidências comparativas (antes × depois) produzidas para o corretivo localizado P2-199-1 em cinco animações interativas (`elastic-load-balancing`, `ec2-auto-scaling`, `route-53-dns-failover`, `vpc-internet-gateway` e `vpc-nat-gateway`) sobre a `main` `7b439d3b1009bc244d165a9a0757d2470231356e`.

## Como reproduzir

Na raiz do repositório, após `npm run build`:

```sh
node docs/evidence/v1-1-p2-199-1/medir.mjs frontend/dist antes
# após aplicar a correção e executar npm run build:
node docs/evidence/v1-1-p2-199-1/medir.mjs frontend/dist depois
```

- **Dados e conta:** execução inteiramente offline em modo `?demo=1` com os builds estáticos locais (nenhum dado real de estudante ou chamada de rede externa).
- **Perfis avaliados:** desktop `1440×900` (Claro, fonte `16 px`, acionamento por teclado `Enter` em `Ver no diagrama`), mobile `390×844` (Escuro, fonte a `200%` / `32 px`, toque) e mobile `320×800` (Claro, fonte a `200%` / `32 px`, toque), além de alternância estática em `320×800` Escuro a `200%` com `prefers-reduced-motion: reduce`.
- **Medidas brutas:** registradas em [medicoes.json](medicoes.json).
- **Atualização de 25/12/2026:** as medidas e capturas de `depois` foram refeitas sobre a `main` `025dba57310e142f75326e1dfda08ce882cf6fac`, que já tem o corretivo do destino estático (#290). As 15 combinações deram os mesmos números. Só mudou o destino do foco no modo estático.

## Matriz comparativa das 15 combinações

| Perfil | Modelo | `offsetHeaderToSvg` antes → depois | `svgTop` pós-testar antes → depois | `%` SVG pós-testar antes → depois | `%` SVG após ação (`Ver no diagrama`) / foco / contorno |
| --- | --- | --- | --- | --- | --- |
| `1440-claro` | `elastic-load-balancing` | `614 → 444 px` | `978 → 807 px` | `0% → 22%` | **`100%`** (`top 24 px`, alvo `44 px`, `3px solid`) |
| `1440-claro` | `ec2-auto-scaling` | `666 → 496 px` | `1272 → 1101 px` | `0% → 0%` | **`100%`** (`top 24 px`, alvo `44 px`, `3px solid`) |
| `1440-claro` | `route-53-dns-failover` | `774 → 604 px` | `1169 → 999 px` | `0% → 0%` | **`100%`** (`top 24 px`, alvo `44 px`, `3px solid`) |
| `1440-claro` | `vpc-internet-gateway` | `666 → 496 px` | `1008 → 838 px` | `0% → 17%` | **`100%`** (`top 24 px`, alvo `44 px`, `3px solid`) |
| `1440-claro` | `vpc-nat-gateway` | `666 → 496 px` | `1279 → 1109 px` | `0% → 0%` | **`100%`** (`top 24 px`, alvo `44 px`, `3px solid`) |
| `390-200-escuro` | `elastic-load-balancing` | `3629 → 2458 px` | `3618 → 2447 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `390-200-escuro` | `ec2-auto-scaling` | `4244 → 3023 px` | `4232 → 3011 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `390-200-escuro` | `route-53-dns-failover` | `4484 → 3313 px` | `4472 → 3300 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `390-200-escuro` | `vpc-internet-gateway` | `3948 → 2727 px` | `3936 → 2716 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `390-200-escuro` | `vpc-nat-gateway` | `4124 → 2854 px` | `4112 → 2842 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `320-200-claro` | `elastic-load-balancing` | `3981 → 2562 px` | `3969 → 2550 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `320-200-claro` | `ec2-auto-scaling` | `4737 → 3318 px` | `4725 → 3306 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `320-200-claro` | `route-53-dns-failover` | `4832 → 3512 px` | `4820 → 3500 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `320-200-claro` | `vpc-internet-gateway` | `4438 → 3019 px` | `4426 → 3007 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |
| `320-200-claro` | `vpc-nat-gateway` | `4525 → 3056 px` | `4513 → 3045 px` | `0% → 0%` | **`100%`** (`top 12 px`, alvo `74 px`, toque) |

- **Sem salto automático:** em `15/15` casos imediatamente após `Testar previsão`, o foco permanece no `<h4>` do resultado (`O resultado foi diferente` / `Você previu o resultado`) sem rolagem automática para o SVG.
- **Modo estático (`320×800`, Escuro, `200%`, `reducedMotion: reduce`):** o botão alterna automaticamente entre `"Ver no diagrama"` e `"Ver equivalente estático"`, direcionando o foco para o título `h4.aws-anim-static-title`, “Equivalente estático acessível” (`top: 36 px`, `scrollWidth: 320 === innerWidth`). O texto `.aws-anim-static-intro` vem logo depois do título e já aparece na tela (`top: 190 px`). Até o #290, o foco ia direto para esse texto, sem nome de seção para o leitor de tela.

## Capturas comparativas

| Cenário | Antes (pós-testar) | Depois (pós-testar) | Depois (após ação `Ver no diagrama` / estático) |
| --- | --- | --- | --- |
| `1440×900` Claro · ELB | [Ver](antes-1440-claro-elastic-load-balancing.jpg) | [Ver](depois-1440-claro-elastic-load-balancing.jpg) | [Ver](depois-1440-claro-elastic-load-balancing-observacao.jpg) |
| `390×844 @ 200%` Escuro · NAT | [Ver](antes-390-200-escuro-vpc-nat-gateway.jpg) | [Ver](depois-390-200-escuro-vpc-nat-gateway.jpg) | [Ver](depois-390-200-escuro-vpc-nat-gateway-observacao.jpg) |
| `320×800 @ 200%` Claro · ASG | [Ver](antes-320-200-claro-ec2-auto-scaling.jpg) | [Ver](depois-320-200-claro-ec2-auto-scaling.jpg) | [Ver](depois-320-200-claro-ec2-auto-scaling-observacao.jpg) |
| `320×800 @ 200%` Escuro · Estático | — | — | [Ver](depois-320-200-escuro-estatico.jpg) |

## O que mudou e limites

- **Ordem do DOM:** `[data-anim-introduction]` (`Objetivo de aprendizagem`, contexto e nota ilustrativa) foi movido para logo após `.aws-anim-body` antes do rodapé, removendo a cunha de `158 px` (desktop) / `1238..1535 px` (`200%` mobile) entre o resultado da previsão e os controles/diagrama sem suprimir texto pedagógico.
- **Acesso explícito:** adicionado `[data-prediction-observe]` em `.aws-anim-forecast-actions` com sincronização entre `"Ver no diagrama"` e `"Ver equivalente estático"`, preservando o foco em `.aws-anim-svg-scroll` ou, desde o #290, no título `.aws-anim-static-title`, e contorno `:focus-visible` `3px solid var(--color-focus)`.
- **Limites:** verificação local executada no Chromium headless com dados sintéticos; não substitui leitor de tela real (VoiceOver/NVDA) nem dispositivo físico. O ensaio com Orca e Firefox do destino estático está registrado na [#65](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-7978964546).
