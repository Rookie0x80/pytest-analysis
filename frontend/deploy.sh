#!/bin/bash

# Pytest Mock 平台部署脚本
# 用于构建和部署到 /pytest/mock 路径

set -e  # 遇到错误立即退出

npm run build

scp -r dist/* root@10.74.57.39:/var/www/html/pytest/mock/