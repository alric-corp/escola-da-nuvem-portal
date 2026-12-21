# Redes e infraestrutura · onda B

Base `7b439d3b1009bc244d165a9a0757d2470231356e` · Chromium local · 20/12/2026. Dados de demonstração, sem login real, serviços externos ou operações AWS. Os recortes mostram a seção anterior e, em seguida, o conteúdo aberto de cada exemplo na mesma rota.

| Exemplo | Antes em 1440 | Depois em 1440 | Antes em 390 | Depois em 390 | 320 com texto a 200% | Zoom 400% |
| --- | --- | --- | --- | --- | --- | --- |
| #296 · IP e interface | [Claro](antes-conectividade-e-dns-1440-claro.jpg) | [Claro](296-1440-claro.jpg) | [Escuro](antes-conectividade-e-dns-390-escuro.jpg) | [Escuro](296-390-escuro.jpg) | [Janela](296-320-fonte200.jpg) | [Seção](296-zoom400.jpg) |
| #297 · Configuração inicial | [Claro](antes-vpc-e-rotas-1440-claro.jpg) | [Claro](297-1440-claro.jpg) | [Escuro](antes-vpc-e-rotas-390-escuro.jpg) | [Escuro](297-390-escuro.jpg) | [Janela](297-320-fonte200.jpg) | [Seção](297-zoom400.jpg) |
| #298 · Prefixos e reservas | [Claro](antes-vpc-e-rotas-1440-claro.jpg) | [Claro](298-1440-claro.jpg) | [Escuro](antes-vpc-e-rotas-390-escuro.jpg) | [Escuro](298-390-escuro.jpg) | [Janela](298-320-fonte200.jpg) | [Seção](298-zoom400.jpg) |

## Como verificar

1. Execute `npm ci`, `npm run build` e `npm run test:browser:check`. As novas regressões usam os arquivos que já integram as suítes.
2. Execute `node --test --test-name-pattern=NIV1 tests/aws-fundamentals.mjs tests/aws-visual-browser.mjs`. Para regressão, use `npm test` e `node --test tests/aws-visual-browser.mjs tests/aws-visual-v4-browser.mjs`.
3. No modo de demonstração, abra o fundamento DNS e conectividade e expanda a comparação entre A e AAAA. Em VPC, sub-redes e rotas, abra os dois exemplos complementares e confira as faixas e os endereços reservados.
4. Alterne foco pelo teclado e toque nos resumos. Em 320 × 844, use fonte padrão de 32 px e confira o estilo computado da raiz após navegar. Para zoom real, use uma janela de 1280 px a 400% no Chromium e confirme 320 px CSS. Nos dois últimos perfis, o tema Sistema resolve para escuro e claro, respectivamente.

## Leitura das medições

[Resultados por bloco e perfil](medidas.json). O zoom foi aplicado pela API de zoom da aba. A imagem de texto ampliado mostra uma janela do conteúdo, pois os blocos abertos podem exceder várias telas. O roteiro mediu o bloco inteiro com os detalhes novos abertos. O campo `visible` nos controles corresponde a `:focus-visible`, que pode estar inativo após toque.

Os 12 casos ficaram sem rolagem horizontal da página, palavras detectadas em linhas diferentes, texto fora da janela na horizontal ou ícones quebrados. Menor contraste medido no texto HTML de 5,25 para 1. A medição de contraste usa cores computadas e não inclui o interior dos SVGs.

Esta é evidência local do desenvolvimento. A curadoria de conteúdo e a certificação de UX, incluindo tecnologias assistivas, ficam com #299 e #300.

Fontes complementares da AWS sobre [IPv4 e IPv6](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-ip-addressing.html), [Elastic IP](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/elastic-ip-addresses-eip.html), [custos](https://aws.amazon.com/vpc/pricing/), [VPC padrão](https://docs.aws.amazon.com/vpc/latest/userguide/default-vpc-components.html) e [reservas de endereços](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html).
