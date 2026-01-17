# CHY免费域名注册平台

<div align="center">

![CHY Domain Registration](https://placehold.co/800x200/1a1a2e/00dbde?text=CHY+免费域名注册平台)

**🚀 一站式免费域名注册与管理系统 | 支持中文域名 | 科技感界面设计**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](RELEASE-NOTES.md)
[![Node.js](https://img.shields.io/badge/node->=14.0.0-brightgreen.svg)](https://nodejs.org/)

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://gitee.com/CHYbenzun666/CHYFreeyumingzhuce&env=PRIMARY_DOMAIN,PORT,NODE_ENV,TENCENT_SECRET_ID,TENCENT_SECRET_KEY&envDescription=Environment%20variables%20for%20the%20domain%20registration%20platform&envLink=https://gitee.com/CHYbenzun666/CHYFreeyumingzhuce/blob/main/.env)
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://gitee.com/CHYbenzun666/CHYFreeyumingzhuce)

</div>

---

## 🚀 一键部署

点击下方按钮快速部署到腾讯云EdgeOne平台：
[Deploy to Tencent Cloud EdgeOne](https://console.cloud.tencent.com/edgeone)

### 支持的部署平台
- **Vercel**：一键部署，自动构建，CDN加速（需要Fork到你的GitHud账号）
- **Cloudflare Workers**：全球边缘网络，低延迟访问（需要Fork到你的GitHud账号）
- **腾讯云EdgeOne**：智能DNS解析，DDoS防护，全球加速（需要Fork到你的GitHud/Gitee账号）

## 关于域名真实性

本平台使用本地存储管理用户注册的子域名信息，同时支持与真实DNS服务集成。用户注册的子域名（如 `xxx.chy本尊.top`）在本地系统中是唯一的，可通过配置真实DNS服务实现全球解析。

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

### 云端部署
一键部署到以下平台：

**Vercel部署**：
```bash
# 通过Vercel CLI部署
vercel --prod
```

**Cloudflare Workers部署**：
```bash
# 安装wrangler
npm install -g wrangler

# 登录并部署
wrangler deploy
```

**腾讯云EdgeOne部署**：
```bash
# 1. 在腾讯云控制台开通EdgeOne服务
# 2. 添加域名到EdgeOne
# 3. 配置源站为部署的应用服务器
# 4. 配置SSL证书
# 5. 启用DDoS防护和WAF安全功能

# 环境变量配置
EDGEONE_ZONE_ID=your_zone_id
EDGEONE_API_TOKEN=your_api_token
EDGEONE_ACCOUNT_ID=your_account_id
```

**EdgeOne控制台配置**：
1. 登录腾讯云控制台，进入EdgeOne服务
2. 添加需要加速的域名
3. 配置源站信息（指向应用部署的服务器IP或域名）
4. 配置HTTPS证书（可使用EdgeOne提供的免费证书）
5. 启用DDoS防护、WAF等安全功能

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

#### Docker部署
```bash
# 构建镜像
npm run docker:build

# 运行容器
npm run docker:run

# 或使用Docker Compose
npm run docker:compose
```

### 访问应用
启动后访问以下任一地址：
- http://localhost:3000
- http://localhost:3000/freeyumingzhucei

---

## 🔧 配置说明

### 环境变量

#### 本地部署
```env
PRIMARY_DOMAIN=chy本尊.top          # 主域名
PORT=3000                          # 服务端口
NODE_ENV=production               # 运行环境
DNSPOD_SECRET_ID=your_secret_id   # DNSPod API密钥（可选）
DNSPOD_SECRET_KEY=your_secret_key # DNSPod API密钥（可选）
ALLOWED_ORIGINS=http://localhost:3000 # 允许的来源
```

#### 云端部署
云端部署时，这些环境变量将通过平台控制台配置：
- **Vercel**：在项目设置中添加环境变量
- **Cloudflare Workers**：在wrangler.toml中配置
- **腾讯云EdgeOne**：在EdgeOne控制台的回源配置中设置环境变量

#### 腾讯云EdgeOne特殊配置
如需使用腾讯云EdgeOne的完整功能，还需配置：
- **ZONE_ID**：域名空间ID
- **API_TOKEN**：访问令牌
- **ACCOUNT_ID**：账户ID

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

### 云端部署后访问
1. 部署完成后获取平台分配的域名
2. 访问平台首页
3. 配置环境变量中的PRIMARY_DOMAIN为主域名
4. 系统即可开始运行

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
- 科技感UI设计

### 后端
- Node.js + Express.js
- JSON文件数据库
- bcrypt密码加密
- 腾讯云DNSPod API

### 云端部署支持
- **Vercel**：Serverless部署，自动扩缩容
- **Cloudflare Workers**：边缘计算，全球低延迟
- **腾讯云EdgeOne**：智能DNS解析、DDoS防护、全球加速
- **Docker容器化**：支持容器化部署

---

## 📄 许可证

本项目仅供学习和研究使用，不得用于商业用途。

---

## ☁️ 云端部署优势

### 性能优化
- **全球CDN**：通过Vercel、Cloudflare、腾讯云EdgeOne等平台的全球CDN网络，确保全球用户快速访问
- **边缘计算**：利用边缘节点处理请求，降低延迟
- **智能调度**：EdgeOne提供基于用户位置的智能DNS解析
- **自动扩缩容**：根据流量自动调整资源

### 安全性
- **DDoS防护**：腾讯云EdgeOne提供高达T级的DDoS防护
- **HTTPS**：自动配置SSL证书
- **WAF防护**：Web应用防火墙保护
- **智能安全**：EdgeOne提供Bot管理、CC防护等高级安全功能

### 可靠性
- **高可用架构**：EdgeOne提供99.9%的服务可用性保障
- **多线路接入**：支持BGP多线接入，确保全国访问质量

## 🤝 贡献

欢迎提交Issue和Pull Request来改进项目。

## 📚 更多文档

- [部署指南](DEPLOYMENT_GUIDE.md)
- [腾讯云EdgeOne部署指南](EDGEONE_DEPLOYMENT.md)
- [真实域名集成说明](REAL_DOMAIN_INTEGRATION.md)

---

<div align="center">

**CHY免费域名注册平台 v1.0.0**  
*让每个人都能拥有自己的域名*

</div>