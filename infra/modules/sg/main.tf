# terraform apply を実行した端末のグローバルIPを自動取得
data "http" "myip" {
  url = "https://checkip.amazonaws.com"
}

locals {
  # 過去に登録したIP一覧 + 現在実行中のIPを合わせた許可リスト
  all_http_cidrs = concat(
    var.allowed_http_cidrs,
    ["${chomp(data.http.myip.response_body)}/32"]
  )
}

resource "aws_security_group" "web" {
  name        = "${var.project}-${var.env}-sg"
  description = "${var.env} web server"
  vpc_id      = var.vpc_id

  # HTTP: 許可IPリスト(自動取得したIP + 過去に登録したIP)からのみ
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = local.all_http_cidrs
  }

  # ポート22(SSH)は開放しない。EC2への接続はSSM ProxyCommand経由

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "${var.project}-${var.env}-sg" }
}
