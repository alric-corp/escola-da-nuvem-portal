# Terraform da persistência CLF-C02

A raiz [`infra/terraform-learning`](../infra/terraform-learning/) gerencia a aprendizagem no state `portal/learning/terraform.tfstate` do bucket S3 já versionado e criptografado do portal. A raiz [acadêmica](../infra/terraform/) conserva o state `portal/prod/terraform.tfstate` e os endereços existentes. A separação permite revisar e implantar os dez recursos de aprendizagem em um plano completo da sua própria raiz.

## Escopo e dependências

| Recursos de aprendizagem | Configuração |
| --- | --- |
| Tabela DynamoDB e grupo de logs | Tabela dedicada sob demanda com chaves `pk` e `sk`, criptografia padrão do DynamoDB, proteção contra exclusão, PITR de 35 dias e TTL `expiresAtTtl` para recibos. Logs retidos por 14 dias. |
| Role, política e função Lambda | Role exclusiva com leitura na tabela de aprendizagem. `PutItem` transacional só em `USER#*#CERT#CLF-C02`. `ConditionCheckItem` transacional nas partições de aluno e na chave `CONTROL#CLF-C02`. O controle é mantido pelo operador autorizado. A Lambda acessa seu próprio grupo de logs. |
| Integração, duas rotas e duas permissões Lambda | Integração HTTP AWS_PROXY 2.0. GET e POST em `/learning/clf-c02/progress`, ambos com JWT Cognito e escopo `portal/access`. A permissão de invocação especifica API, stage `$default`, método e caminho. |

