# O provider archive é local e constrói o ZIP real usado no teste de empacotamento.
mock_provider "aws" {
  mock_data "aws_partition" {
    defaults = {
      partition  = "aws"
      dns_suffix = "amazonaws.com"
    }
  }
}

variables {
  aws_account_id = "123456789012"
  portal_binding = {
    api_id        = "api-test"
    authorizer_id = "authorizer-test"
    user_pool_id  = "us-east-1_pool-test"
    client_id     = "client-test"
  }
}

override_data {
  target          = data.aws_apigatewayv2_api.portal
  override_during = plan
  values = {
    id            = "api-test"
    execution_arn = "arn:aws:execute-api:us-east-1:123456789012:api-test"
    name          = "restart-portal-prod"
    protocol_type = "HTTP"
  }
}

override_data {
  target          = data.aws_cloudcontrolapi_resource.portal_authorizer
  override_during = plan
  values = {
    properties = jsonencode({
      Name           = "cognito"
      AuthorizerType = "JWT"
      IdentitySource = ["$request.header.Authorization"]
      JwtConfiguration = {
        Issuer   = "https://cognito-idp.us-east-1.amazonaws.com/us-east-1_pool-test"
        Audience = ["client-test"]
      }
    })
  }
}

override_data {
  target          = data.aws_cloudcontrolapi_resource.portal_stage
  override_during = plan
  values          = { properties = jsonencode({ StageName = "$default", AutoDeploy = true }) }
}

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

override_resource {
  target          = aws_apigatewayv2_integration.learning
  override_during = plan
  values          = { id = "learning-integration-test" }
}

run "learning_routes" {
  command = plan

  assert {
    condition = (
      toset(keys(aws_apigatewayv2_route.learning)) == toset(["GET /learning/clf-c02/progress", "POST /learning/clf-c02/progress", "POST /learning/clf-c02/prescriptions"])
      && aws_apigatewayv2_integration.learning.api_id == data.aws_apigatewayv2_api.portal.id
      && aws_apigatewayv2_integration.learning.payload_format_version == "2.0"
      && alltrue([for route in ["GET /learning/clf-c02/progress", "POST /learning/clf-c02/progress", "POST /learning/clf-c02/prescriptions"] : (
        aws_lambda_permission.learning[route].source_arn == "${data.aws_apigatewayv2_api.portal.execution_arn}/$default/${replace(route, " /", "/")}"
        && aws_lambda_permission.learning[route].principal == "apigateway.amazonaws.com"
      )])
      && alltrue([for key, route in aws_apigatewayv2_route.learning :
        key == route.route_key && route.target == "integrations/learning-integration-test" && route.api_id == "api-test"
        && route.authorization_type == "JWT" && route.authorization_scopes == toset(["portal/access"])
        && route.authorizer_id == "authorizer-test"
      ])
    )
    error_message = "Somente as três rotas JWT de aprendizagem na API existente podem invocar a Lambda."
  }

  assert {
    condition = (
      aws_dynamodb_table.learning.name == "restart-portal-prod-learning"
      && aws_dynamodb_table.learning.hash_key == "pk" && aws_dynamodb_table.learning.range_key == "sk"
      && aws_dynamodb_table.learning.billing_mode == "PAY_PER_REQUEST"
      && aws_dynamodb_table.learning.deletion_protection_enabled
      && aws_dynamodb_table.learning.point_in_time_recovery[0].enabled
      && aws_dynamodb_table.learning.point_in_time_recovery[0].recovery_period_in_days == 35
      && length(aws_dynamodb_table.learning.server_side_encryption) == 0
      && aws_dynamodb_table.learning.ttl[0].enabled && aws_dynamodb_table.learning.ttl[0].attribute_name == "expiresAtTtl"
    )
    error_message = "A tabela exclusiva mantém suas chaves, capacidade sob demanda, PITR, criptografia e TTL de recibos."
  }

  assert {
    condition = (
      aws_lambda_function.learning.handler == "learning.handler"
      && aws_lambda_function.learning.environment[0].variables == tomap({ LEARNING_TABLE_NAME = aws_dynamodb_table.learning.name })
      && aws_iam_role.learning.name == "restart-portal-prod-learning"
      && aws_cloudwatch_log_group.learning.retention_in_days == 14
      && alltrue([for i in [0, 1, 2] : jsondecode(aws_iam_role_policy.learning.policy).Statement[i].Resource == aws_dynamodb_table.learning.arn])
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[0].Action) == toset(["dynamodb:GetItem", "dynamodb:Query"])
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[1].Action) == toset(["dynamodb:PutItem"])
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[2].Action) == toset(["dynamodb:ConditionCheckItem"])
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[1].Condition["ForAnyValue:StringEquals"]["dynamodb:EnclosingOperation"] == ["TransactWriteItems"]
      && toset(keys(jsondecode(aws_iam_role_policy.learning.policy).Statement[2].Condition)) == toset(["ForAllValues:StringLike", "Null"])
      && alltrue([for i in [1, 2] : jsondecode(aws_iam_role_policy.learning.policy).Statement[i].Condition["Null"]["dynamodb:LeadingKeys"] == "false"])
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[1].Condition["ForAllValues:StringLike"]["dynamodb:LeadingKeys"] == ["USER#*#CERT#CLF-C02"]
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[2].Condition["ForAllValues:StringLike"]["dynamodb:LeadingKeys"]) == toset(["USER#*#CERT#CLF-C02", "CONTROL#CLF-C02"])
      && jsondecode(aws_iam_role_policy.learning.policy).Statement[3].Resource == "${aws_cloudwatch_log_group.learning.arn}:*"
      && toset(jsondecode(aws_iam_role_policy.learning.policy).Statement[3].Action) == toset(["logs:CreateLogStream", "logs:PutLogEvents"])
      && length(jsondecode(aws_iam_role_policy.learning.policy).Statement) == 4
    )
    error_message = "A Lambda usa a tabela e o log próprios. A chave operacional permite leitura e verificação transacional."
  }
}

run "wrong_api" {
  command = plan

  override_data {
    target          = data.aws_apigatewayv2_api.portal
    override_during = plan
    values          = { name = "different-application", protocol_type = "HTTP" }
  }

  expect_failures = [data.aws_apigatewayv2_api.portal]
}

run "wrong_jwt" {
  command = plan

  override_data {
    target          = data.aws_cloudcontrolapi_resource.portal_authorizer
    override_during = plan
    values = {
      properties = jsonencode({
        Name           = "cognito"
        AuthorizerType = "JWT"
        IdentitySource = ["$request.header.Authorization"]
        JwtConfiguration = {
          Issuer   = "https://cognito-idp.us-east-1.amazonaws.com/us-east-1_pool-test"
          Audience = ["another-client"]
        }
      })
    }
  }

  expect_failures = [data.aws_cloudcontrolapi_resource.portal_authorizer]
}

run "stage_without_auto_deploy" {
  command = plan

  override_data {
    target          = data.aws_cloudcontrolapi_resource.portal_stage
    override_during = plan
    values          = { properties = jsonencode({ StageName = "$default", AutoDeploy = false }) }
  }

  expect_failures = [data.aws_cloudcontrolapi_resource.portal_stage]
}
