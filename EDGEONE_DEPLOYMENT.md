# 腾讯云EdgeOne部署指南

## 简介

腾讯云EdgeOne是腾讯云提供的全球应用优化解决方案，集成了智能DNS解析、DDoS防护、Web应用防火墙(WAF)、Bot管理和全球加速等功能。本文档介绍如何将CHY免费域名注册平台部署到腾讯云EdgeOne。

## 功能特性

### 智能DNS解析
- 基于用户地理位置的智能调度
- 支持多种负载均衡策略
- 实时监控节点健康状态

### 安全防护
- **DDoS防护**：提供T级抗DDoS攻击能力
- **WAF防护**：防御SQL注入、XSS等Web攻击
- **Bot管理**：智能识别和管理机器人流量
- **CC防护**：防御CC攻击

### 性能优化
- **全球加速**：通过全球节点提供低延迟访问
- **智能缓存**：支持多种缓存策略
- **HTTP/2支持**：提升传输效率
- **压缩优化**：自动内容压缩

## 部署步骤

### 1. 准备工作
1. 注册腾讯云账号
2. 开通EdgeOne服务
3. 准备一个域名（例如：yourdomain.com）

### 2. 获取必要信息
1. 登录腾讯云控制台
2. 进入EdgeOne控制台
3. 记录以下信息：
   - Account ID（账户ID）
   - Zone ID（域名空间ID）
   - API Token（访问令牌）

### 3. 配置环境变量
在项目中配置以下环境变量：

```env
# EdgeOne配置
EDGEONE_ZONE_ID=your_zone_id
EDGEONE_API_TOKEN=your_api_token
EDGEONE_ACCOUNT_ID=your_account_id

# 主域名配置
PRIMARY_DOMAIN=yourdomain.com

# 服务器配置
PORT=3000
NODE_ENV=production
```

### 4. 部署应用
选择以下任一方式部署应用：

#### 方式一：自托管服务器
1. 将应用部署到您的服务器
2. 确保服务器对外暴露指定端口（默认3000）

#### 方式二：容器化部署
```bash
# 构建并运行Docker容器
docker build -t chy-domain-registration .
docker run -d -p 3000:3000 \
  -e EDGEONE_ZONE_ID=your_zone_id \
  -e EDGEONE_API_TOKEN=your_api_token \
  -e EDGEONE_ACCOUNT_ID=your_account_id \
  -e PRIMARY_DOMAIN=yourdomain.com \
  chy-domain-registration
```

### 5. 配置EdgeOne
1. 登录腾讯云控制台
2. 进入EdgeOne服务
3. 点击"添加域名"
4. 输入您的域名（例如：yourdomain.com）
5. 配置源站信息：
   - 源站类型：IP源站
   - 源站IP：您的服务器IP地址
   - 源站端口：3000
6. 配置端口转发：
   - HTTP端口：80 -> 3000
   - HTTPS端口：443 -> 3000

### 6. DNS解析配置
1. 在您的域名注册商处修改DNS服务器
2. 使用EdgeOne提供的DNS服务器地址
3. 等待DNS生效（通常需要几分钟到几小时）

## 高级配置

### 安全配置
1. 进入"安全配置"页面
2. 开启WAF防护
3. 配置CC防护规则
4. 设置Bot管理策略

### 缓存配置
1. 进入"缓存配置"页面
2. 设置静态资源缓存规则
3. 配置缓存刷新策略

### 证书配置
1. 进入"证书管理"页面
2. 申请免费SSL证书或上传自有证书
3. 绑定到您的域名

## 监控与维护

### 实时监控
- 查看访问量、流量等实时数据
- 监控节点健康状态
- 观察安全事件

### 日志分析
- 访问日志：分析用户行为
- 安全日志：追踪攻击事件
- 错误日志：排查系统问题

### 故障处理
- 检查源站连通性
- 验证环境变量配置
- 查看安全防护日志

## 最佳实践

1. **安全优先**：始终开启WAF和DDoS防护
2. **HTTPS**：强制使用HTTPS协议
3. **缓存策略**：合理设置缓存时间
4. **监控告警**：设置关键指标告警
5. **定期更新**：及时更新系统和依赖

## 常见问题

### Q: 部署后无法访问？
A: 检查以下几点：
- 确认服务器应用已正常启动
- 验证防火墙设置是否开放端口
- 检查DNS解析是否生效
- 确认EdgeOne源站配置是否正确

### Q: SSL证书配置失败？
A: 确认：
- 域名已正确指向EdgeOne DNS服务器
- 域名备案信息完整（如适用）
- 未超过证书申请频率限制

### Q: 安全防护误拦截？
A: 调整WAF规则或添加白名单规则。

## 联系支持

如需技术支持，请联系腾讯云官方客服或查看官方文档。

---

通过腾讯云EdgeOne部署，您的CHY免费域名注册平台将获得全球加速、高级安全防护和稳定可靠的访问体验。