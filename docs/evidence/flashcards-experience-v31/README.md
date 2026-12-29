# Flashcards Experience V3.1

Evidência de autoria da [#357](https://github.com/alric-corp/escola-da-nuvem-portal/issues/357) para revisão independente. A comparação usa a base `2c4e1b61fcf7a30f45a29d4477ac6dedddeda870`, já com as duas expansões editoriais. O [parecer complementar da #350](https://github.com/alric-corp/escola-da-nuvem-portal/issues/350#issuecomment-8132533424) examinou a V3 anterior às expansões.

## Matriz do parecer

| Achado | O que mudou | Evidência para conferir |
| --- | --- | --- |
| P2-UX-01 | O tamanho limita a fila inteira. A prévia explica quando o ritmo limita os novos e oferece Livre. Com 50 vagas e zero revisões, Regular oferece 10 e Livre oferece 50 se houver cartões suficientes. | [Regular com 50 vagas](depois-regular50-768-100-claro.jpg) · [várias revisões e uma atrasada](../../../tests/aws-flashcards-browser.mjs#L786) · [ritmos e catálogo quase esgotado](../../../tests/aws-flashcards-browser.mjs#L902) |
| P2-UX-02 | **Explorar todos os cartões · Livre** abre a busca sem filtros antigos. O retorno à revisão diária fica no topo do modo filtrado. Domínio, categoria e dificuldades ficam junto da oferta. | [Domínio](depois-dominio-390-100-claro.jpg) · [toque, teclado e limpeza da busca](../../../tests/aws-flashcards-browser.mjs#L902) |
| P2-UX-03 | A pausa indica fila inicial e saldo. Regular e 20 após F5 ficam em **Configurar a próxima sessão**. Retomar preserva a pergunta e a fila completa. | [Pausa com 49 de 50 restantes](depois-pausa-390-100-sistema.jpg) · [comparação do estado salvo antes e depois da recarga](medir.mjs#L113) |
| P2-UX-04 | O painel e o resumo reconhecem a origem. A Jornada recupera filtro, foco e posição. O desafio validado recupera o resultado, inclusive com várias referências. Serviços e Fundamentos recuperam o convite. O Comparador mantém os participantes e foca o título. | [Jornada, fichas e Comparador](../../../tests/aws-flashcards-browser.mjs#L1693) · [Desafio, troca de conta, exame e histórico](../../../tests/aws-flashcards-browser.mjs#L1759) · [sem Navigation API e volta nativa](../../../tests/aws-flashcards-browser.mjs#L1825) |
| P3-UX-01 | O total do catálogo, os nunca avaliados e as revisões conhecidas aparecem junto do título. Há um único convite ao tutorial no primeiro acesso. | [Antes em 390 px](antes-inicio-390-100-claro.jpg) · [depois](depois-inicio-390-100-claro.jpg) · [visibilidade e convites](medir.mjs#L92) |
| P3-UX-02 | **Disponíveis** identifica revisões cujo prazo chegou. A pendência de sincronização tem aviso próprio. A cobertura por domínio fica no progresso recolhido. O resumo separa avaliações de reapresentações e permite continuar. | [Cobertura](depois-progresso-1440-100-claro.jpg) · [resumo](depois-resumo-390-100-escuro.jpg) · [pendência e conflito](../../../tests/learning-sync-flashcards-browser.mjs#L270) · [reaprendizagem](../../../tests/aws-flashcards-browser.mjs#L1383) |

## Comparação visual

| Estado e perfil | Base | V3.1 |
| --- | --- | --- |
| Primeiro acesso · 390 × 844 · Claro | [Antes](antes-inicio-390-100-claro.jpg) | [Depois](depois-inicio-390-100-claro.jpg) |
| Primeiro acesso · 320 × 844 · 200% · Escuro | [Antes](antes-inicio-320-200-escuro.jpg) | [Depois](depois-inicio-320-200-escuro.jpg) |
| Primeiro acesso · 1440 × 900 · Sistema | [Antes](antes-inicio-1440-100-sistema.jpg) | [Depois](depois-inicio-1440-100-sistema.jpg) |
| Regular com 50 vagas · 768 × 844 · Claro | [Antes](antes-regular50-768-100-claro.jpg) | [Depois](depois-regular50-768-100-claro.jpg) |
| Domínio · 390 × 844 · Claro | [Antes](antes-dominio-390-100-claro.jpg) | [Depois](depois-dominio-390-100-claro.jpg) |
| Pausa após F5 · 390 × 844 · Sistema | [Antes](antes-pausa-390-100-sistema.jpg) | [Depois](depois-pausa-390-100-sistema.jpg) |
| Resumo · 390 × 844 · Escuro | [Antes](antes-resumo-390-100-escuro.jpg) | [Depois](depois-resumo-390-100-escuro.jpg) |
| Progresso expandido · 1440 × 900 · Claro | [Antes](antes-progresso-1440-100-claro.jpg) | [Depois](depois-progresso-1440-100-claro.jpg) |

Os relatórios [da base](medicoes-antes.json) e [da V3.1](medicoes-depois.json) registram o Chromium, os hashes dos arquivos servidos e os 24 perfis por versão. Em cada largura, o teste combina Claro, Escuro e Sistema (preferência escura do sistema) com fonte raiz de 16 e 32 px. O navegador usa movimento reduzido, toque em 320 e 390 px e teclado na avaliação. Cada perfil passa pelos sete estados do relatório, incluindo Livre com 50 vagas.

| Medida | Base | V3.1 |
| --- | ---: | ---: |
| Total do catálogo visível sem rolar, considerando a barra fixa | 0 de 24 | 24 de 24 |
| Borda inferior do total em 390 × 844, Claro, 100% | 971 px | 269 px |
| Convites ao tutorial por primeiro acesso | 2 | 1 |
| Ação de início visível sem rolar a 100% | 12 de 12 | 12 de 12 |
| Topo da ação de início em 320 px, texto a 200% | 1.788 px | 1.755 px |
| Topo da ação de início em 390 px, texto a 200% | 1.558 px | 1.463 px |
| Ação de início visível sem rolar a 200% | 0 de 12 | 0 de 12 |
| Estados com rolagem horizontal na página | 0 de 168 | 0 de 168 |
| Estados com uma única ação principal no conteúdo | 168 de 168 | 168 de 168 |

**Rolagem com texto ampliado.** A [medição da OP 3](https://github.com/alric-corp/escola-da-nuvem-portal/issues/357#issuecomment-8175593181) apontou o início em 1.981 px no candidato `c93b0a7` a 320 px. Manter os números ao lado dos rótulos e reduzir os espaços do painel recuperou 226 px. O teste compara o topo da ação com a base em 320 e 390 px a 200%, nos três temas, com o mesmo cabeçalho e a mesma conta sintética. Em 768 px, fora desse ajuste, a ação ficou 15 px abaixo da base a 100% e 13 px abaixo a 200%.

**Integridade editorial.** A comparação byte a byte dos arquivos gerados `deck.json` e `references.json` foi idêntica. Ambos os builds têm 339 cartões CLF-C02 com IDs distintos, distribuídos em 71, 91, 135 e 42 nos domínios 1 a 4. O teste com 274 cartões usa uma amostra temporária para conferir a leitura do catálogo carregado.

**Limites.** O teste sintético usa Chromium com chamadas interceptadas e uma conta fictícia. Ampliar o texto a 200% exige rolar para iniciar. Não houve ensaio em aparelho físico nem leitura manual com tecnologia assistiva. A fila sobrevive ao F5 pelo contrato existente. O contexto temporário de origem do desafio é descartado na recarga. A Jornada sem Navigation API usa a entrada padrão. A URL dos cartões, sozinha, não identifica um desafio. Com [agenda desconhecida](../../../tests/aws-flashcards-browser.mjs#L948), a prática não presume contagens. A [reconexão](../../../tests/learning-sync-flashcards-browser.mjs#L563) não antecipa avaliações.

## Reprodução local

Com as dependências do projeto e o Chromium do Playwright instalados, gere `frontend/dist` com `npm run build` em cada revisão. Execute o script da V3.1 com `BASE_DIST` apontando para o diretório gerado na base e `OUT` para um diretório de evidências fora do repositório. Execute `antes` primeiro para gerar as posições de referência usadas em `depois`.

```sh
npm run build
npm test
npm run test:browser:check
node docs/evidence/flashcards-experience-v31/medir.mjs antes "$BASE_DIST" "$OUT"
node docs/evidence/flashcards-experience-v31/medir.mjs depois frontend/dist "$OUT"
AWS_COMPARISON_SCREENSHOTS="$OUT/comparador" node --test --test-concurrency=2 \
  tests/aws-flashcards-browser.mjs tests/flashcards-tutorial-117-browser.mjs \
  tests/flashcards-focus-116-browser.mjs tests/learning-sync-flashcards-browser.mjs \
  tests/integrated-learning-flow-browser.mjs tests/aws-comparisons-browser.mjs \
  tests/interaction-press-render-browser.mjs tests/flashcards-legibility-v2-browser.mjs
```
