output "instance_id" {
  description = "EC2インスタンスID"
  value       = aws_instance.web.id
}

output "public_ip" {
  description = "EC2パブリックIP(ブラウザ確認用)"
  value       = aws_instance.web.public_ip
}
