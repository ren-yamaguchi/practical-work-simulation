variable "project" {
  type = string
}

variable "env" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "allowed_http_cidrs" {
  description = "HTTPアクセスを許可するCIDRのリスト"
  type        = list(string)
  default     = []
}
