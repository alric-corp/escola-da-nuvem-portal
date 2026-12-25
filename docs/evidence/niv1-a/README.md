# Redes e infraestrutura · onda A

Base `7b439d3b1009bc244d165a9a0757d2470231356e` · Chromium local · 20/12/2026. Dados de demonstração, sem login real, serviços externos ou operações AWS. Os recortes mostram a seção anterior e, em seguida, o conteúdo aberto de cada exemplo na mesma rota.

| Exemplo | Antes em 1440 | Depois em 1440 | Antes em 390 | Depois em 390 | 320 com texto a 200% | Zoom 400% |
| --- | --- | --- | --- | --- | --- | --- |
| #293 · Arquitetura em duas zonas | [Claro](antes-vpc-e-rotas-1440-claro.jpg) | [Claro](293-1440-claro.jpg) | [Escuro](antes-vpc-e-rotas-390-escuro.jpg) | [Escuro](293-390-escuro.jpg) | [Janela](293-320-fonte200.jpg) | [Seção](293-zoom400.jpg) |
| #294 · Rotas de saída | [Claro](antes-vpc-e-rotas-1440-claro.jpg) | [Claro](294-1440-claro.jpg) | [Escuro](antes-vpc-e-rotas-390-escuro.jpg) | [Escuro](294-390-escuro.jpg) | [Janela](294-320-fonte200.jpg) | [Seção](294-zoom400.jpg) |
| #295 · Ida e volta em HTTPS | [Claro](antes-seguranca-de-redes-1440-claro.jpg) | [Claro](295-1440-claro.jpg) | [Escuro](antes-seguranca-de-redes-390-escuro.jpg) | [Escuro](295-390-escuro.jpg) | [Janela](295-320-fonte200.jpg) | [Seção](295-zoom400.jpg) |

## Como verificar

1. Execute `npm ci`, `npm run build` e `npm run test:browser:check`. As novas regressões usam os arquivos que já integram as suítes.
2. Execute `node --test --test-name-pattern=NIV1 tests/aws-fundamentals.mjs tests/aws-visual-browser.mjs`. Para reproduzir a guarda do fluxo compacto a 320 px, execute `node --test --test-name-pattern="Fundamentos abrem em caminhos" tests/practice-browser.mjs`. Para regressão, use `npm test` e `node --test tests/aws-visual-browser.mjs tests/aws-visual-v4-browser.mjs`.
3. No modo de demonstração, abra a ficha Amazon VPC e, em Arquitetura e fluxo, siga o link para o balanceador. Confira os cinco passos do fluxo compacto antes de abrir **Ver a arquitetura em duas zonas (Multi-AZ)**. Destaque uma etapa com o teclado e compare os três destinos. Em Segurança de redes, acompanhe o retorno à porta 53000 nas duas listas de saída.
4. Alterne foco pelo teclado e toque nos resumos. Em 320 × 844, use fonte padrão de 32 px e confira o estilo computado da raiz após navegar. Para zoom real, use uma janela de 1280 px a 400% no Chromium e confirme 320 px CSS. Nos dois últimos perfis, o tema Sistema resolve para escuro e claro, respectivamente.

## Leitura das medições

[Resultados por bloco e perfil](medidas.json). O zoom foi aplicado pela API de zoom da aba. A imagem de texto ampliado mostra uma janela do conteúdo, pois os blocos abertos podem exceder várias telas. O roteiro mediu o bloco inteiro com os detalhes novos abertos. O campo `visible` nos controles corresponde a `:focus-visible`, que pode estar inativo após toque.

Os 12 casos ficaram sem rolagem horizontal da página, palavras detectadas em linhas diferentes, texto fora da janela na horizontal ou ícones quebrados. Menor contraste medido no texto HTML de 5,26 para 1. A medição de contraste usa cores computadas e não inclui o interior dos SVGs. Os excedentes internos registrados são o recuo de 15 px do diagrama para usar as margens da tela e os cabeçalhos visualmente ocultos da tabela existente, cujos rótulos aparecem em cada linha no celular.

Esta é evidência local do desenvolvimento. A curadoria de conteúdo e a certificação de UX, incluindo tecnologias assistivas, ficam com #299 e #300.

[Matriz das 11 aulas e 85 slides](../../niv1-matriz.md)
