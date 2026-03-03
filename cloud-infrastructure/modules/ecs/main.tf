data "aws_ecr_repository" "app_repo" {
  name = var.app_repo_name
}

resource "aws_ecs_cluster" "fg_cluster" {
  name = var.fargate_cluster_name
}


resource "aws_ecs_task_definition" "fg_task_backend" {
  family                   = "app-task-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = var.lab_role_arn
  task_role_arn            = var.lab_role_arn

  container_definitions = jsonencode([
    {
      name      = "${var.app_repo_name}-backend"
      image     = "${data.aws_ecr_repository.app_repo.repository_url}:${var.backend_image_tag}"
      cpu       = 256
      memory    = 512
      essential = true
      portMappings = [
        {
          containerPort = 8080
          hostPort      = 8080
          protocol      = "tcp"
        }
      ]
      environment = [
        {
          name  = "DB_HOST"
          value = var.db_host
        },
        {
          name  = "DB_NAME"
          value = var.db_name
        },
        {
          name  = "DB_USER"
          value = var.db_user
        },
        {
          name  = "DB_PASSWORD"
          value = var.db_password
        },
        {
          name  = "S3_BUCKET_NAME"
          value = var.s3_bucket_name
        },
        {
          name  = "S3_BUCKET_REGION"
          value = var.s3_bucket_region
        },
        {
          name  = "COGNITO_REGION"
          value = var.cognito_region
        },
        {
          name  = "COGNITO_USER_POOL_ID"
          value = var.cognito_user_pool_id
        },
        {
          name  = "COGNITO_CLIENT_ID"
          value = var.cognito_client_id
        },
        {
          name  = "COGNITO_CLIENT_SECRET"
          value = var.cognito_client_secret
        }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = "/ecs/app-task-backend"
          awslogs-region        = var.region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "fg_service_backend" {
  name            = "fargate-service-backend"
  cluster         = aws_ecs_cluster.fg_cluster.id
  task_definition = aws_ecs_task_definition.fg_task_backend.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.subnet_ids
    security_groups  = [var.fargate_sg]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = var.backend_target_group_arn
    container_name   = "${var.app_repo_name}-backend"
    container_port   = 8080
  }

  depends_on = [var.alb_listener_arn]
}

resource "aws_ecs_task_definition" "fg_task_frontend" {
  family                   = "app-task-frontend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = var.lab_role_arn
  task_role_arn            = var.lab_role_arn

  container_definitions = jsonencode([
    {
      name      = "${var.app_repo_name}-frontend"
      image     = "${data.aws_ecr_repository.app_repo.repository_url}:${var.frontend_image_tag}"
      cpu       = 256
      memory    = 512
      essential = true
      portMappings = [
        {
          containerPort = 3000
          hostPort      = 3000
          protocol      = "tcp"
        }
      ]
      environment = [
        {
          name  = "VITE_BASE_URL"
          value = var.alb_dns_name
        }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = "/ecs/app-task-frontend"
          awslogs-region        = var.region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "fg_service_frontend" {
  name            = "fargate-service-frontend"
  cluster         = aws_ecs_cluster.fg_cluster.id
  task_definition = aws_ecs_task_definition.fg_task_frontend.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.subnet_ids
    security_groups  = [var.fargate_sg]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = var.frontend_target_group_arn
    container_name   = "${var.app_repo_name}-frontend"
    container_port   = 3000
  }

  depends_on = [var.alb_listener_arn]
}