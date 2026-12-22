variable "project_name" { type = string }
variable "aws_region" { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "ecs_tasks_sg_id" { type = string }
variable "execution_role_arn" { type = string }
variable "frontend_image" { type = string }
variable "backend_image" { type = string }
variable "frontend_tg_arn" { type = string }
variable "db_host" { type = string }
variable "db_port" { type = string }
variable "db_name" { type = string }
variable "db_username" { type = string }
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
