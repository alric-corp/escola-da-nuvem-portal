# Valores avaliados pelo Terraform, sem parser HCL nos testes Node/Python.
mock_provider "aws" {
  mock_data "aws_partition" {
    defaults = {
      partition  = "aws"
      dns_suffix = "amazonaws.com"
    }
  }
}
mock_provider "archive" {}

variables {
  manual_recovery_operator_arn = ""
  aws_account_id               = "123456789012"
  cognito_sender_email         = "portal@example.test"
  canvas_sync_enabled          = false
}

override_resource {
  target          = aws_apigatewayv2_api.portal
  override_during = plan
  values = {
    id            = "api-test"
    execution_arn = "arn:aws:execute-api:us-east-1:123456789012:api-test"
  }
}
override_resource {
  target          = aws_apigatewayv2_authorizer.portal
  override_during = plan
  values          = { id = "authorizer-test" }
}
override_resource {
  target          = aws_apigatewayv2_integration.identity
  override_during = plan
  values          = { id = "integration-test" }
}
override_resource {
  target          = aws_apigatewayv2_integration.learning
  override_during = plan
  values          = { id = "learning-integration-test" }
}

run "openapi_routes" {
  command = plan

  assert {
    condition     = length(local.openapi_operations) == 37 && length(local.routes) == 37
    error_message = "O contrato contém as 35 operações HTTP da API-1 mais as duas de aprendizagem."
  }
  assert {
    condition = (
      length(local.portal_routes) == 36 && length(aws_apigatewayv2_route.portal) == 36
      && !contains(keys(aws_apigatewayv2_route.portal), "GET /me")
      && aws_apigatewayv2_route.me.route_key == local.routes["GET /me"].route_key
    )
    error_message = "GET /me mantém seu address e as 36 outras instâncias pertencem ao conjunto portal."
  }
  assert {
    # Fingerprint das chaves ordenadas em c64921b (API-1); não é lista de provisionamento.
    condition = sha256(jsonencode(sort(concat(
      [aws_apigatewayv2_route.me.route_key], [for key in keys(aws_apigatewayv2_route.portal) : key if !contains(keys(local.learning_routes), key)]
    )))) == "c30736ca652e8d28253caba8b0e986730812b3a3163ddd37666826f2471d1af6"
    error_message = "Método/path/placeholders divergem das chaves da API-1."
  }
  assert {
    condition = toset(concat([aws_apigatewayv2_route.me.route_key], keys(aws_apigatewayv2_route.portal))) == toset(flatten([
      for path, item in local.openapi_spec.paths : [
        for method, operation in item : "${upper(method)} ${path}"
        if contains(["get", "post", "put", "patch", "delete", "head", "options"], method)
      ]
    ]))
    error_message = "Recursos avaliados devem corresponder às operações; metadata não é rota."
  }
  assert {
    condition = alltrue(flatten([
      for path, item in local.openapi_spec.paths : [
        for method, operation in item : (
          merge({ "GET /me" = aws_apigatewayv2_route.me }, aws_apigatewayv2_route.portal)["${upper(method)} ${path}"].authorization_type
          == (length(try(operation.security, local.openapi_spec.security, [])) == 0 ? "NONE" : "JWT")
          && merge({ "GET /me" = aws_apigatewayv2_route.me }, aws_apigatewayv2_route.portal)["${upper(method)} ${path}"].authorization_scopes
          == toset(try(operation["x-portal-authorization-scopes"], []))
        ) if contains(["get", "post", "put", "patch", "delete", "head", "options"], method)
      ]
    ]))
    error_message = "JWT/scopes dos recursos avaliados devem vir da operação OpenAPI."
  }
  assert {
    condition = alltrue([for route in concat([aws_apigatewayv2_route.me], values(aws_apigatewayv2_route.portal)) :
      route.authorization_type == "JWT" && route.authorization_scopes == toset(["portal/access"])
      && route.authorizer_id == aws_apigatewayv2_authorizer.portal.id
      && route.api_id == aws_apigatewayv2_api.portal.id
      && route.target == "integrations/${contains(keys(local.learning_routes), route.route_key) ? aws_apigatewayv2_integration.learning.id : aws_apigatewayv2_integration.identity.id}"
    ])
    error_message = "Todas as rotas exigem JWT portal/access e apontam para a integração indicada pelo OpenAPI."
  }
}

