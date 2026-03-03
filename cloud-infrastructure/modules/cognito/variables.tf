variable "user_pool_name" {
  description = "Cognito user pool name"
  type        = string
  default     = "cloud-programming-user-pool"
}

variable "app_client_name" {
  description = "Cognito app client name"
  type        = string
  default     = "app-client"
}

variable "id_token_validity" {
  description = "ID token validity in minutes"
  type        = number
  default     = 60
}