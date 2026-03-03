terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.1"
    }
  }
}

provider "aws" {
  region = var.region
}

data "aws_secretsmanager_secret" "db_secret" {
  name = "cloud-db-credentials"
}

data "aws_secretsmanager_secret_version" "db_secret_value" {
  secret_id = data.aws_secretsmanager_secret.db_secret.id
}

locals {
  db_secret = jsondecode(data.aws_secretsmanager_secret_version.db_secret_value.secret_string)
}

module "vpc" {
  source = "./modules/vpc"
}

data "aws_iam_role" "lab_role" {
  name = "LabRole"
}

data "aws_region" "current" {}

module "security_groups" {
  source = "./modules/security_groups"
  vpc_id = module.vpc.vpc_id
}

module "rds" {
  source = "./modules/rds"

  vpc_id      = module.vpc.vpc_id
  db_username = local.db_secret.db_username
  db_password = local.db_secret.db_password
  rds_sg_group = [module.security_groups.rds_security_group_id]
  subnet_ids  = module.vpc.private_subnet_ids
}

module "s3" {
  source = "./modules/s3"
}

module "cloudwatch" {
  source = "./modules/cloudwatch"
}

module "todo_report_lambda" {
  source = "./modules/lambda"

  function_name = "todo-report-generator"
  role_arn      = data.aws_iam_role.lab_role.arn
  filename      = "lambda/lambda_function.zip"
  handler       = "lambda.lambda_handler"
}

module "cognito" {
  source = "./modules/cognito"
}

module "alb" {
  source     = "./modules/alb"
  subnet_ids = module.vpc.public_subnet_ids
  vpc_id     = module.vpc.vpc_id

  alb_sg = module.security_groups.alb_security_group_id
}

module "ecs" {
  source = "./modules/ecs"

  region                    = data.aws_region.current.name
  subnet_ids                = module.vpc.private_subnet_ids
  lab_role_arn              = data.aws_iam_role.lab_role.arn
  backend_target_group_arn  = module.alb.backend_target_group_arn
  frontend_target_group_arn = module.alb.frontend_target_group_arn
  alb_listener_arn          = module.alb.https_listener_arn
  alb_dns_name              = module.alb.alb_dns_name
  fargate_sg                = module.security_groups.fargate_security_group_id

  db_host     = module.rds.rds_endpoint
  db_name     = module.rds.rds_db_name
  db_user     = local.db_secret.db_username
  db_password = local.db_secret.db_password

  s3_bucket_name   = module.s3.bucket_name
  s3_bucket_region = data.aws_region.current.name

  cognito_region        = data.aws_region.current.name
  cognito_user_pool_id  = module.cognito.user_pool_id
  cognito_client_id     = module.cognito.app_client_id
  cognito_client_secret = module.cognito.app_client_secret
}