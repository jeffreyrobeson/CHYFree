@echo off
REM CHY免费域名注册平台 - Windows部署脚本
REM Version: 1.0.0
REM Author: CHY Development Team

echo.
echo ===============================================
echo    CHY免费域名注册平台 - 部署脚本
echo ===============================================
echo.

REM 检查Node.js是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到Node.js，请先安装Node.js (v14.0.0或更高版本)
    echo    下载地址: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查npm是否安装
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到npm，请检查Node.js安装
    pause
    exit /b 1
)

echo ✅ 检测到Node.js环境
echo.

REM 检查package.json是否存在
if not exist "package.json" (
    echo ❌ 错误: 未找到package.json文件
    pause
    exit /b 1
)

REM 安装依赖
echo 📦 正在安装依赖包...
npm install
if %errorlevel% neq 0 (
    echo ❌ 依赖安装失败
    pause
    exit /b 1
)

REM 检查数据目录是否存在，不存在则创建
if not exist "data" (
    mkdir data
    echo ✅ 创建数据目录
)

REM 检查环境配置文件是否存在，不存在则创建示例文件
if not exist ".env" (
    echo 📝 创建示例环境配置文件...
    echo PRIMARY_DOMAIN=chy本尊.top >> .env
    echo PORT=3000 >> .env
    echo NODE_ENV=production >> .env
    echo DNSPOD_SECRET_ID= >> .env
    echo DNSPOD_SECRET_KEY= >> .env
    echo ALLOWED_ORIGINS=http://localhost:3000 >> .env
    echo.
    echo ⚠️  请注意: 请编辑 .env 文件配置实际参数
    echo    DNSPOD_SECRET_ID 和 DNSPOD_SECRET_KEY 为可选参数
    echo.
)

REM 启动服务
echo 🚀 正在启动CHY域名注册平台...
echo.
echo =================================================
echo 服务启动成功！
echo.
echo 访问地址: http://localhost:3000
echo 或者: http://localhost:3000/freeyumingzhucei
echo.
echo 按 Ctrl+C 停止服务
echo =================================================
echo.

REM 启动应用
npm start