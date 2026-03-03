output "rds_endpoint" {
  description = "RDS instance endpoint"
  value       = aws_db_instance.todo_rds.endpoint
}

output "rds_db_name" {
  description = "RDS instance address"
  value       = aws_db_instance.todo_rds.db_name
}
