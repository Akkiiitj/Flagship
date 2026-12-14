variable "project_name"      { type = string }
variable "github_repo"       { type = string } # e.g. "your-username/opd_prod-dev"
variable "github_branch"     { type = string } # e.g. "main"
variable "ecr_repo_arns"     { type = list(string) }