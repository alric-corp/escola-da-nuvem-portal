# Evidências · #96 · Os seis pilares do AWS Well-Architected

As capturas usam o modo demonstração com dados fictícios (`DEMO101`), num servidor estático local. Não há chamada à API, login real nem dados de alunos. O script `medir.mjs` gera as capturas, a árvore de acessibilidade de um cenário e o arquivo `medicoes.json`:

```sh
python3 scripts/build_frontend.py
node docs/evidence/clf-well-architected-96/medir.mjs --dist frontend/dist --out docs/evidence/clf-well-architected-96 --capture
```

## Variantes

As seis variantes combinam largura, tema, toque e tamanho de texto: 1440 px Claro e Escuro, 390 px com toque Claro e Escuro, e 320 px com texto a 200% Claro e Escuro. O texto a 200% vem do tamanho de fonte do Chromium (`Page.setFontSizes`), e o toque é emulado.

Em cada variante, as capturas são:
- `<variante>-diagrama.jpg`: os seis blocos, os cartões dos pilares e os três pares que se confundem;
- `<variante>-cenario.jpg`: o cenário 1, verificado depois da escolha errada (Reliability), por toque a 390 px e por clique nas demais.

`arvore-acessibilidade-cenario.txt` traz a árvore de acessibilidade do Chromium (Playwright `ariaSnapshot`) do cenário 1 a 390 px com toque, depois da verificação. Ela mostra o grupo, os rádios, o botão, o parágrafo da região de anúncio com o veredito e a caixa `status`. A árvore só apoia a leitura da estrutura e **não substitui o teste com leitor de tela**, que é da Codex OP 1 na #96.

## O que `medicoes.json` registra

Para cada variante:
- **Diagrama:** blocos na ordem oficial, blocos por linha, blocos com o nome abaixo do ícone, menor bloco (altura e largura), cartões, pares e palavras partidas.
- **Teclado e foco:** a ordem do Tab nos blocos comparada à ordem visual, o contorno de foco e o elemento que recebe o foco depois de Enter no bloco Segurança.
- **Cenários:** quantidade, regiões `role="status"`, retornos vazios antes da tentativa, resposta ausente do HTML inicial, menores alvos das opções e dos botões, o cenário 1 por toque ou clique, e o cenário 2 só pelo teclado (Espaço no botão sem escolha; Espaço numa opção, seta, Tab até o botão e Enter).
- **Retornos:** os 18 estados (seis cenários, três opções cada), com as palavras partidas do parágrafo da resposta e da lista das outras opções. Para cada palavra partida, a largura dela numa linha só e a largura da coluna.
- Rolagem lateral da página e erros de página.

## Resultado

Resultado da execução: `OK: 6 variantes, 18 retornos cada, sem rolagem lateral nem erros. Palavras do retorno mais largas que a coluna: lista das outras opções: Confiabilidade, automatizadas,, recomendação, confiabilidade, sustentabilidade,; parágrafo da resposta: Sustentabilidade:.`

- **Rolagem lateral:** nenhuma, antes e depois dos retornos, nas seis variantes. Nenhum erro de página.
- **Arranjo dos blocos:** a 1440 px, duas linhas de três, com o nome abaixo do ícone; a 390 px, três linhas de dois, também com o nome abaixo do ícone; a 320 px com texto a 200%, um bloco por linha, com o nome ao lado do ícone só em Segurança e abaixo dele nos outros cinco.
- **Palavras partidas:** nenhuma no diagrama, no texto dos cenários e nas opções, nas seis variantes. Nos retornos, nenhuma a 1440 e a 390 px. A 320 px com texto a 200%, nos dois temas, todas as palavras partidas são mais largas que a coluna que as contém:
  - na lista das outras opções (coluna de 194 px): `Confiabilidade` (204 px), `automatizadas,` (215 px), `recomendação` (212 px), `confiabilidade` (199 px) e `sustentabilidade,` (241 px);
  - no parágrafo da resposta (coluna de 221 px): `Sustentabilidade:` (244 px), no cenário 6. A explicação passou a começar pelo nome do pilar em português, e esse nome não cabe numa linha dessa coluna.
- **Alvos:** menor bloco com 88 px de altura a 1440 px, 106 px a 390 px e 93 px a 320 px com texto a 200%. Opções com pelo menos 44 px (55 px a 320 px com texto a 200%) e botões com pelo menos 44 px (51 px a 390 px e 74 px a 320 px com texto a 200%).
- **Teclado e foco:** nas seis variantes, o Tab percorre os blocos na ordem visual, com contorno de foco de 3 px sólido e deslocamento de 3 px. Enter no bloco Segurança leva o foco ao título do cartão de Segurança.
- **Cenários:** seis cenários, seis regiões `role="status"`, todas vazias antes da tentativa, e nenhuma resposta no HTML inicial. A escolha errada no cenário 1, por toque ou clique, dá "Ainda não". No cenário 2, Espaço no botão sem escolha pede uma escolha; Espaço, seta e Tab levam a Operational excellence e ao botão, Enter dá o retorno com "Sua escolha", e o foco fica no botão.
- **Região de anúncio (corretivo do FAIL do Orca):** cada cenário já carrega uma região vazia, fora da tela, com `aria-live="polite"` e `aria-atomic="true"`, que recebe só o veredito a cada verificação. A caixa visível mantém o papel `status`, com `aria-live="off"`. Depois do corretivo, uma nova execução do script deu as 12 capturas e o `medicoes.json` byte a byte iguais aos anteriores. Só a árvore de acessibilidade mudou: ela ganhou o parágrafo do anúncio.

## Limites

- Chromium headless, sem leitor de tela nem aparelho real.
- A 320 px com texto a 200%, o botão "Verificar resposta" chega à borda direita do cartão do cenário, como na captura dos 7 Rs em `docs/evidence/clf-migration-7rs/`. O cartão e o botão são compartilhados com os outros fundamentos e não mudam neste PR. A página não rola para o lado.
