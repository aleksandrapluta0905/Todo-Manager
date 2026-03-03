variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "security_group_name" {
  description = "Name for the RDS security group"
  type        = string
  default     = "rds_security_group"
}

variable "db_port" {
  description = "Database port"
  type        = number
  default     = 5432
}

# variable "security_group_ids" {
#   description = "Security group IDs for RDS"
#   type = list(string)
# }