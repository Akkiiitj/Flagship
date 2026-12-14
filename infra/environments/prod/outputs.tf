// Placeholder for outputs configuration
output "alb_dns_name" { value = module.alb.alb_dns_name }
output "ecr_urls" { value = module.ecr.repository_urls }