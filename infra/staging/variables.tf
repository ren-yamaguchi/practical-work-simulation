variable "aws_region" {
  type    = string
  default = "ap-northeast-1"
}

variable "project" {
  type    = string
  default = "practical-work-simulation"
}

variable "ssh_public_key" {
  description = "EC2用SSH公開鍵の中身(~/.ssh/pws-ec2.pub)"
  type        = string
}

variable "allowed_http_cidrs" {
  description = "HTTPアクセスを許可するCIDRのリスト(過去に実行した場所のIP)"
  type        = list(string)
  default     = []
}

variable "github_repository" {
  description = "GitHubリポジトリ(owner/repo形式)"
  type        = string
}
