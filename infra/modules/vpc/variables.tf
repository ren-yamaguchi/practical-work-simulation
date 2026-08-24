variable "project" {
  description = "プロジェクト名(リソース名の接頭辞)"
  type        = string
}

variable "env" {
  description = "環境名(staging / production)"
  type        = string
}

variable "aws_region" {
  description = "AWSリージョン"
  type        = string
}
