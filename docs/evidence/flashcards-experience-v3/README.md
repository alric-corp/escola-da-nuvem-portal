# Flashcards V3 · Evidências da #350

A mesma conta sintética abre as duas versões com 274 cartões no catálogo, 273 nunca avaliados, uma revisão atrasada há dois dias e nenhuma revisão futura. As capturas mostram a página inicial com as opções recolhidas. A tabela indica as larguras do viewport. As imagens recortam o conteúdo da Biblioteca e omitem a navegação fixa.

| Perfil | Antes | Depois |
| --- | --- | --- |
| 320 px · 200% · Escuro | [Captura](./antes-320-200-escuro.jpg) | [Captura](./depois-320-200-escuro.jpg) |
| 390 px · 100% · Claro | [Captura](./antes-390-100-claro.jpg) | [Captura](./depois-390-100-claro.jpg) |
| 1440 px · 100% · Claro | [Captura](./antes-1440-100-claro.jpg) | [Captura](./depois-1440-100-claro.jpg) |
| 1440 px · 100% · Escuro | [Captura](./antes-1440-100-escuro.jpg) | [Captura](./depois-1440-100-escuro.jpg) |

Nos 12 perfis de cada versão, a página apresentou uma ação principal e zero rolagem horizontal com os ajustes fechados e abertos. O tamanho inicial ficou em 20 e recebeu foco visível após abrir o ajuste e pressionar Tab. Na versão nova, a árvore de acessibilidade mostra o seletor de ritmo Regular e os quatro totais do catálogo. A próxima sessão passou de seis cartões, com uma revisão e cinco novos, para 11 cartões, com uma revisão e dez novos.

O [resumo a 390 px](./depois-resumo-390-100-claro.jpg) mostra a sessão concluída após avaliar o cartão da fixture. Há uma revisão prevista e os 273 cartões novos continuam fora da agenda. A ação «Continuar estudando» leva à configuração da próxima sessão.

O axe-core 4.14.1 registrou zero violações WCAG 2.0/2.1 A e AA no conteúdo da Biblioteca. Nos dois builds, a ferramenta marcou para inspeção o contraste de três textos sobre o gradiente do cabeçalho. O menor contraste calculado nos extremos desse gradiente é 5,23:1 no tema claro e 5,77:1 no tema escuro. A evidência assistiva vem da árvore de acessibilidade do Chromium e da navegação por foco. Leitores de tela como NVDA e VoiceOver ficaram fora desta passagem.

[Medidas e árvore de acessibilidade antes](./medicoes-antes.json) · [Medidas e árvore de acessibilidade depois](./medicoes-depois.json)

Para reproduzir, gere um build estático da revisão indicada no JSON e execute na raiz do repositório:

```sh
node docs/evidence/flashcards-experience-v3/medir.mjs \
  --dist /caminho/para/dist --out test-results/flashcards-v3 \
  --label antes --revision SHA_DO_BUILD --capture
```

Use `--label depois` para a versão V3 e `--axe /caminho/para/axe.min.js` para incluir a verificação automatizada. A ampliação de texto usa a configuração de fonte do Chromium via CDP e verifica a raiz em 16 ou 32 px. O navegador recebe respostas sintéticas da API local e bloqueia conexões externas.
