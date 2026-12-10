# Legibilidade das respostas dos Flashcards

Comparação da [issue #94](https://github.com/alric-corp/escola-da-nuvem-portal/issues/94) com a [base `d657132`](https://github.com/alric-corp/escola-da-nuvem-portal/commit/d657132a1a0597f7117026bf2ae8fecef3a65359). As capturas usam a mesma versão do Chromium, o tema Escuro, a mesma posição no início da resposta e uma sessão local de demonstração. A fonte raiz foi aferida em 32 px a cada revelação e após cada captura com texto a 200%.

| Cartão a 320 × 844 px e 200% | Ocorrências de palavras medidas | Fragmentações antes | Fragmentações depois | Capturas |
| --- | ---: | ---: | ---: | --- |
| Amazon EC2 | 16 | 3 | 0 | [Antes](ec2-320-antes.png) · [Depois](ec2-320-depois.png) |
| Rehost | 31 | 2 | 0 | [Antes](rehost-320-antes.png) · [Depois](rehost-320-depois.png) |
| Relocate | 25 | 1 | 0 | |
| Repurchase | 25 | 4 | 0 | |
| Replatform | 19 | 2 | 0 | |
| Refactor | 27 | 4 | 0 | |

A largura útil passou de 155 para 260,48 px nos seis cartões. Os tamanhos computados de 42 px para o título e 30 px para a explicação foram preservados. Após revelar com Enter, o foco fica no título. A página continuou com 320 px de largura.

No controle de 390 × 844 px, a largura útil do cartão EC2 permaneceu em 289 px a 100% e 225 px a 200%, com todas as palavras inteiras nos dois casos. [Controle a 200%](ec2-390-controle.png)

## Reprodução

```sh
npm ci
npx playwright install chromium
npm run build --silent
node --test tests/flashcards-legibility-v2-browser.mjs
```

Defina `FLASHCARD_LEGIBILITY_EVIDENCE` para gravar as medições e capturas em um diretório. O teste também roda no CI de navegador e usa o catálogo publicado no build local, com requisições externas bloqueadas.
