const express = require('express');
const router = express.Router();
const DomainController = require('../controllers/DomainController');
const { 
    antiSpoofMiddleware,
    rateLimitMiddleware,
    validateDomainFormat,
    validatePasswordStrength,
    sanitizeInput,
    csrfProtection
} = require('../middleware/security');

const domainController = new DomainController();

// 应用全局安全中间件
router.use(antiSpoofMiddleware);
router.use(rateLimitMiddleware);
router.use(sanitizeInput);
router.use(csrfProtection);

// 健康检查接口
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'CHY域名注册平台'
    });
});

// 获取平台统计信息
router.get('/statistics', domainController.getStatistics.bind(domainController));

// 检查域名可用性
router.get('/check-availability', domainController.checkDomainAvailability.bind(domainController));

// 注册新域名
router.post('/register', 
    validateDomainFormat,
    validatePasswordStrength,
    domainController.registerDomain.bind(domainController)
);

// 获取域名详情
router.post('/details', domainController.getDomainDetails.bind(domainController));

// 更新DNS记录
router.put('/dns-records', domainController.updateDnsRecords.bind(domainController));

// 删除域名
router.delete('/delete', domainController.deleteDomain.bind(domainController));

module.exports = router;