A raiz de aprendizagem recebe os IDs aprovados da HTTP API, do authorizer, do user pool e do app client. O plano consulta a API e usa `GetResource` do AWS Cloud Control para ler o authorizer e o stage. O plano é bloqueado se a API divergir do ambiente, o authorizer divergir do issuer, audience ou cabeçalho esperado, ou o stage estiver sem implantação automática. O bundle OpenAPI precisa declarar as duas rotas com a integração, a segurança e o escopo definidos. Cognito, API, CORS e stage continuam sob gestão da raiz acadêmica. [AWS Cloud Control API GetResource](https://docs.aws.amazon.com/cloudcontrolapi/latest/APIReference/API_GetResource.html)

O DynamoDB autoriza cada item da transação pela ação e pela chave da partição. A política restringe `PutItem` a `TransactWriteItems` por `dynamodb:EnclosingOperation`. `ConditionCheckItem` é uma permissão exclusiva de `TransactWriteItems` e sua condição IAM usa as chaves de partição permitidas. Confirme a autorização no smoke da Lambda implantada antes de ativar a sincronização. [Chaves de condição do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/specifying-conditions.html) · [Ações e chaves suportadas](https://docs.aws.amazon.com/service-authorization/latest/reference/list_dynamodb.html)

A publicação futura de uma nova API, authorizer, app client ou user pool exige revisão coordenada dos dois planos e atualização dos IDs aprovados. As rotas pertencem ao state de aprendizagem. Se o diagnóstico encontrar recursos de aprendizagem em outro state ou recursos órfãos na AWS, interrompa a operação e reconcilie a propriedade antes de prosseguir.

## Comparação com o plano integral anterior

O plano de `a64fd38` tinha 11 criações e seis atualizações. Dez das criações eram da aprendizagem. O refresh sobre a base `d54a625`, anterior ao PR #44, já mostrava a solicitação ACM e as seis atualizações. A raiz independente mantém essas mudanças fora do conjunto de recursos que a credencial de implantação da aprendizagem precisa alterar.

| Área | Diferença identificada na configuração acadêmica |
| --- | --- |
| ACM | O certificado referenciado no state estava com `VALIDATION_TIMED_OUT` e o refresh do provider o tratava como ausente. Com `portal_domain_ready=false`, a nova solicitação ficaria sem associação a CloudFront, DNS e Cognito. |
| SES | A leitura da configuração produtiva de lembretes mostrou `delivery_options` vazio, sem política TLS configurada nesse bloco. A representação difere da configuração Terraform e o plano prevê atualização do configuration set. |
| Pacotes Lambda | `identity` e `canvas-sync` já executavam os mesmos bytes do ZIP acadêmico reconstruído, embora o plano ainda incluísse ajustes de `source_code_hash`. Os pacotes ativos de `auth_trigger`, `automatic_reminders` e `reminder_events` tinham bytes de versões anteriores. Publicar o pacote de `automatic_reminders` cria uma nova versão. O alias de recuperação manual continua associado à versão explícita. |
| State e IAM acadêmicos | A comparação preserva o principal de recuperação manual ao conferir seu ARN no state e na trust policy vigente. O refresh pode observar metadados da API, Cognito, alarmes e outros recursos sem propor alteração. Componentes acadêmicos e o operador de recuperação ficam fora dos recursos sob gestão da raiz nova. |

O empacotamento de aprendizagem enumera seis arquivos do backend. Os ZIPs acadêmicos continuam com os mesmos bytes da base anterior à persistência, excluindo os arquivos da aprendizagem. Construa a partir de um checkout com os modos Git originais, a versão do Terraform e as versões de provider fixadas no repositório. Em uma comparação por arquivo Git, preserve os modos com `git -c tar.umask=0022 archive <sha> | tar -xpf -`. Um `tar.umask` mais restritivo altera as permissões gravadas no ZIP e pode produzir outra assinatura com o mesmo código.

## Plano produtivo e revisão

Use um checkout limpo do SHA revisado. Em diretório privado, prepare os arquivos de backend e de variáveis com os valores aprovados pela operação. Confirme conta via STS, região `us-east-1`, stage, authorizer e versão S3 de cada state. Na primeira execução, confirme a ausência da chave de aprendizagem e das duas rotas na API. O bucket de state produtivo é o mesmo da raiz acadêmica. Para outros ambientes, isole o bucket ou a chave de state.

O arquivo privado de backend informa `bucket`, `region` e `allowed_account_ids`. O arquivo privado de variáveis informa `aws_account_id`, `aws_region`, `environment` e `portal_binding` com `api_id`, `authorizer_id`, `user_pool_id` e `client_id`. Obtenha os IDs da configuração produtiva aprovada e confira-os na AWS por leitura. A identidade de revisão precisa somente de leitura do objeto de state de aprendizagem e descoberta do workspace no bucket, além de consulta da HTTP API, do stage e do authorizer.

```sh
umask 077
export TF_WORKSPACE=default
export TF_DATA_DIR="$diretorio_privado/terraform-data"
terraform -chdir=infra/terraform-learning init -input=false -lock=false \
  -backend-config="$diretorio_privado/backend.hcl" -lockfile=readonly
terraform -chdir=infra/terraform-learning plan -input=false -lock=false \
  -var-file="$diretorio_privado/producao.tfvars.json" \
  -out="$diretorio_privado/learning.tfplan"
terraform -chdir=infra/terraform-learning show -json "$diretorio_privado/learning.tfplan" \
  > "$diretorio_privado/learning.json"
jq -r '.resource_changes[] | select(.mode == "managed" and .change.actions != ["no-op"]) |
  [.address, (.change.actions | join("+"))] | @tsv' "$diretorio_privado/learning.json"
```

O comando de revisão usa o workspace `default` e desativa o lock para evitar gravações na AWS durante a inspeção. Confira as versões dos objetos de state antes e depois. O primeiro plano deve ter dez criações, zero atualizações, zero destruições e zero substituições. Guarde o plano binário e o JSON completo em armazenamento privado. Compartilhe somente SHA do Git, SHA-256 do plano e do ZIP, resumo de ações, IAM, rotas e proteções da tabela. A autorização deve identificar o plano revisado. [Backend S3 do Terraform](https://developer.hashicorp.com/terraform/language/backend/s3)

Após a autorização, reconfirme o SHA, a conta, os states, a configuração dos recursos compartilhados e os hashes. Se alguma condição mudou, gere novo plano e obtenha nova revisão. A execução aprovada usa o lock normal do backend. O operador de aplicação precisa gravar somente no state de aprendizagem, ler e manter apenas seu `.tflock` durante a execução e gerenciar os dez recursos previstos. A primeira aplicação cria o novo state. O state acadêmico e a role de recuperação manual permanecem sob o procedimento acadêmico.

## Rollout e reconciliação

As gravações começam pausadas no servidor. Após a implantação autorizada, verifique proteção contra exclusão, PITR, rotas e autorizações. Use o [procedimento de pausa e retomada](cloud-learning-persistence.md) para habilitar e validar gravações com duas contas de teste antes da ativação geral. Ative o frontend no fluxo versionado de releases com `allow_config_change`. Em rollback, pause as gravações no servidor e desative a configuração em uma release versionada. A tabela, o PITR, os recibos e a fila local continuam disponíveis.

Planejamentos completos futuros executam as duas raízes separadamente. As divergências acadêmicas de SES, ACM e empacotamento exigem sua própria revisão e autorização. O state de aprendizagem acrescenta um objeto versionado e o lock transitório no bucket existente. O controle de pausa usa um item na tabela de aprendizagem e uma leitura consistente por mutação, com uma condição adicional na transação de gravação. Não há custo de um serviço de configuração separado.
