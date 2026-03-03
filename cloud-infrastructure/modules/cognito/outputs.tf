output "user_pool_id" {
  description = "ID of the Cognito User Pool"
  value       = aws_cognito_user_pool.app_user_pool.id
}

output "app_client_id" {
  description = "ID of the Cognito User Pool Client"
  value       = aws_cognito_user_pool_client.app_client.id
}

output "app_client_secret" {
  description = "Client secret of the Cognito User Pool Client"
  value       = aws_cognito_user_pool_client.app_client.client_secret
  sensitive   = true
}