# Evidências da #168 — guia da certificação CLF-C02

As capturas mostram o renderizador `frontend/cert-guide-view.js` com os módulos de conteúdo dos PRs #174 (`exam`, head `7bbec7ee`) e #175 (`scheduling`, head `18903b41`) e da branch da #171 (`policies`, head `12cd8ee3`). Rodam numa página de demonstração local, sem o portal, sem rede externa, sem login e sem dados de alunos. A rota e a descoberta no portal entram na janela de integração da #168.

```sh
node docs/evidence/cert-guide-168/medir.mjs --frontend frontend --modules <pasta com exam.js, scheduling.js e policies.js> --out docs/evidence/cert-guide-168 --capture
```

Variantes: 1440 Claro e Escuro, 768 Claro, 390 Escuro, 320 Claro, e três com texto a 200%: 320 Escuro, 390 Claro e 768 Escuro. O texto a 200% é aplicado pelas preferências de fonte do navegador (CDP), como no A11 do shell, e o script confere a fonte computada da raiz (32 px). Um estilo `html{font-size:200%}` injetado perderia para a regra `:root` do `styles.css`. Para cada uma:
- `-inicio.jpg` mostra o primeiro carregamento, com só o primeiro cartão aberto;
- `-completo.jpg` mostra todos os cartões e seções abertos, depois das interações.

O script verifica e registra em `medicoes.json`:
- rolagem horizontal, palavras partidas e alvos de toque menores que 44 px;
- quiz de resposta única: escolher A e depois B deixa só B, e não há explicação antes de confirmar;
- quiz de múltipla resposta:
  - uma seleção incompleta pede a quantidade sem revelar a resposta;
  - D e A, nessa ordem, valem o mesmo que A e D;
  - recomeçar o segundo exemplo não altera o primeiro;
- checklist: marcação por Espaço, contagem anunciada e níveis visíveis, sem nada gravado em `localStorage` ou `sessionStorage` e sem marcação depois de recarregar.

Selo: as capturas usam o ícone genérico de certificado (padrão do renderizador). O selo oficial `assets/practitioner.png` só entra com `certGuidePage(modules, { officialBadge: true })`, depois que o Owner confirmar a origem e a permissão de uso (#168).
