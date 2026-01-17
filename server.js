require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

// 导入配置
const config = require('./config/release.config');

// 导入模型和工具
const DomainModel = require('./src/models/DomainModel');
const TencentDNSManager = require('./src/utils/TencentDNSManager');
const apiRoutes = require('./src/routes/api');

const app = express();
const PORT = config.server.port;

// 中间件配置
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// CORS配置
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
app.use(cors({
    origin: function(origin, callback) {
        // 允许没有origin的请求（如移动应用或curl）
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('不允许的请求来源'));
        }
    },
    credentials: true
}));

// 设置基础路径
const basePath = config.server.basePath;

// 初始化DNS管理器
let dnsManager;
try {
    dnsManager = new TencentDNSManager();
    console.log('✅ DNS管理器初始化成功');
} catch (error) {
    console.warn('⚠️ DNS管理器初始化失败，使用离线模式:', error.message);
    dnsManager = null;
}

// 静态文件服务
app.use(basePath, express.static(path.join(__dirname, 'public')));

// 为了支持在子路径下运行，也需要将根路径映射到public
app.use(express.static(path.join(__dirname, 'public')));

// API路由
app.use(`${basePath}/api`, apiRoutes);
app.use('/api', apiRoutes); // 保持向后兼容

// 主页路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 基础路径主页路由
app.get('/freeyumingzhucei', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 管理页面路由
app.get('/manage/:subdomain', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'manage.html'));
});

// 基础路径管理页面路由
app.get('/freeyumingzhucei/manage/:subdomain', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'manage.html'));
});

// 托管教程页面路由
app.get('/tutorial', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tutorial.html'));
});

// 基础路径托管教程页面路由
app.get('/freeyumingzhucei/tutorial', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tutorial.html'));
});

// DNS信息页面路由
app.get('/dns-info', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dns-info.html'));
});

// DNS服务器列表页面路由
app.get('/dns-servers', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dns-servers.html'));
});

// 基础路径DNS服务器列表页面路由
app.get('/freeyumingzhucei/dns-servers', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dns-servers.html'));
});

// 基础路径DNS信息页面路由
app.get('/freeyumingzhucei/dns-info', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dns-info.html'));
});

// 404处理
app.use((req, res) => {
    res.status(404).json({
        error: '页面未找到',
        message: '请求的资源不存在'
    });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    
    // CORS错误处理
    if (err.message === '不允许的请求来源') {
        return res.status(403).json({
            error: 'CORS错误',
            message: '请求来源不被允许'
        });
    }
    
    res.status(500).json({
        error: '服务器内部错误',
        message: process.env.NODE_ENV === 'development' ? err.message : '系统繁忙，请稍后重试'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 CHY域名注册平台启动成功`);
    console.log(`📡 服务器运行在端口: ${PORT}`);
    console.log(`🌐 主域名: ${config.domainConfig.mainDomain}`);
    console.log(`🔧 运行环境: ${process.env.NODE_ENV || 'production'}`);
    console.log(`📅 启动时间: ${new Date().toLocaleString('zh-CN')}`);
    console.log(`📋 版本信息: v${config.version} (${config.releaseDate})`);
    console.log(`🔒 安全配置: 密码最小长度${config.security.password.minLength}位`);
    console.log(`💾 存储位置: ${config.storage.filePath}`);
    if(dnsManager) {
        console.log(`🌍 DNS管理: 已连接到DNSPod服务`);
    } else {
        console.log(`🌍 DNS管理: 离线模式运行`);
    }
});

module.exports = app;