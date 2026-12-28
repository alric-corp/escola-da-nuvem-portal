# Flashcards V3 · Onda D2

A [#352](https://github.com/alric-corp/escola-da-nuvem-portal/issues/352) acrescenta 36 casos ao Domínio 2. Cada cartão pede uma decisão principal e explica o que muda entre serviços, camadas ou tipos de controle. O recorte segue as quatro tarefas do [guia CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html). As fontes primárias foram revisadas em 27/12/2026.

## Inventário da composição

A contagem compara a `main` `10d72cfedcd9eb6006d16a205f3fbcc2a32d0cb1`, que já contém a D1, com o mesmo catálogo acrescido dos 36 cartões D2. A matriz registra a cobertura por referência. [Matriz de Flashcards](../../matriz-flashcards-clf-c02.tsv)

| Recorte | Base com D1 | Com D1 e D2 | Delta |
| --- | ---: | ---: | ---: |
| Baralho | 303 | 339 | +36 |
| Domínio 1 | 71 | 71 | 0 |
| Domínio 2 | 55 | 91 | +36 |
| Domínio 3 | 135 | 135 | 0 |
| Domínio 4 | 42 | 42 | 0 |
| 2.1 · Responsabilidade compartilhada | 9 | 19 | +10 |
| 2.2 · Segurança, governança e conformidade | 14 | 22 | +8 |
| 2.3 · Gerenciamento de acesso | 12 | 24 | +12 |
| 2.4 · Componentes e recursos de segurança | 20 | 26 | +6 |
| Referências canônicas | 175 | 175 | 0 |
| Associações entre cartões e referências | 701 | 796 | +95 |

Dividi os 14 cartões de governança e segurança em oito para 2.2 e seis para 2.4. A base já tinha mais cartões em 2.4. O reforço de 2.2 cobre o uso das evidências e os limites de cada proteção. Em responsabilidade compartilhada, o cliente já era identificado como responsável pelo sistema convidado do EC2, pelo acesso aos dados no RDS e pela função de execução do Lambda. Os novos casos deslocam a pergunta para outras camadas e configurações. Em IAM, o portal para a equipe e a delegação por função já estavam cobertos. Os novos casos pedem como o acesso é avaliado, atribuído ou renovado.

## Decisões acrescentadas

| Tarefa | Cartão | O que o aluno precisa distinguir |
| --- | --- | --- |
| 2.1 | `d2-ec2-reparo-host-fisico` | Manutenção do equipamento físico pelo provedor e recuperação da carga pelo cliente. |
| 2.1 | `d2-ec2-manutencao-ami-propria` | Atualizar a imagem derivada e corrigir uma instância que já está em uso. |
| 2.1 | `d2-ec2-origens-grupo-seguranca` | Serviço de filtragem fornecido pela AWS e regras definidas pelo cliente. |
| 2.1 | `d2-rds-aplicacao-atualizacao-motor` | Aplicação da manutenção do motor no RDS e no banco instalado em EC2. |
| 2.1 | `d2-rds-retencao-backups-automaticos` | Cópias executadas pelo RDS e prazo de retenção escolhido pela equipe. |
| 2.1 | `d2-rds-prevencao-exclusao-instancia` | Configuração preventiva contra exclusão e recuperação por cópia. |
| 2.1 | `d2-lambda-sistema-plataforma` | Manutenção do sistema convidado em EC2 e da plataforma no Lambda. |
| 2.1 | `d2-lambda-biblioteca-pacote-cliente` | Componentes mantidos pelo serviço e bibliotecas incluídas no pacote do cliente. |
| 2.1 | `d2-lambda-migracao-runtime-suportado` | Correções na versão gerenciada e migração da aplicação para outra versão. |
| 2.1 | `d2-lambda-dados-registrados-aplicacao` | Destino gerenciado de logs e dados que a aplicação decide registrar. |
| 2.3 | `d2-raiz-acesso-de-rotina` | Tarefas restritas ao usuário-raiz e trabalho diário com menor privilégio. |
| 2.3 | `d2-mfa-senha-insuficiente` | Prova exigida no login e restrições às ações depois do login. |
| 2.3 | `d2-politica-anexada-bucket` | Política ligada ao recurso e política ligada a usuário, grupo ou função. |
| 2.3 | `d2-politica-gerenciada-pelo-cliente` | Regra reutilizável mantida pelo cliente, política gerenciada pela AWS e política em linha. |
| 2.3 | `d2-role-politica-de-confianca` | Quem pode assumir uma função e o que a sessão pode fazer. |
| 2.3 | `d2-identity-center-conjuntos` | Acesso pelo mesmo portal e tarefas permitidas por grupo e conta. |
| 2.3 | `d2-federacao-login-existente` | Login do diretório de origem e permissões para usar recursos AWS. |
| 2.3 | `d2-credencial-temporaria-expira` | Validade da sessão e permanência da atribuição de acesso. |
| 2.3 | `d2-segredo-referencia-na-aplicacao` | Referência ao segredo e cópia do valor no código ou em logs. |
| 2.3 | `d2-iam-negacao-explicita` | Concessão de uma política e efeito de uma negação explícita aplicável. |
| 2.3 | `d2-scp-escopo-conta-membro` | Escopo de SCP em contas-membro e conta de gerenciamento. |
| 2.3 | `d2-autorizacao-depois-do-login` | Identidade verificada e ação autorizada. |
| 2.2 | `d2-trilha-cloudtrail-retencao` | Histórico recente de eventos e trilha gravada com retenção escolhida. |
| 2.2 | `d2-evento-cloudtrail-destino-cloudwatch` | Serviço que gera o registro de auditoria e destino do registro. |
| 2.2 | `d2-config-agregador-contas` | Consulta agregada e configuração das regras nas contas de origem. |
| 2.2 | `d2-audit-manager-evidencia-controles` | Relatório do provedor e evidências reunidas em uma avaliação do cliente. |
| 2.2 | `d2-s3-criptografia-objetos-existentes` | Proteção de novas gravações e proteção dos objetos já existentes. |
| 2.2 | `d2-tls-dois-trechos` | Proteção em cada conexão de um fluxo com balanceador. |
| 2.2 | `d2-kms-autorizacao-leitura-s3` | Permissão de leitura no S3 e permissão para usar a chave KMS. |
| 2.2 | `d2-escopo-programa-conformidade` | Serviço no escopo de um programa e controles da própria carga. |
| 2.4 | `d2-inspector-imagem-ec2-antes-do-uso` | Varredura de imagem da própria conta e detecção de ameaças na atividade. |
| 2.4 | `d2-security-hub-cspm-controle` | Avaliação de postura e priorização de achados. |
| 2.4 | `d2-shield-resposta-especializada` | Acesso à equipe de resposta com Shield Advanced e proteção padrão contra DDoS. |
| 2.4 | `d2-firewall-manager-revisar-politica` | Sinalizar desvios em várias contas antes de ligar a correção automática. |
| 2.4 | `d2-trusted-advisor-cobertura-plano` | Ausência de avisos e alcance das verificações oferecidas pelo plano. |
| 2.4 | `d2-boletim-publico-seguranca` | Comunicado público de segurança e eventos possivelmente específicos da conta. |

O caso Audit Manager parte de uma avaliação em uso e explica a restrição de disponibilidade. A questão do Inspector especifica uma imagem elegível. O caso Shield explicita o plano de suporte para o acesso à equipe de resposta. [Disponibilidade do Audit Manager](https://docs.aws.amazon.com/audit-manager/latest/userguide/audit-manager-availability-change.html) · [Imagens elegíveis](https://docs.aws.amazon.com/inspector/latest/user/scanning-machine-images.html) · [Suporte a DDoS](https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/support.html)

Após o parecer da prévia, a questão sobre o Security Hub CSPM passou a explicitar que a capacidade avalia controles e registra ou atualiza achados. A questão de conformidade distingue a consulta à lista pública de serviços no escopo dos relatórios de auditoria no AWS Artifact. [Parecer pedagógico](https://github.com/alric-corp/escola-da-nuvem-portal/pull/353#pullrequestreview-6524139894) · [Achados de controles](https://docs.aws.amazon.com/securityhub/latest/userguide/controls-findings-create-update.html) · [Serviços no escopo](https://aws.amazon.com/compliance/services-in-scope/) · [AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html)

## Evidências da composição

- O build da base e o da composição produziram os mesmos 303 objetos de cartão e entradas de agenda, na mesma ordem. As 175 referências preservaram identificadores e destinos. O SHA-256 do `deck.json` de 339 cartões foi `90f06a65ec66da021e79bd0b169886e66f65e565e927991c66d1de36a2555ac6`.
- Build, OpenAPI, manifesto de 83 arquivos em três shards e 1.753 testes Node passaram. A prova de agenda conferiu 27 transições de intervalo, retomada de uma fila de 20 cartões e prática sem agendamento quando a leitura era desconhecida.
- Em Chromium, os 36 cartões, incluindo os dois ajustados no parecer, passaram em 72 verificações a 320 px e texto a 200% nos dois temas. Outros dez casos conferiram a contagem na Biblioteca, filtros, retomada, agenda ilegível, Jornada, guarda de exame e retorno à ficha do AWS WAF. A seleção WAF mantém os quatro IDs anteriores e inclui os casos sobre Shield Advanced e Firewall Manager. As provas usam contas sintéticas em loopback.

## Evidências da prévia

- A árvore local `2be6c460af5922442d1466f645a43a872081dad2` parte da base deste documento. A cópia adicionou `wave-d2.js` ao gerador, aplicou o décimo campo da tupla como data de revisão com a data anterior para as demais tuplas e regenerou a matriz nessa cópia. A documentação de contagem e os testes de inventário e recuperação também foram reconciliados apenas nesse snapshot. O SHA-256 de `deck.json` foi `404a18a044b6612699cc01e1c554f0bc68f71fd80006d7f2edcfdef10088f48e`.
- Comparei os 274 objetos anteriores e suas entradas de agenda campo a campo. As mudanças nas referências consistem no acréscimo das associações aos novos IDs. O build resolveu as referências canônicas e validou os IDs e perguntas. As 35 URLs primárias distintas responderam por HTTPS. Os novos cartões usam versão 1 e respostas de 7 a 12 palavras.
- Build, OpenAPI e 1.739/1.739 testes Node passaram nessa cópia com os snapshots reconciliados. A passagem inicial de 79 testes dirigidos também passou. [Cotejo dos testes comuns](https://github.com/alric-corp/escola-da-nuvem-portal/issues/352#issuecomment-8131657018)
- Os 36 cartões passaram por busca, pergunta e revelação pelo teclado em Claro e Escuro, com **72/72 casos** a 320 × 844 CSS px e fonte raiz a 32 px. A verificação confere texto integral, foco na resposta, ausência de rolagem horizontal da página e palavras inteiras na pergunta, resposta e explicação. Chromium sobre build local, com dados sintéticos e requisições externas abortadas. Leitores de tela reais e sessões com estudantes permanecem fora desta evidência. [Medição reproduzível](medir.mjs)

Para repetir a medição, rode o comando abaixo sobre um build que já inclua o D2. Use a trava `browser-heavy` e um diretório de saída externo à árvore.

```sh
node docs/evidence/flashcards-v3-d2/medir.mjs /caminho/da/worktree /tmp/evidencias-d2
```

| Tarefa | Claro | Escuro |
| --- | --- | --- |
| 2.1 · Bibliotecas do Lambda | [Imagem](d2-lambda-biblioteca-pacote-cliente-320-200-light.png) | [Imagem](d2-lambda-biblioteca-pacote-cliente-320-200-dark.png) |
| 2.2 · Proteção de objetos já gravados | [Imagem](d2-s3-criptografia-objetos-existentes-320-200-light.png) | [Imagem](d2-s3-criptografia-objetos-existentes-320-200-dark.png) |
| 2.3 · Sessão expirada | [Imagem](d2-credencial-temporaria-expira-320-200-light.png) | [Imagem](d2-credencial-temporaria-expira-320-200-dark.png) |
| 2.4 · Verificações por plano | [Imagem](d2-trusted-advisor-cobertura-plano-320-200-light.png) | [Imagem](d2-trusted-advisor-cobertura-plano-320-200-dark.png) |
