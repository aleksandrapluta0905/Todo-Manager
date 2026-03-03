variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "subnet_ids" {
  description = "List of subnet IDs"
  type        = list(string)
}

variable "alb_dns_name" {
  type        = string
  description = "ALB DNS name for certificate"
  default     = "cloud.local"
}

variable "cert_organization" {
  type        = string
  description = "Certificate organization name"
  default     = "Cloud Todo App"
}

variable "cert_validity_hours" {
  type        = number
  description = "Certificate validity in hours"
  default     = 2160
}

variable "backend_path_patterns" {
  description = "Path patterns for backend routes"
  type        = list(string)
  default = [
    "/api/*"
  ]
}

# variable "vpc_cidr_block" {
#   description = "VPC CIDR block"
#   type        = string
# }


variable "alb_sg" {
  description = "ALB security groups"
  type        = string
}
