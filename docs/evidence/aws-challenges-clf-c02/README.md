# Evidências dos desafios AWS · CLF-C02

Capturas do build estático com dados fictícios em Chromium. O desktop usa viewport de 1440 × 1050. O celular usa viewport de 390 × 844 e eventos de toque. As imagens das áreas e dos resultados podem ser mais altas que a janela para mostrar todas as posições e explicações.

| Estado | Armazenamento · desktop claro | Armazenamento · celular escuro | Integração · desktop claro | Integração · celular escuro |
| --- | --- | --- | --- | --- |
| Área vazia | [Ver](armazenamento-01-vazia-desktop-light.jpg) | [Ver](armazenamento-01-vazia-mobile-dark.jpg) | [Ver](integracao-01-vazia-desktop-light.jpg) | [Ver](integracao-01-vazia-mobile-dark.jpg) |
| Posicionamento em andamento | [Ver](armazenamento-02-posicionando-desktop-light.jpg) | [Ver](armazenamento-02-posicionando-mobile-dark.jpg) | [Ver](integracao-02-posicionando-desktop-light.jpg) | [Ver](integracao-02-posicionando-mobile-dark.jpg) |
| Solução preenchida | [Ver](armazenamento-03-preenchida-desktop-light.jpg) | [Ver](armazenamento-03-preenchida-mobile-dark.jpg) | [Ver](integracao-03-preenchida-desktop-light.jpg) | [Ver](integracao-03-preenchida-mobile-dark.jpg) |
| Validação com requisitos pendentes | [Ver](armazenamento-04-validacao-incorreta-desktop-light.jpg) | [Ver](armazenamento-04-validacao-incorreta-mobile-dark.jpg) | [Ver](integracao-04-validacao-incorreta-desktop-light.jpg) | [Ver](integracao-04-validacao-incorreta-mobile-dark.jpg) |
| Validação com todos os requisitos atendidos | [Ver](armazenamento-05-validacao-correta-desktop-light.jpg) | [Ver](armazenamento-05-validacao-correta-mobile-dark.jpg) | [Ver](integracao-05-validacao-correta-desktop-light.jpg) | [Ver](integracao-05-validacao-correta-mobile-dark.jpg) |

| Tela | Desktop claro | Desktop escuro | Celular claro | Celular escuro |
| --- | --- | --- | --- | --- |
| Catálogo | [Ver](catalogo-desktop-light.jpg) | [Ver](catalogo-desktop-dark.jpg) | [Ver](catalogo-mobile-light.jpg) | [Ver](catalogo-mobile-dark.jpg) |
| Área de armazenamento | [Ver](armazenamento-01-vazia-desktop-light.jpg) | [Ver](armazenamento-01-vazia-desktop-dark.jpg) | [Ver](armazenamento-01-vazia-mobile-light.jpg) | [Ver](armazenamento-01-vazia-mobile-dark.jpg) |
| Área de integração | [Ver](integracao-01-vazia-desktop-light.jpg) | [Ver](integracao-01-vazia-desktop-dark.jpg) | [Ver](integracao-01-vazia-mobile-light.jpg) | [Ver](integracao-01-vazia-mobile-dark.jpg) |

A 320 px, as capturas usam texto a 200%, tema Sistema e preferência por movimento reduzido. [Armazenamento](armazenamento-320-texto200-system.jpg) · [Integração](integracao-320-texto200-system.jpg).

## Reproduzir

O teste cobre o caminho por teclado, clique e toque, a lista, o arrasto, a troca e remoção de peças, as duas alternativas editoriais, a persistência local e a ocultação de sugestões durante exames. Use um arquivo local do axe-core para repetir a verificação sem adicionar dependência ao portal. A auditoria foi executada com axe-core 4.14.1 nos temas claro e escuro.

```sh
npm run build
AWS_CHALLENGES_AXE=/caminho/para/axe.min.js \
AWS_CHALLENGES_EVIDENCE=docs/evidence/aws-challenges-clf-c02 \
node --test tests/aws-challenges-browser.mjs
```
