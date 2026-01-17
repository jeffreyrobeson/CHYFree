/**
 * CHY免费域名注册平台 - 发布版本配置
 * Release Configuration for CHY Domain Registration Platform
 */

module.exports = {
    // 版本信息
    version: '1.0.0',
    releaseDate: '2026-01-17',
    
    // 服务器配置
    server: {
        port: process.env.PORT || 3000,
        host: process.env.HOST || '0.0.0.0',
        basePath: '/freeyumingzhucei'
    },
    
    // 域名配置
    domainConfig: {
        mainDomain: process.env.MAIN_DOMAIN || 'chy本尊.top',
        maxSubdomainLength: 50,
        allowedCharacters: /^[a-zA-Z0-9\u4e00-\u9fa5_-]+$/, // 支持中文、英文字母、数字、连字符、下划线
        forbiddenWords: ['admin', 'api', 'www', 'mail', 'ftp', 'test']
    },
    
    // 安全配置
    security: {
        rateLimit: {
            windowMs: 15 * 60 * 1000, // 15分钟
            max: 100 // 每个IP最多100次请求
        },
        password: {
            minLength: 6,
            maxLength: 128,
            requireComplexity: false // 简单密码即可，方便用户记忆
        },
        cors: {
            origin: '*', // 生产环境中建议设置具体域名
            credentials: true
        }
    },
    
    // DNS配置
    dns: {
        // 腾讯云DNSPod配置
        dnspod: {
            secretId: process.env.DNSPOD_SECRET_ID,
            secretKey: process.env.DNSPOD_SECRET_KEY,
            region: process.env.DNSPOD_REGION || 'ap-beijing'
        },
        
        // 默认DNS服务器列表
        publicDnsServers: [
            { provider: '114 DNS', ip: '114.114.114.114', description: '中国电信公共DNS' },
            { provider: '114 DNS', ip: '114.114.115.115', description: '中国电信公共DNS' },
            { provider: 'Alibaba Cloud', ip: '223.5.5.5', description: '阿里云公共DNS' },
            { provider: 'Alibaba Cloud', ip: '223.6.6.6', description: '阿里云公共DNS' },
            { provider: 'Baidu', ip: '180.76.76.76', description: '百度公共DNS' },
            { provider: 'Sina', ip: '101.226.4.6', description: '新浪公共DNS' },
            { provider: 'Sogou', ip: '123.125.81.6', description: '搜狗公共DNS' },
            { provider: 'CNNIC', ip: '112.124.47.27', description: 'CNNIC公共DNS' },
            { provider: 'JD', ip: '114.215.126.16', description: '京东公共DNS' },
            { provider: 'NetEase', ip: '52.80.66.66', description: '网易公共DNS' },
            { provider: '360', ip: '117.50.11.11', description: '360公共DNS' },
            { provider: '360', ip: '117.50.10.10', description: '360公共DNS' },
            { provider: 'Tencent', ip: '52.80.52.52', description: '腾讯公共DNS' },
            { provider: 'CNC', ip: '218.30.118.6', description: '中国网通公共DNS' },
            { provider: 'CMCC', ip: '140.207.198.6', description: '中国移动公共DNS' }
        ]
    },
    
    // 数据存储配置
    storage: {
        filePath: './data/domains.json',
        backupEnabled: true,
        backupInterval: 24 * 60 * 60 * 1000 // 24小时备份一次
    },
    
    // 日志配置
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        maxSize: '20m',
        maxFiles: '14d'
    },
    
    // 性能配置
    performance: {
        cacheEnabled: true,
        cacheTTL: 5 * 60 * 1000, // 5分钟缓存
        compression: true
    }
};