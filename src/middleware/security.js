const { RateLimiterMemory } = require('rate-limiter-flexible');

// 请求频率限制器
const rateLimiter = new RateLimiterMemory({
    points: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    duration: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000 // 15分钟
});

// 防止模拟请求的中间件
const antiSpoofMiddleware = (req, res, next) => {
    // 检查User-Agent
    const userAgent = req.get('User-Agent') || '';
    const suspiciousAgents = [
        'curl', 'wget', 'postman', 'insomnia', 'httpie',
        'python-requests', 'axios', 'fetch', 'node-fetch'
    ];
    
    const isSuspiciousAgent = suspiciousAgents.some(agent => 
        userAgent.toLowerCase().includes(agent.toLowerCase())
    );
    
    if (isSuspiciousAgent && !userAgent.includes('Mozilla')) {
        return res.status(403).json({
            error: '禁止模拟请求',
            message: '请使用标准浏览器访问'
        });
    }

    // 检查常见的自动化工具特征
    const headers = req.headers;
    if (headers['x-requested-with'] === 'XMLHttpRequest' && 
        !headers['x-requested-with-source']) {
        // 可能是自动化脚本
        return res.status(403).json({
            error: '检测到异常请求模式',
            message: '请求被拒绝'
        });
    }
    
    // 检查是否为标准浏览器请求
    const isBrowserRequest = userAgent.includes('Mozilla/') || userAgent.includes('Chrome') || userAgent.includes('Safari');
    const hasAcceptHeader = req.headers.accept && req.headers.accept.includes('text/html');
    const hasSecHeaders = req.headers['sec-ch-ua'] || req.headers['sec-fetch-site'];
    
    if (!isBrowserRequest && !hasAcceptHeader && !hasSecHeaders) {
        return res.status(403).json({
            error: '检测到非浏览器请求',
            message: '请使用标准浏览器访问'
        });
    }

    next();
};

// 请求频率限制中间件
const rateLimitMiddleware = async (req, res, next) => {
    try {
        const clientId = req.ip || req.connection.remoteAddress;
        await rateLimiter.consume(clientId);
        next();
    } catch (rejRes) {
        res.status(429).json({
            error: '请求过于频繁',
            message: '请稍后再试',
            retryAfter: Math.round(rejRes.msBeforeNext / 1000) || 1
        });
    }
};

// 域名格式验证中间件
const validateDomainFormat = (req, res, next) => {
    const { subdomain } = req.body;
    
    if (!subdomain) {
        return res.status(400).json({
            error: '缺少子域名参数',
            message: '请输入要注册的子域名'
        });
    }

    // 检查域名长度
    if (subdomain.length < 2 || subdomain.length > 63) {
        return res.status(400).json({
            error: '域名长度不符合要求',
            message: '子域名长度必须在2-63个字符之间'
        });
    }

    // 检查域名格式（使用环境变量中的正则表达式）
    const domainPattern = new RegExp(process.env.ALLOWED_SUBDOMAIN_PATTERN || '^[一-龥a-zA-Z0-9][一-龥a-zA-Z0-9-]{1,61}[一-龥a-zA-Z0-9]$');
    
    if (!domainPattern.test(subdomain)) {
        return res.status(400).json({
            error: '域名格式不正确',
            message: '子域名只能包含字母、数字和连字符，且不能以连字符开头或结尾'
        });
    }

    // 检查保留关键字
    const reservedWords = ['www', 'mail', 'admin', 'api', 'cdn', 'static', 'blog'];
    if (reservedWords.includes(subdomain.toLowerCase())) {
        return res.status(400).json({
            error: '该域名已被保留',
            message: '请选择其他域名'
        });
    }

    next();
};

// 密码强度验证中间件
const validatePasswordStrength = (req, res, next) => {
    const { password } = req.body;
    
    if (!password) {
        return res.status(400).json({
            error: '缺少密码参数',
            message: '请输入密码'
        });
    }

    // 密码强度检查
    if (password.length < 6) {
        return res.status(400).json({
            error: '密码太弱',
            message: '密码长度至少6位'
        });
    }

    // 检查是否包含常见弱密码
    const weakPasswords = ['123456', 'password', 'admin', 'root', '123456789'];
    if (weakPasswords.includes(password.toLowerCase())) {
        return res.status(400).json({
            error: '密码安全性不足',
            message: '请使用更复杂的密码'
        });
    }

    next();
};

// 输入清理和验证中间件
const sanitizeInput = (req, res, next) => {
    // 清理输入数据
    Object.keys(req.body).forEach(key => {
        if (typeof req.body[key] === 'string') {
            // 移除潜在的恶意字符
            req.body[key] = req.body[key]
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/javascript:/gi, '')
                .trim();
        }
    });

    // 清理查询参数
    Object.keys(req.query).forEach(key => {
        if (typeof req.query[key] === 'string') {
            req.query[key] = req.query[key].trim();
        }
    });

    next();
};

// CSRF保护检查（简化版）
const csrfProtection = (req, res, next) => {
    // 对于POST请求检查Referer头
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
        const referer = req.get('Referer');
        const host = req.get('Host');
        
        if (referer) {
            try {
                const refererUrl = new URL(referer);
                if (refererUrl.host !== host) {
                    return res.status(403).json({
                        error: 'CSRF攻击检测',
                        message: '请求来源验证失败'
                    });
                }
            } catch (e) {
                return res.status(400).json({
                    error: '无效的请求来源',
                    message: '请通过正常渠道提交请求'
                });
            }
        }
    }
    next();
};

module.exports = {
    antiSpoofMiddleware,
    rateLimitMiddleware,
    validateDomainFormat,
    validatePasswordStrength,
    sanitizeInput,
    csrfProtection
};