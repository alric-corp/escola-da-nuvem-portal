# Primeiro acesso do estudante · N29

Recorte da [#230](https://github.com/alric-corp/escola-da-nuvem-portal/issues/230) sobre `main@c9aba186f03b46c603ab4fbc08fd9efac517b3dc`. A OP 6 autorizou [o bloco de onboarding](https://github.com/alric-corp/escola-da-nuvem-portal/issues/230#issuecomment-8178989307) e [o erro de consulta do aluno com seletor vazio](https://github.com/alric-corp/escola-da-nuvem-portal/issues/230#issuecomment-8179052188). A Jornada da [#364](https://github.com/alric-corp/escola-da-nuvem-portal/pull/364) continua responsável pela escolha da atividade.

## O que mudou

- **Sem turma**, o botão “Começar minha preparação” ocupa a largura do cabeçalho no celular. O link da Biblioteca fica logo abaixo. Em 320 × 720 com texto padrão, o topo do botão passou de 307 para 284 px. Com 64 caracteres antes do @, passou de 482 para 458 px. As duas ações cabem acima da barra inferior.
- **Texto a 200%**, a saudação exibe o nome completo. Em 320 px, o título acadêmico tinha 250 px úteis para uma palavra com cerca de 310 px. O ajuste do espaço interno e do tamanho do título deixa 264 px para “Acompanhamento” em fonte de 30 px. A palavra ocupa uma linha, e “acadêmico” ocupa a seguinte.
- **Falha na consulta de turmas**, o alerta mantém “Tentar novamente” e sai a indicação indevida de “Sem turma”. O seletor volta após a resposta. Em 320 × 720 a 200%, o fim do botão passou de 564 para 537 px, com a barra em 555 px. O código da turma permanece visível se o relatório falhar após a identificação da turma.
- **Com turma**, “Ver minhas atividades” continua no resumo do aluno. Quem retorna a um exame entra pela preparação e encontra “Retomar simulado” na Jornada. O teste aciona esse link até a questão.

## Posição depois da mudança

Coordenadas verticais em pixels CSS no tema claro. Cada célula indica topo–fim da ação na abertura do estado. Os valores entre parênteses são os pixels adicionais necessários para exibir o botão inteiro. O limite é o início da barra fixa ou o fim da janela. As medições em [antes.json](antes.json) e [depois.json](depois.json) incluem os dois temas, as duas etapas de carregamento e a posição após Tab.

| Perfil e ação | 320 × 720 | 390 × 844 | 1440 × 900 | 320 a 200% | 390 a 200% | 1440 a 200% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Limite inferior | 659 | 783 | 900 | 555 | 679 | 900 |
| Sem turma · começar | 284–331 | 266–313 | 105–149 | 308–411 | 230–333 | 433–514 |
| Com turma · atividades | 375–422 | 313–360 | 273–320 | 1018–1194 (+639) | 711–845 (+166) | 627–719 |
| Nome de 38 caracteres · começar | 425–472 | 353–400 | 105–149 | 502–605 (+51) | 449–552 | 607–688 |
| Nome de 64 caracteres · começar | 458–505 | 407–454 | 139–183 | 551–655 (+100) | 536–640 | 718–799 |
| Nome de 64 caracteres · após Tab | 458–505 | 407–454 | 139–183 | 225–329 | 536–640 | 718–799 |
| Matrícula e relatório em consulta | — | — | — | — | — | — |
| Erro de rede · tentar novamente | 274–321 | 256–303 | 176–220 | 434–537 | 344–410 | 353–430 |
| Retorno · começar | 284–331 | 266–313 | 105–149 | 308–411 | 230–333 | 433–514 |
| Jornada · retomar simulado | 400–444 | 371–415 | 224–268 | 784–902 (+348) | 686–762 (+83) | 269–350 |

## Limites observados

Em 320 × 720 a 200%, ler o nome inteiro exige mais espaço que o antigo limite de duas linhas. Para exibir o botão inteiro, a rolagem adicional passa de 21 para 51 px com 38 caracteres e de 61 para 100 px com 64. Neste último caso a página já rolou 68 px para mostrar o título focado. O botão fica abaixo da área útil. A rolagem vertical ou um Tab o traz inteiro para a tela. O painel com turma e a Jornada também exigem rolagem com fonte ampliada no celular.

Na consulta inicial de matrícula (`consulta`), a página pública de login ainda aparece. Ela mede 464 px de largura com texto a 200% em 320 e 390 px, antes e depois. Ainda não há ação de estudo nessa fase. Quando a turma já foi identificada e o relatório está chegando (`carregando`), aparece “Carregando sua turma…”. Nas 116 outras medições de cada versão, nenhuma tela excedeu a largura da janela.

A falha de rede simulada mantém o detalhe técnico “Failed to fetch” no alerta. A nova tentativa do relatório retorna ao painel, mas a restauração do foco depois dessa ação continua fora deste ajuste. A página pública, as mensagens e o gerenciamento de foco em `app.js` ficaram fora da reserva. Permanecem abertos os limites de foco e de visibilidade extrema da [#230](https://github.com/alric-corp/escola-da-nuvem-portal/issues/230#issuecomment-8099713419).

## Capturas

| Perfil · largura, texto e tema | Base | Proposta |
| --- | --- | --- |
| Sem turma · 1440 px, 100%, claro | [Antes](antes-sem-1440-100-claro.png) | [Depois](depois-sem-1440-100-claro.png) |
| Sem turma · 1440 px, 200%, escuro | [Antes](antes-sem-1440-200-escuro.png) | [Depois](depois-sem-1440-200-escuro.png) |
| Sem turma · 320 px, 100%, claro | [Antes](antes-sem-320-100-claro.png) | [Depois](depois-sem-320-100-claro.png) |
| Sem turma · 320 px, 200%, claro | [Antes](antes-sem-320-200-claro.png) | [Depois](depois-sem-320-200-claro.png) |
| Sem turma · 390 px, 100%, escuro | [Antes](antes-sem-390-100-escuro.png) | [Depois](depois-sem-390-100-escuro.png) |
| Nome de 64 caracteres · 320 px, 100%, claro | [Antes](antes-longo-320-100-claro.png) | [Depois](depois-longo-320-100-claro.png) |
| Nome de 64 caracteres · 320 px, 200%, escuro | [Antes](antes-longo-320-200-escuro.png) | [Depois](depois-longo-320-200-escuro.png) |
| Nome longo após Tab · 320 px, 200%, escuro | [Antes](antes-tab-320-200-escuro.png) | [Depois](depois-tab-320-200-escuro.png) |
| Título acadêmico após rolagem · 320 px, 200%, claro | [Antes](antes-academico-320-200-claro.png) | [Depois](depois-academico-320-200-claro.png) |
| Título acadêmico após rolagem · 390 px, 200%, escuro | [Antes](antes-academico-390-200-escuro.png) | [Depois](depois-academico-390-200-escuro.png) |
| Falha na consulta · 1440 px, 200%, claro | [Antes](antes-erro-1440-200-claro.png) | [Depois](depois-erro-1440-200-claro.png) |
| Falha na consulta · 320 px, 200%, claro | [Antes](antes-erro-320-200-claro.png) | [Depois](depois-erro-320-200-claro.png) |
| Falha na consulta · 390 px, 100%, escuro | [Antes](antes-erro-390-100-escuro.png) | [Depois](depois-erro-390-100-escuro.png) |
| Com turma · 320 px, 100%, claro | [Antes](antes-turma-320-100-claro.png) | [Depois](depois-turma-320-100-claro.png) |
| Consulta de matrícula · 320 px, 200%, escuro | [Antes](antes-consulta-320-200-escuro.png) | [Depois](depois-consulta-320-200-escuro.png) |
| Carregamento do relatório · 390 px, 200%, claro | [Antes](antes-carregando-390-200-claro.png) | [Depois](depois-carregando-390-200-claro.png) |
| Retomada na Jornada · 390 px, 100%, claro | [Antes](antes-retomar-390-100-claro.png) | [Depois](depois-retomar-390-100-claro.png) |

## Reprodução

Chromium 153.0.8010.12 com Playwright. Dados sintéticos locais, movimento reduzido, tamanho de fonte ajustado pelo CDP e toque emulado nas larguras móveis. Não houve teste com alunos reais, aparelho físico ou leitor de tela.

O [coletor](medir.mjs) mede cada ação antes de interagir, após as fontes e dois quadros. Para `visivel`, exige a caixa inteira acima da barra e testa o centro e quatro pontos internos com `elementFromPoint`. O campo `rolar` arredonda para cima a distância além do limite, antes de arredondar as coordenadas. O campo `linhasPalavra` conta os retângulos do trecho “Acompanhamento”. A captura do título acadêmico usa rolagem até o centro. A linha `tab` usa a tecla a partir da saudação.

Na raiz da branch, com as dependências e o Chromium do Playwright instalados, execute em uma pasta temporária para a base e os resultados.

```sh
base=c9aba186f03b46c603ab4fbc08fd9efac517b3dc
tmp=$(mktemp -d)
git archive "$base" frontend scripts | tar -x -C "$tmp"
(cd "$tmp" && python3 scripts/build_frontend.py)
npm run build
npm run test:browser:check
node --test tests/onboarding-sem-turma-browser.mjs
node docs/evidence/onboarding-n29/medir.mjs antes "$tmp/frontend/dist" "$tmp/medidas"
node docs/evidence/onboarding-n29/medir.mjs depois frontend/dist "$tmp/medidas"
```
