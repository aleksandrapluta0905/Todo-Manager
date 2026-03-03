variable "backend_image_tag" {
  description = "Tag obrazu z ECR"
  type        = string
  default     = "backend"
}

variable "frontend_image_tag" {
  description = "Tag obrazu z ECR"
  type        = string
  default     = "frontend"
}

variable "app_repo_name" {
  type        = string
  default     = "cloud-programming-project"
}

variable "region" {
  description = "AWS region"
  type        = string
}

variable "subnet_ids" {
  description = "List of subnet IDs"
  type        = list(string)
}

variable "lab_role_arn" {
  description = "Lab IAM role ARN"
  type        = string
}

variable "db_host" {
  description = "Database host"
  type        = string
}

variable "db_name" {
  description = "Database name"
  type        = string
}

variable "db_user" {
  description = "Database user"
  type        = string
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}

variable "s3_bucket_name" {
  description = "S3 bucket name"
  type        = string
}

variable "s3_bucket_region" {
  description = "S3 bucket region"
  type        = string
}

variable "cognito_region" {
  description = "Cognito region"
  type        = string
}

variable "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  type        = string
}

variable "cognito_client_id" {
  description = "Cognito Client ID"
  type        = string
}

variable "cognito_client_secret" {
  description = "Cognito Client Secret"
  type        = string
  sensitive   = true
}

variable "backend_target_group_arn" {
  description = "Backend target group ARN"
  type        = string
}

variable "frontend_target_group_arn" {
  description = "Frontend target group ARN"
  type        = string
}

variable "alb_dns_name" {
  description = "ALB DNS name"
  type        = string
}

variable "alb_listener_arn" {
  type        = any
  description = "ALB listener dependency"
  default     = null
}

variable "fargate_cluster_name" {
  type = string
  description = "Fargate cluster name"
  default = "fargate-cluster"
}

variable "fargate_sg" {
  type = string
  description = "Fargate security group"
}
