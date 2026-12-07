# 7 Rs de migração: diagrama, cenários de decisão e Comparador (#93)

Capturas no Chromium, no modo demonstração, do fundamento `clf-c02/fundamentos/estrategias-de-migracao` e da comparação `clf-c02/comparador/estrategias-de-migracao`. As imagens recortam a área de conteúdo, sem a barra que mostra a turma e a conta sintéticas.

| Cenário | Diagrama | Cenários, após uma tentativa certa e uma errada | Comparador | Rolagem horizontal |
| --- | --- | --- | --- | --- |
| Desktop, 1440 px, Claro | [imagem](desktop-1440-claro-diagrama.jpg) | [imagem](desktop-1440-claro-cenarios.jpg) | [imagem](desktop-1440-claro-comparador.jpg) | não |
| Desktop, 1440 px, Escuro | [imagem](desktop-1440-escuro-diagrama.jpg) | [imagem](desktop-1440-escuro-cenarios.jpg) | [imagem](desktop-1440-escuro-comparador.jpg) | não |
| Celular, 390 px, Claro | [imagem](celular-390-claro-diagrama.jpg) | [imagem](celular-390-claro-cenarios.jpg) | [imagem](celular-390-claro-comparador.jpg) | não |
| Celular, 390 px, Escuro | [imagem](celular-390-escuro-diagrama.jpg) | [imagem](celular-390-escuro-cenarios.jpg) | [imagem](celular-390-escuro-comparador.jpg) | não |
| Celular, 320 px, texto a 200%, Escuro | [imagem](celular-320-texto-200-escuro-diagrama.jpg) | [imagem](celular-320-texto-200-escuro-cenarios.jpg) | [imagem](celular-320-texto-200-escuro-comparador.jpg) | não |

Medições em [medicoes.json](medicoes.json), para cada cenário:

- **Diagrama:** os três grupos de decisão, com 2, 2 e 3 estratégias, e os sete cartões, cada um com exemplo, o que muda e o que se preserva.
- **Texto:** nenhuma palavra cortada pela borda do bloco e nenhuma palavra partida entre linhas nos blocos, cartões, pares, cenários e opções do Comparador. A quebra logo após um hífen da própria palavra, como em "Re-architect", é a quebra tipográfica normal e não conta como partida.
- **Cenários:** nenhum texto de retorno antes da tentativa. Depois dela, uma resposta certa (clique) e uma errada (teclado) com o retorno correspondente, e sem rolagem horizontal.
- **Comparador:** as sete estratégias selecionáveis, sem rolagem horizontal.
- **Fonte:** a fonte raiz de 32 px a 200% continua aplicada depois das capturas.

O diagrama e os cenários são HTML. O texto acompanha o zoom, e o leitor de tela lê grupos, estratégias, opções e o retorno, que fica numa região `role="status"`. A tabela "Como distinguir os 7 Rs" continua logo abaixo do diagrama como alternativa textual.

Antes desta entrega, a 320 px com texto a 200%, os nomes "Replatform" e "Refactor" já eram partidos no seletor do Comparador. Agora o nome desce inteiro para a linha de baixo do ícone.

Para reproduzir, a partir de um checkout compilado:

```sh
node docs/evidence/clf-migration-7rs/medir.mjs --dist frontend/dist --out /tmp/clf-migration-7rs
```
