variable "project" {
  type = string
}

variable "env" {
  type = string
}

variable "subnet_id" {
  type = string
}

variable "sg_id" {
  type = string
}

variable "ssh_public_key" {
  description = "EC2用SSH公開鍵の中身(~/.ssh/pws-ec2.pub)"
  type        = string
}

variable "instance_type" {
  type    = string
  default = "t3.small"
}
