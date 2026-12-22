// Placeholder for wiring modules together
provider "aws" {
  region = var.aws_region
}

module "network" {
  source       = "../../modules/network"
  project_name = var.project_name
}

module "ecr" {
  source       = "../../modules/ecr"
  project_name = var.project_name
}

module "iam" {
  source       = "../../modules/iam"
  project_name = var.project_name
}

module "rds" {
  source             = "../../modules/rds"
  project_name       = var.project_name
  private_subnet_ids = module.network.private_subnet_ids
  rds_sg_id          = module.network.rds_sg_id
  db_name            = var.db_name
  db_username        = var.db_username
  db_password        = var.db_password
}

module "alb" {
  source            = "../../modules/alb"
  project_name      = var.project_name
  vpc_id            = module.network.vpc_id
  public_subnet_ids = module.network.public_subnet_ids
  alb_sg_id         = module.network.alb_sg_id
}

module "ecs" {
  source             = "../../modules/ecs"
  project_name       = var.project_name
  aws_region         = var.aws_region
  public_subnet_ids  = module.network.public_subnet_ids
  ecs_tasks_sg_id    = module.network.ecs_tasks_sg_id
  execution_role_arn = module.iam.ecs_execution_role_arn
  frontend_image     = "${module.ecr.repository_urls["frontend"]}:latest"
  backend_image      = "${module.ecr.repository_urls["backend"]}:latest"
  frontend_tg_arn    = module.alb.frontend_tg_arn
  db_host            = module.rds.db_endpoint
  db_port            = tostring(module.rds.db_port)
  db_name            = var.db_name
  db_username        = var.db_username
  db_password        = var.db_password
  grafana_otlp_endpoint = var.grafana_otlp_endpoint
  grafana_otlp_headers  = var.grafana_otlp_headers
}

module "monitoring" {
  source = "../../modules/monitoring"

  project_name            = "opd-backend"
  alert_email             = "draksharapuakshaya@gmail.com"
  ecs_cluster_name = module.ecs.cluster_name
  ecs_service_name = module.ecs.backend_service_name
  alb_arn_suffix = module.alb.alb_arn_suffix
  target_group_arn_suffix = module.alb.frontend_tg_arn_suffix

  # RDS monitoring
  rds_instance_id = module.rds.instance_id
}
