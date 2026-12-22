variable "aws_region" { default = "ap-south-1" }
variable "project_name" { default = "opd-prod" }
variable "db_name" { default = "opd_db" }
variable "db_username" { default = "opd_admin" }
variable "github_repo" { type = string }
variable "github_branch" { default = "main" }

variable "db_password" {
  type      = string
  sensitive = true
}

variable "grafana_otlp_endpoint" {
  type      = string
  sensitive = true
}

variable "grafana_otlp_headers" {
  type      = string
  sensitive = true
}
