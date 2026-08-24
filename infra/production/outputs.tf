output "instance_id" {
  description = "本番EC2インスタンスID(GitHub Secretsに登録)"
  value       = module.ec2.instance_id
}

output "public_ip" {
  description = "本番EC2パブリックIP(ブラウザ確認用)"
  value       = module.ec2.public_ip
}

output "github_actions_role_arn" {
  description = "GitHub Actions用IAMロールARN(GitHub Secretsに登録)"
  value       = aws_iam_role.github_actions_production.arn
}