run "isolated_learning_infrastructure" {
  command = plan

  override_resource {
    target          = aws_dynamodb_table.learning
    override_during = plan
    values          = { arn = "arn:aws:dynamodb:us-east-1:123456789012:table/restart-portal-prod-learning" }
  }
  override_resource {
    target          = aws_cloudwatch_log_group.learning
    override_during = plan
    values          = { arn = "arn:aws:logs:us-east-1:123456789012:log-group:/aws/lambda/restart-portal-prod-learning" }
  }

  assert {
    condition = (
      toset(keys(local.learning_routes)) == toset(["GET /learning/clf-c02/progress", "POST /learning/clf-c02/progress"])
      && aws_apigatewayv2_integration.learning.api_id == aws_apigatewayv2_api.portal.id
      && aws_apigatewayv2_integration.learning.payload_format_version == "2.0"
      && alltrue([for method in ["GET", "POST"] : (
        aws_lambda_permission.learning["${method} /learning/clf-c02/progress"].source_arn == "${aws_apigatewayv2_api.portal.execution_arn}/$default/${method}/learning/clf-c02/progress"
        && aws_lambda_permission.learning["${method} /learning/clf-c02/progress"].principal == "apigateway.amazonaws.com"
      )])
    )
    error_message = "Somente GET e POST da rota de progresso da API existente podem invocar a Lambda de aprendizagem."
  }

  assert {
    condition = (
      aws_dynamodb_table.learning.name != aws_dynamodb_table.portal.name
      && aws_dynamodb_table.learning.hash_key == "pk" && aws_dynamodb_table.learning.range_key == "sk"
      && aws_dynamodb_table.learning.billing_mode == "PAY_PER_REQUEST"
      && aws_dynamodb_table.learning.deletion_protection_enabled
      && aws_dynamodb_table.learning.point_in_time_recovery[0].enabled
      && aws_dynamodb_table.learning.point_in_time_recovery[0].recovery_period_in_days == 35
      && length(aws_dynamodb_table.learning.server_side_encryption) == 0
      && aws_dynamodb_table.learning.ttl[0].enabled && aws_dynamodb_table.learning.ttl[0].attribute_name == "expiresAtTtl"
    )
    error_message = "A tabela exclusiva de progresso usa pk/sk, on-demand, PITR de 35 dias, criptografia, proteção contra exclusão e TTL de recibos."
  }

  assert {
    condition = (
      aws_lambda_function.learning.handler == "learning.handler"
      && aws_lambda_function.learning.environment[0].variables == tomap({ LEARNING_TABLE_NAME = aws_dynamodb_table.learning.name })
      && aws_iam_role.learning.name != aws_iam_role.api.name
      && aws_cloudwatch_log_group.learning.retention_in_days == 14
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[0].Resource == aws_dynamodb_table.learning.arn
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[0].Action) == toset(["dynamodb:GetItem", "dynamodb:Query"])
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[1].Resource == aws_dynamodb_table.learning.arn
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[1].Action) == toset(["dynamodb:PutItem", "dynamodb:ConditionCheckItem"])
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[1].Condition["ForAnyValue:StringEquals"]["dynamodb:EnclosingOperation"] == ["TransactWriteItems"]
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[2].Resource == "${aws_cloudwatch_log_group.learning.arn}:*"
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[2].Action) == toset(["logs:CreateLogStream", "logs:PutLogEvents"])
      && length(jsondecode(aws_iam_role_policy.learning.policy).Statement) == 3
      && !contains(keys(aws_lambda_function.identity.environment[0].variables), "LEARNING_TABLE_NAME")
    )
    error_message = "A Lambda de aprendizagem tem acesso somente à sua tabela (leitura e gravação transacional) e ao próprio log group."
  }
}
