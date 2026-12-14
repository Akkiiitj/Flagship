// Placeholder for outputs configuration
output "alb_dns_name"            { value = module.alb.alb_dns_name }
output "github_actions_role_arn" { value = module.iam.github_actions_role_arn }
output "ecr_urls"                { value = module.ecr.repository_urls }