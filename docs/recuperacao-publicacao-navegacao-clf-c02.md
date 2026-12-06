# Recuperação da publicação da navegação CLF-C02

A recuperação parte da `main` em `8886298d73e844e1cc36fb3df75c2b02b264ef7a`, árvore `f83ddd40db7be6888a9b321e0b6a21ea86295310`. Essa árvore reúne as cinco animações, as verificações de empacotamento e a navegação por categorias com acesso a Desafios. [PR #56](https://github.com/alric-corp/escola-da-nuvem-portal/pull/56) · [PR #57](https://github.com/alric-corp/escola-da-nuvem-portal/pull/57) · [PR #58](https://github.com/alric-corp/escola-da-nuvem-portal/pull/58)

O CI do #58 usou a base `23aa518bf163`. O #57 entrou primeiro e mudou o workflow de CI e os contratos de empacotamento. O deploy #63 recusou a árvore resultante e a release ativa permaneceu em `96d84eaf4cdd-da4913a650b6`, do deploy #62. A certificação da recuperação usa a base que já contém as três entregas. [Recusa do deploy #63](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/47702158158) · [Regra de aprovação](ci-pr-evidence.md)

## NAT Gateway a 320 px no tema Escuro

O roteiro usa o modo demo em Chromium, com 320 × 844 CSS px. A fonte padrão é ampliada de 16 para 32 px após chegar à ficha de VPC. A medição confirma o tema Escuro, a fonte computada e a largura de 320 px depois de abrir a demonstração. Uma seleção de texto por termo conta em quantas linhas cada palavra, endereço ou CIDR é desenhado.

| Visualização | Base integrada | Candidato |
| --- | --- | --- |
| Leitura estática, introdução, sete estados e sete etapas | 505 termos íntegros, largura útil de 240 px | Mesmo resultado, com regressão automatizada |
| Tabelas de rotas na simulação, etapas 1 e 4 | 49 fragmentações nas duas tabelas, com 182 px úteis por tabela | Zero fragmentações, com 214 px úteis por tabela e a mesma fonte de 28 px |
| Requisição de saída, etapa 3 | A rota local pública era destacada junto da rota padrão privada | Somente a rota padrão privada para o NAT é destacada nessa etapa |
| Retorno da resposta, etapa 6 | As duas rotas padrão de saída apareciam como usadas | O inspetor mostra o mapeamento para o destino privado, sem destacar as rotas de saída |

As tabelas se reorganizam por linha quando falta espaço. Cada campo mantém seu rótulo visível. Os cabeçalhos continuam associados às células para leitores de tela. A transição para a etapa 4 destaca também a rota padrão pública para o Internet Gateway. A leitura estática conserva sua lista estruturada. [Roteamento para NAT na AWS](https://docs.aws.amazon.com/vpc/latest/userguide/route-table-options.html#route-tables-nat) · [Tabela interativa antes](evidence/clf-integrated-release-recovery/nat-interativo-antes.png) · [Tabela interativa depois](evidence/clf-integrated-release-recovery/nat-interativo-depois.png) · [Leitura estática](evidence/clf-integrated-release-recovery/nat-estatico.png)

A 320 px e 200%, acionar **Reiniciar** nos controles do cenário pode deixar parte do botão acima do visor. A revisão independente registrou esse comportamento na base. O teste de recuperação cobre a legibilidade das tabelas, as rotas em destaque e o retorno à navegação da Biblioteca.

## Cobertura de integração

| Superfície | Regressões certificadas no CI |
| --- | --- |
| Navegação | Aluno, instrutor e administrador encontram os Desafios. As 19 categorias mostram os serviços do catálogo canônico. Busca global, A–Z, breadcrumbs, voltar, avançar e recarga preservam as rotas. [Desafios e papéis](../tests/aws-challenges-browser.mjs) · [Biblioteca](../tests/study-journey-browser.mjs) |
| Percurso e proteção de exame | Oito leituras e sete transições, entrada canônica, sincronização de leituras e supressão de sugestões durante exames. [Jornada](../tests/study-journey-browser.mjs) · [Sincronização da Jornada](../tests/learning-journey-browser.mjs) · [Exame e desafios](../tests/learning-practice-browser.mjs) |
| Animações e Desafios | Cinco experiências, montagem sob demanda, movimento reduzido, teclado, mouse e toque. O cenário conjunto entra em VPC pela categoria de Redes, confere as visualizações do NAT e abre os dois Desafios pelo menu compacto. [Animações](../tests/aws-animations-browser.mjs) · [Arrastar e soltar](../tests/aws-challenges-browser.mjs) |
| Pacotes Lambda | O job de Terraform gera os ZIPs de identidade e aprendizagem, confere a separação de módulos, executa o package guard e testa a exclusão de artefatos sintéticos com o provider `archive`. [Workflow](../.github/workflows/ci.yml) · [Regressão do pacote](../tests/integration/test_lambda_package.py) |

Reprodução do cenário conjunto a partir da raiz, com Chromium do Playwright instalado.

```sh
npm ci
npm run build
node --test --test-name-pattern='categoria, NAT e Desafios' tests/aws-animations-browser.mjs
```

## Certificação e ativação

Registre no PR os SHAs da base e do head, os pais e a árvore do checkout temporário do GitHub e os quatro resultados da mesma tentativa. A referência `refs/pull/<número>/merge` deve corresponder ao checkout registrado pelos quatro jobs. [Evidência de CI por PR](ci-pr-evidence.md)

Após a integração pelo Owner, mantenha a `main` estável até o deploy automático terminar. Confira a aprovação do gate, a ativação do ponteiro, a invalidação e a release servida pela raiz e por `/index.html`. Compare o manifesto ativo com o artefato da execução e registre o ID da release no PR. [Procedimento de release](../infra/FRONTEND-RELEASES.md)
