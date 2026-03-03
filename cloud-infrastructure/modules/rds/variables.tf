variable "vpc_id" {
  description = "VPC ID where RDS will be deployed"
  type        = string
}

# variable "security_group_name" {
#   description = "Name for the RDS security group"
#   type        = string
#   default     = "rds_security_group"
# }
#
# variable "db_port" {
#   description = "Database port"
#   type        = number
#   default     = 5432
# }

variable "allocated_storage" {
  description = "Allocated storage in GB"
  type        = number
  default     = 20
}

variable "identifier" {
  description = "RDS instance identifier"
  type        = string
  default     = "mydb"
}

variable "db_name" {
  description = "Database name"
  type        = string
  default     = "mydb"
}

variable "engine" {
  description = "Database engine"
  type        = string
  default     = "postgres"
}

variable "db_instance_class" {
  description = "RDS instance class"
  type        = string
  default     = "db.t3.micro"
}

variable "db_username" {
  description = "Database username"
  type        = string
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}

variable "skip_final_snapshot" {
  description = "Skip final snapshot when destroying"
  type        = bool
  default     = true
}

variable "publicly_accessible" {
  description = "Whether the RDS instance is publicly accessible"
  type        = bool
  default     = false
}

variable "rds_sg_group" {
  description = "List of security group IDs"
  type        = list(string)
}

variable "subnet_ids" {
  description = "List of VPC subnet IDs for the RDS subnet group"
  type        = list(string)
}