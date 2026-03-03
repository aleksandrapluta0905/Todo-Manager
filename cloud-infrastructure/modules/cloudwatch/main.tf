resource "aws_cloudwatch_log_group" "ecs_logs_backend" {
  name = "/ecs/app-task-backend"
  retention_in_days = var.retention_in_days
}

resource "aws_cloudwatch_log_group" "ecs_logs_frontend" {
  name = "/ecs/app-task-frontend"
  retention_in_days = var.retention_in_days
}