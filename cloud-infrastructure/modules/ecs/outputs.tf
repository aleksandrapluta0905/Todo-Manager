output "cluster_id" {
  description = "ECS Cluster ID"
  value       = aws_ecs_cluster.fg_cluster.id
}

output "cluster_name" {
  description = "ECS Cluster name"
  value       = aws_ecs_cluster.fg_cluster.name
}

# output "fargate_security_group_id" {
#   value = aws_security_group.fargate_sg.id
# }