resource "aws_db_subnet_group" "rds_subnet" {
  name       = "${var.identifier}-subnet-group"
  subnet_ids = var.subnet_ids
}


resource "aws_db_instance" "todo_rds" {
  allocated_storage = var.allocated_storage
  identifier        = var.identifier
  engine            = var.engine
  instance_class    = var.db_instance_class

  db_name  = var.db_name
  username = var.db_username
  password = var.db_password

  db_subnet_group_name = aws_db_subnet_group.rds_subnet.name
  skip_final_snapshot  = var.skip_final_snapshot
  publicly_accessible  = var.publicly_accessible
  vpc_security_group_ids = var.rds_sg_group
}