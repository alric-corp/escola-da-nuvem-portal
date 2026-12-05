variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "aws_account_id" {
  description = "Conta AWS do portal já implantado."
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Informe o ID de 12 dígitos da conta AWS do portal."
  }
}

variable "project_name" {
  type    = string
  default = "restart-portal"

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,19}$", var.project_name))
    error_message = "Use de 3 a 20 caracteres: letras minúsculas, números e hífen."
  }
}

variable "environment" {
  type    = string
  default = "prod"

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "Use dev ou prod."
  }
}

variable "portal_binding" {
  description = "Identificadores aprovados da HTTP API e do JWT Cognito da implantação acadêmica."
  type = object({
    api_id        = string
    authorizer_id = string
    user_pool_id  = string
    client_id     = string
  })

  validation {
    condition     = alltrue([for value in values(var.portal_binding) : can(regex("^[a-zA-Z0-9_-]+$", value))])
    error_message = "Informe IDs da HTTP API, authorizer, user pool e app client do portal."
  }
}
