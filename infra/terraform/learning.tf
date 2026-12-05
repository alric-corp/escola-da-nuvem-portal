locals {
  learning_name = "${local.name}-learning"
  backend_dir   = "${path.module}/../../backend"
  learning_package_files = toset([
    "learning.py",
    "learning_attempts.py",
    "learning_exam_catalog.json",
    "learning_records.py",
    "learning_store.py",
    "learning_validation.py",
  ])
}

data "archive_file" "learning" {
  type        = "zip"
  output_path = "${path.module}/.build/learning.zip"

  dynamic "source" {
    for_each = local.learning_package_files
    content {
      filename = source.value
      content  = file("${local.backend_dir}/${source.value}")
    }
  }
}

resource "aws_dynamodb_table" "learning" {
  name                        = local.learning_name
  billing_mode                = "PAY_PER_REQUEST"
  hash_key                    = "pk"
  range_key                   = "sk"
  deletion_protection_enabled = true

  attribute {
    name = "pk"
    type = "S"
  }
  attribute {
    name = "sk"
    type = "S"
  }
  point_in_time_recovery {
    enabled                 = true
    recovery_period_in_days = 35
  }
  # Somente os recibos de idempotência recebem este atributo.
  ttl {
    attribute_name = "expiresAtTtl"
    enabled        = true
  }
  # O DynamoDB criptografa em repouso com a chave de propriedade da AWS por padrão.
  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_cloudwatch_log_group" "learning" {
  name              = "/aws/lambda/${local.learning_name}"
  retention_in_days = 14
}

resource "aws_iam_role" "learning" {
  name = local.learning_name
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" }, Action = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "learning" {
  name = "learning-data-and-logs"
  role = aws_iam_role.learning.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["dynamodb:GetItem", "dynamodb:Query"]
        Resource = aws_dynamodb_table.learning.arn
      },
      {
        Effect   = "Allow"
        Action   = ["dynamodb:PutItem", "dynamodb:ConditionCheckItem"]
        Resource = aws_dynamodb_table.learning.arn
        Condition = { "ForAnyValue:StringEquals" = {
          "dynamodb:EnclosingOperation" = ["TransactWriteItems"]
        } }
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.learning.arn}:*"
      },
    ]
  })
}

resource "aws_lambda_function" "learning" {
  function_name    = local.learning_name
  role             = aws_iam_role.learning.arn
  runtime          = "python3.13"
  architectures    = ["arm64"]
  handler          = "learning.handler"
  filename         = data.archive_file.learning.output_path
  source_code_hash = data.archive_file.learning.output_base64sha256
  memory_size      = 256
  timeout          = 20

  environment {
    variables = { LEARNING_TABLE_NAME = aws_dynamodb_table.learning.name }
  }

  depends_on = [aws_iam_role_policy.learning]
}

resource "aws_apigatewayv2_integration" "learning" {
  api_id                 = aws_apigatewayv2_api.portal.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.learning.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_lambda_permission" "learning" {
  for_each      = local.learning_routes
  statement_id  = "PortalLearning${substr(sha256(each.key), 0, 16)}"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.learning.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.portal.execution_arn}/${aws_apigatewayv2_stage.portal.name}/${replace(each.key, " /", "/")}"
}
