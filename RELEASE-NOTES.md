# CHY免费域名注册平台 - 发布版本

版本: v1.0.0  
发布时间: 2026年1月17日  
作者: CHY开发团队

## 🚀 产品特性

### 核心功能
- **免费二级域名注册**: 用户可免费注册 xxx.chy本尊.top 格式的二级域名
- **中文域名支持**: 支持中文、英文字母、数字、连字符、下划线组合的域名
- **密码保护机制**: 注册后设置密码，后续可通过密码管理域名
- **多路径访问**: 支持根路径和 /freeyumingzhucei 路径访问
- **DNS管理集成**: 集成腾讯云DNSPod API，支持真实域名解析

### 安全特性
- **防模拟保护**: 防止自动化脚本恶意注册
- **频率限制**: 每个IP每15分钟最多100次请求
- **输入验证**: 严格验证域名格式和内容
- **密码加密**: 使用bcrypt加密存储用户密码
- **CORS保护**: 限制跨域请求来源

### 用户体验
- **科技感界面**: 现代化设计，动态背景，霓虹效果
- **响应式布局**: 适配桌面和移动端设备
- **多语言支持**: 支持中文界面
- **引导教程**: 提供详细的域名托管教程
- **DNS服务器列表**: 内置常用公共DNS服务器IP

## 📋 技术规格

### 前端技术栈
- HTML5 + CSS3 + JavaScript ES6+
- 原生API调用，无额外框架依赖
- 响应式设计，支持现代浏览器

### 后端技术栈
- Node.js + Express.js
- JSON文件数据库（轻量级存储）
- bcrypt密码加密
- 腾讯云DNSPod API集成

### 系统要求
- Node.js v14.0.0 或更高版本
- 至少50MB可用磁盘空间
- 128MB RAM（推荐256MB+）

## 🚀 快速部署

### 环境准备
1. 安装Node.js (v14.0.0+)
2. 下载项目文件
3. 安装依赖: `npm install`

### 配置文件
编辑 `.env` 文件配置以下参数：
```
PRIMARY_DOMAIN=chy本尊.top
PORT=3000
NODE_ENV=production
DNSPOD_SECRET_ID=your_secret_id
DNSPOD_SECRET_KEY=your_secret_key
```

### 启动服务
```bash
npm start
```

服务将在 http://localhost:3000 启动

## 🔧 高级配置

### 自定义域名
修改 `config/release.config.js` 中的 `mainDomain` 参数

### DNS设置
- 支持腾讯云DNSPod API
- 配置 `DNSPOD_SECRET_ID` 和 `DNSPOD_SECRET_KEY` 环境变量
- 离线模式下仍可使用基本功能

### 安全设置
- 密码最小长度: 6位（可在配置中调整）
- 请求频率限制: 15分钟内100次（可在配置中调整）
- 禁用关键词: admin, api, www, mail, ftp, test

## 📖 使用指南

### 域名注册流程
1. 访问网站（支持根路径或 /freeyumingzhucei 路径）
2. 输入想要的二级域名名称
3. 点击"检查域名可用性"
4. 如果可用，设置管理密码
5. 点击"注册域名"
6. 注册成功后，域名信息将保存

### 域名管理流程
1. 访问 /manage/yourdomain 页面
2. 输入注册时设置的密码
3. 可查看和管理域名信息
4. 支持DNS记录管理（需配置DNS API）

### 域名托管
- 提供Cloudflare、DNSPod、阿里云等托管教程
- 内置常用DNS服务器IP列表
- 支持自定义DNS记录

## 🔗 访问路径

- **首页**: http://localhost:3000 或 http://localhost:3000/freeyumingzhucei
- **域名注册**: http://localhost:3000/
- **管理页面**: http://localhost:3000/manage/[域名]
- **托管教程**: http://localhost:3000/tutorial
- **DNS信息**: http://localhost:3000/dns-info
- **DNS服务器列表**: http://localhost:3000/dns-servers

## ⚠️ 注意事项

1. **生产环境部署**:
   - 修改CORS配置，限制允许的域名
   - 配置HTTPS证书
   - 设置反向代理（如Nginx）

2. **安全性**:
   - 妥善保管DNS API密钥
   - 定期备份域名数据
   - 监控异常访问行为

3. **性能优化**:
   - 启用Gzip压缩
   - 配置CDN加速
   - 优化静态资源加载

## 📞 技术支持

如有问题，请联系开发团队或查阅官方文档。

## 📄 开源许可

本项目仅供学习和研究使用，不得用于商业用途。