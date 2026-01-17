#!/bin/bash
# CHY免费域名注册平台 - Linux/Mac启动脚本
# Version: 1.0.0
# Author: CHY Development Team

echo ""
echo "==============================================="
echo "    CHY免费域名注册平台 - 启动脚本"
echo "==============================================="
echo ""

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到Node.js，请先安装Node.js (v14.0.0或更高版本)"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

# 检查npm是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未找到npm，请检查Node.js安装"
    exit 1
fi

echo "✅ 检测到Node.js环境"
echo ""

# 检查package.json是否存在
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 未找到package.json文件"
    exit 1
fi

# 安装依赖（如果node_modules不存在）
if [ ! -d "node_modules" ]; then
    echo "📦 正在安装依赖包..."
    npm install
    if [ $? -neq 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
fi

# 检查数据目录是否存在，不存在则创建
if [ ! -d "data" ]; then
    mkdir -p data
    echo "✅ 创建数据目录"
fi

# 检查环境配置文件是否存在，不存在则创建示例文件
if [ ! -f ".env" ]; then
    echo "📝 创建示例环境配置文件..."
    cat > .env << EOF
# CHY免费域名注册平台环境配置

# 服务器配置
PORT=3000
NODE_ENV=production

# 域名配置
PRIMARY_DOMAIN=chy本尊.top
MAIN_DOMAIN=chy本尊.top

# 安全配置
SECRET_KEY=chy_domain_registration_platform_secret_key_2026
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# 数据存储配置
DATA_STORAGE_PATH=./data/domains.json

# CORS配置
ALLOWED_ORIGINS=http://localhost:3000,https://your-domain.com

# 腾讯云DNSPod配置
DNSPOD_SECRET_ID=
DNSPOD_SECRET_KEY=
DNSPOD_REGION=ap-beijing

# 其他配置
LOG_LEVEL=info
EOF
    echo ""
    echo "⚠️  请注意: 请编辑 .env 文件配置实际参数"
    echo "   DNSPOD_SECRET_ID 和 DNSPOD_SECRET_KEY 为可选参数"
    echo ""
fi

# 启动服务
echo "🚀 正在启动CHY域名注册平台..."
echo ""
echo "================================================="
echo "服务启动成功！"
echo ""
echo "访问地址: http://localhost:3000"
echo "或者: http://localhost:3000/freeyumingzhucei"
echo ""
echo "按 Ctrl+C 停止服务"
echo "================================================="
echo ""

# 启动应用
npm start