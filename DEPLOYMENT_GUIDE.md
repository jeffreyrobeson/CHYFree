# CHY免费域名注册平台部署指南

## 部署方式

### 1. 本地测试部署
仅使用本地存储，无需配置真实DNS服务：
```bash
npm install
npm start
```

### 2. 生产环境部署（推荐）
配置真实DNS服务以实现全球域名解析：

#### 步骤1：准备主域名
- 确保拥有一个真实域名（如 `yourdomain.com`）
- 在域名注册商处配置DNS服务器为DNSPod或Cloudflare

#### 步骤2：配置腾讯云DNSPod
1. 注册腾讯云账号
2. 开通DNSPod服务
3. 获取SecretId和SecretKey
4. 在`.env`文件中配置：
```env
TENCENT_SECRET_ID=你的腾讯云SecretId
TENCENT_SECRET_KEY=你的腾讯云SecretKey
PRIMARY_DOMAIN=yourdomain.com
```

#### 步骤3：域名所有权验证
- 在DNSPod中添加域名
- 配置必要的NS记录指向DNSPod

## 真实域名工作原理

### 本地存储 vs 真实DNS
- **本地存储**：管理用户注册信息、密码、权限等
- **真实DNS**：处理域名解析，确保全球可达

### DNS记录同步流程
1. 用户注册子域名（如 `test.yourdomain.com`）
2. 系统在本地创建记录
3. （如果配置了真实DNS）同步DNS记录到真实DNS服务
4. 全球用户可以访问该子域名

## 域名托管建议

为获得最佳性能和稳定性，建议用户将域名托管到专业DNS服务商：

### Cloudflare（推荐）
- 免费CDN加速
- DDoS防护
- SSL证书
- 全球节点

### DNSPod
- 国内访问速度快
- 腾讯云原生集成
- 稳定可靠

### 阿里云DNS
- 企业级稳定性
- 完整的监控
- 高可用性

### 腾讯云EdgeOne
- **智能DNS解析**：基于用户地理位置的智能调度
- **DDoS防护**：提供T级抗DDoS攻击能力
- **全球加速**：通过全球节点提供低延迟访问
- **SSL证书**：免费提供SSL证书
- **WAF防护**：内置Web应用防火墙
- **Bot管理**：智能识别和管理机器人流量

## 安全考虑

- 所有密码使用bcrypt加密
- 防止模拟请求和自动化攻击
- 请求频率限制
- 输入验证和净化

## 故障排除

### DNS同步失败
- 检查API密钥是否正确
- 确认域名已在DNS服务商处添加
- 检查网络连接

### 域名不可访问
- 验证NS记录是否正确指向DNS服务商
- 检查DNS传播状态
- 确认DNS记录已创建

## 部署命令

### npm脚本部署
系统提供多种部署相关的npm脚本：

```bash
# 查看EdgeOne部署指南
npm run docs:edgeone

# 部署到不同平台
npm run deploy:vercel      # 部署到Vercel
npm run deploy:cloudflare  # 部署到Cloudflare
npm run deploy:edgeone     # EdgeOne部署说明
```

## 扩展功能

### 多DNS服务商支持
系统架构支持集成多个DNS服务商：
- AWS Route53
- Google Cloud DNS
- Azure DNS
- 自定义DNS API

### 腾讯云EdgeOne集成
系统支持与腾讯云EdgeOne深度集成：
- **DNS管理**：自动同步DNS记录
- **安全防护**：DDoS防护、WAF、Bot管理
- **全球加速**：智能调度和CDN加速
- **监控告警**：实时监控域名解析状态

### 域名交易功能
- 域名转让
- 域名出售
- 域名拍卖

## 总结

CHY免费域名注册平台提供了一套完整的解决方案，既可以在本地运行进行测试，也可以配置真实DNS服务实现生产环境的完整功能。用户注册的域名在系统中是真实有效的，通过配置真实DNS服务可以实现全球解析。