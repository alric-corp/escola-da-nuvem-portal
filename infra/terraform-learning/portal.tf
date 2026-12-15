data "aws_partition" "current" {}

locals {
  name       = "${var.project_name}-${var.environment}"
  stage_name = "$default"
  jwt_issuer = "https://cognito-idp.${var.aws_region}.${data.aws_partition.current.dns_suffix}/${var.portal_binding.user_pool_id}"

  openapi_spec = yamldecode(file("${path.module}/../../openapi/portal.yaml"))
  http_methods = toset(["get", "post", "put", "patch", "delete", "head", "options"])
  operations = flatten([
    for path, item in local.openapi_spec.paths : [
      for method, operation in item : {
        route_key   = "${upper(method)} ${path}"
        integration = try(operation["x-portal-integration"], "identity")
        security    = try(operation.security, local.openapi_spec.security, [])
        scopes      = try(operation["x-portal-authorization-scopes"], [])
      } if contains(local.http_methods, method)
    ] if startswith(path, "/learning/")
  ])
  learning_routes = { for operation in local.operations : operation.route_key => operation }
  learning_contract_valid = try(
    local.openapi_spec.openapi == "3.0.3"
    && local.openapi_spec.components.securitySchemes.PortalJwt.type == "http"
    && local.openapi_spec.components.securitySchemes.PortalJwt.scheme == "bearer"
    && local.openapi_spec.components.securitySchemes.PortalJwt.bearerFormat == "JWT"
    && toset(keys(local.learning_routes)) == toset(["GET /learning/clf-c02/progress", "POST /learning/clf-c02/progress", "POST /learning/clf-c02/prescriptions"])
    && alltrue([for op in local.operations : op.integration == "learning"
      && jsonencode(op.security) == jsonencode([{ PortalJwt = [] }])
      && toset(op.scopes) == toset(["portal/access"])
    ]),
    false
  )
}

data "aws_apigatewayv2_api" "portal" {
  api_id = var.portal_binding.api_id

  lifecycle {
    postcondition {
      condition     = self.name == local.name && self.protocol_type == "HTTP"
      error_message = "A API existente precisa ser a HTTP API do portal deste ambiente."
    }
  }
}

# O provider AWS não oferece fontes nativas para o authorizer e stage HTTP existentes.
# GetResource no Cloud Control permite validar os atributos sem tomar posse deles no state.
data "aws_cloudcontrolapi_resource" "portal_authorizer" {
  type_name = "AWS::ApiGatewayV2::Authorizer"
  identifier = jsonencode({
    ApiId        = data.aws_apigatewayv2_api.portal.id
    AuthorizerId = var.portal_binding.authorizer_id
  })

  lifecycle {
    postcondition {
      condition = try(
        jsondecode(self.properties).Name == "cognito"
        && jsondecode(self.properties).AuthorizerType == "JWT"
        && toset(jsondecode(self.properties).IdentitySource) == toset(["$request.header.Authorization"])
        && jsondecode(self.properties).JwtConfiguration.Issuer == local.jwt_issuer
        && toset(jsondecode(self.properties).JwtConfiguration.Audience) == toset([var.portal_binding.client_id]),
        false
      )
      error_message = "O authorizer existente precisa ser o JWT Cognito aprovado, com o issuer e app client deste portal."
    }
  }
}

data "aws_cloudcontrolapi_resource" "portal_stage" {
  type_name = "AWS::ApiGatewayV2::Stage"
  identifier = jsonencode({
    ApiId     = data.aws_apigatewayv2_api.portal.id
    StageName = local.stage_name
  })

  lifecycle {
    postcondition {
      condition     = try(jsondecode(self.properties).StageName == local.stage_name && jsondecode(self.properties).AutoDeploy, false)
      error_message = "A API do portal precisa ter o stage $default existente com AutoDeploy habilitado."
    }
  }
}
