terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.1"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}


resource "aws_secretsmanager_secret" "db_credentials" {
  name = "cloud-db-credentials"
}

resource "aws_ecr_repository" "app_repo" {
  name = "cloud-programming-project"
}
