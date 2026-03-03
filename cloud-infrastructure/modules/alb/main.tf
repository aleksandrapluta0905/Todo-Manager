resource "tls_private_key" "cloud_private_key" {
  algorithm = "RSA"
  rsa_bits  = 4096
}

resource "tls_self_signed_cert" "cloud_cert" {
  private_key_pem = tls_private_key.cloud_private_key.private_key_pem

  subject {
    common_name  = var.alb_dns_name
    organization = var.cert_organization
  }

  validity_period_hours = var.cert_validity_hours

  allowed_uses = [
    "key_encipherment",
    "digital_signature",
    "server_auth",
  ]
}

resource "aws_acm_certificate" "cloud_cert" {
  private_key      = tls_private_key.cloud_private_key.private_key_pem
  certificate_body = tls_self_signed_cert.cloud_cert.cert_pem
}


resource "aws_lb" "main" {
  name               = "app-load-balancer"
  load_balancer_type = "application"
  security_groups    = [var.alb_sg]
  subnets            = var.subnet_ids

}

resource "aws_lb_target_group" "backend" {
  name        = "backend-target-group"
  port        = 8080
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"

}

resource "aws_lb_target_group" "frontend" {
  name        = "frontend-target-group"
  port        = 3000
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"

}


resource "aws_lb_listener" "https_main_listener" {
  load_balancer_arn = aws_lb.main.arn
  port              = 443
  protocol          = "HTTPS"
  certificate_arn   = aws_acm_certificate.cloud_cert.arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.frontend.arn
  }
}

resource "aws_lb_listener_rule" "backend_paths" {
  listener_arn = aws_lb_listener.https_main_listener.arn
  priority     = 1

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.backend.arn
  }

  condition {
    path_pattern {
      values = var.backend_path_patterns
    }
  }
}