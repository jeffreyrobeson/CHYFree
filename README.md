# CHY免费域名注册平台

<div align="center">

![CHY Domain Registration](https://placehold.co/800x200/1a1a2e/00dbde?text=CHY+免费域名注册平台)

**🚀 一站式免费域名注册与管理系统 | 支持中文域名 | 科技感界面设计**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](RELEASE-NOTES.md)
[![Node.js](https://img.shields.io/badge/node->=14.0.0-brightgreen.svg)](https://nodejs.org/)

</div>

---

## ✨ 项目特色

### 🌐 免费二级域名注册
- 用户可免费注册 `xxx.chy本尊.top` 格式的二级域名
- 支持中文、英文字母、数字、连字符、下划线组合
- 简单易用的注册流程，无需登录

### 🔐 安全密码保护
- 注册后设置专属密码
- 通过密码访问域名管理页面
- bcrypt加密存储，保障数据安全

### 🎨 现代化界面设计
- 科技感十足的动态背景
- 霓虹灯效果和渐变色彩
- 响应式布局，适配各种设备

### 🌍 DNS管理集成
- 集成腾讯云DNSPod API
- 支持真实域名解析
- 提供多种DNS服务器选项

---

## 🚀 快速开始

### 环境要求
- Node.js >= 14.0.0
- Windows/Linux/macOS

### 安装部署

#### Windows一键部署
```cmd
# 双击运行部署脚本
./deploy.bat
```

#### 手动部署
```bash
# 克隆项目
git clone <repository-url>
cd CHY免费域名注册

# 安装依赖
npm install

# 创建数据目录
mkdir data

# 配置环境变量
cp .env.example .env  # 编辑配置文件

# 启动服务
npm start
```

### 访问应用
启动后访问以下任一地址：
- http://localhost:3000
- http://localhost:3000/freeyumingzhucei

---

## 🔧 配置说明

### 环境变量
```env
PRIMARY_DOMAIN=chy本尊.top          # 主域名
PORT=3000                          # 服务端口
NODE_ENV=production               # 运行环境
DNSPOD_SECRET_ID=your_secret_id   # DNSPod API密钥（可选）
DNSPOD_SECRET_KEY=your_secret_key # DNSPod API密钥（可选）
ALLOWED_ORIGINS=http://localhost:3000 # 允许的来源
```

### 主要配置文件
- `config/release.config.js` - 发布版本配置
- `server.js` - 主服务器文件
- `public/css/style.css` - 主题样式

---

## 📋 功能列表

### 核心功能
- [x] 免费域名注册
- [x] 中文域名支持
- [x] 密码保护机制
- [x] 域名管理页面
- [x] DNS记录管理
- [x] 多路径访问支持

### 安全特性
- [x] 防模拟保护
- [x] 请求频率限制
- [x] 输入验证
- [x] 密码加密
- [x] CORS保护

### 用户体验
- [x] 科技感界面
- [x] 响应式设计
- [x] 域名托管教程
- [x] DNS服务器列表
- [x] 引导式操作

---

## 📖 使用指南

### 注册域名
1. 访问网站首页
2. 输入想要的二级域名名称
3. 检查域名可用性
4. 设置管理密码
5. 完成注册

### 管理域名
1. 访问 `/manage/yourdomain` 页面
2. 输入注册时设置的密码
3. 查看和管理域名信息

### 域名托管
- 提供Cloudflare、DNSPod、阿里云等托管教程
- 内置常用DNS服务器IP列表
- 支持自定义DNS记录

---

## 🌐 访问路径

| 功能 | 路径 |
|------|------|
| 首页 | `/` 或 `/freeyumingzhucei` |
| 域名注册 | `/` |
| 管理页面 | `/manage/:subdomain` |
| 托管教程 | `/tutorial` |
| DNS信息 | `/dns-info` |
| DNS服务器列表 | `/dns-servers` |

---

## 🛠️ 技术栈

### 前端
- HTML5 + CSS3 + JavaScript ES6+
- 原生API调用
- 响应式设计

### 后端
- Node.js + Express.js
- JSON文件数据库
- bcrypt密码加密
- 腾讯云DNSPod API

---

## 📄 许可证

本项目仅供学习和研究使用，不得用于商业用途。

---

## 🤝 贡献

欢迎提交Issue和Pull Request来改进项目。

---

<div align="center">

**CHY免费域名注册平台 v1.0.0**  
*让每个人都能拥有自己的域名*

</div>