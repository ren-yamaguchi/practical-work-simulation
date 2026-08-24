#!/bin/bash
set -eux

# Docker(compose含む)をインストール
curl -fsSL https://get.docker.com | sh
usermod -aG docker ubuntu

# デプロイ先フォルダを準備
mkdir -p /home/ubuntu/app
chown ubuntu:ubuntu /home/ubuntu/app
