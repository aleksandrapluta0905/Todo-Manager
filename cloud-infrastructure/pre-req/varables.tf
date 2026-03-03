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
  default     = 8760
}
