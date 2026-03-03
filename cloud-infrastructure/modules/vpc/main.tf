data "aws_availability_zones" "available" {
  state = "available"
}

resource "aws_vpc" "custom_vpc" {
  cidr_block = var.vpc_cidr_block
}

resource "aws_internet_gateway" "cloud_internet_gateway" {
  vpc_id = aws_vpc.custom_vpc.id
}

resource "aws_eip" "nat" {
  domain = "vpc"
}

resource "aws_subnet" "public_subnets" {
  count                   = 2
  vpc_id                  = aws_vpc.custom_vpc.id
  cidr_block = cidrsubnet(var.vpc_cidr_block, 8, count.index)
  availability_zone = element(data.aws_availability_zones.available.names, count.index)
  map_public_ip_on_launch = true
}

resource "aws_nat_gateway" "cloud_nat_gateway" {
  allocation_id = aws_eip.nat.id
  subnet_id = aws_subnet.public_subnets[0].id
  depends_on = [aws_internet_gateway.cloud_internet_gateway]
}

resource "aws_subnet" "private_subnets" {
  count  = 2
  vpc_id = aws_vpc.custom_vpc.id
  cidr_block = cidrsubnet(var.vpc_cidr_block, 8, count.index + 2)
  availability_zone = element(data.aws_availability_zones.available.names, count.index)
}

resource "aws_route_table" "public_route_table" {
  vpc_id = aws_vpc.custom_vpc.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.cloud_internet_gateway.id
  }
}

resource "aws_route_table" "private_route_table" {
  vpc_id = aws_vpc.custom_vpc.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.cloud_nat_gateway.id
  }
}

resource "aws_route_table_association" "public" {
  count          = 2
  subnet_id      = aws_subnet.public_subnets[count.index].id
  route_table_id = aws_route_table.public_route_table.id
}

resource "aws_route_table_association" "private" {
  count          = 2
  subnet_id      = aws_subnet.private_subnets[count.index].id
  route_table_id = aws_route_table.private_route_table.id
}
