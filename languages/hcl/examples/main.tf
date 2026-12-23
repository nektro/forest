terraform {
  required_version = ">= 1.8"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

variable "instance_count" {
  type    = number
  default = 2

  validation {
    condition     = var.instance_count > 0 && var.instance_count <= 10
    error_message = "Between 1 and 10 instances."
  }
}

locals {
  name = "web-${terraform.workspace}"
  tags = {
    Project = "forest"
    Owner   = "platform"
  }
  # Every subnet, keyed by availability zone.
  subnets = { for s in data.aws_subnet.all : s.availability_zone => s.id... }
}

resource "aws_instance" "web" {
  count         = var.instance_count
  ami           = data.aws_ami.ubuntu.id
  instance_type = count.index == 0 ? "t3.small" : "t3.micro"
  subnet_id     = values(local.subnets)[count.index % length(local.subnets)][0]

  user_data = <<-EOT
    #!/bin/bash
    echo "Hello from ${local.name}-${count.index}" > /var/www/index.html
    %{ for port in [80, 443] ~}
    ufw allow ${port}
    %{ endfor ~}
  EOT

  tags = merge(local.tags, { Name = "${local.name}-${count.index}" })

  lifecycle {
    create_before_destroy = true
  }
}

output "ids" {
  value = aws_instance.web[*].id
}
