const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const TencentDNSManager = require('../utils/TencentDNSManager');
const TencentEdgeOneManager = require('../utils/TencentEdgeOneManager');
const config = require('../../config/release.config');

class DomainModel {
    constructor() {
        this.dataPath = config.storage.filePath;
        this.dnsManager = null;
        this.edgeOneManager = null;
        this.config = config;
        this.initDNSManager();
        this.initEdgeOneManager();
        this.ensureDataFile();
    }

    // 初始化DNS管理器
    initDNSManager() {
        try {
            this.dnsManager = new TencentDNSManager();
            console.log('✅ DNS管理器初始化成功');
        } catch (error) {
            console.warn('⚠️ DNS管理器初始化失败:', error.message);
            console.log('ℹ️ 系统将以离线模式运行（仅本地存储）');
        }
    }

    // 初始化EdgeOne管理器
    initEdgeOneManager() {
        try {
            this.edgeOneManager = new TencentEdgeOneManager();
            if (this.edgeOneManager.isEnabled()) {
                console.log('✅ EdgeOne管理器初始化成功');
            } else {
                console.log('ℹ️ EdgeOne管理器未配置');
            }
        } catch (error) {
            console.warn('⚠️ EdgeOne管理器初始化失败:', error.message);
            console.log('ℹ️ 系统将继续运行，但不包含EdgeOne功能');
        }
    }

    // 确保数据文件存在
    ensureDataFile() {
        const dir = path.dirname(this.dataPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        if (!fs.existsSync(this.dataPath)) {
            fs.writeFileSync(this.dataPath, JSON.stringify([], null, 2));
        }
    }

    // 读取所有域名数据
    getAllDomains() {
        try {
            const data = fs.readFileSync(this.dataPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('读取域名数据失败:', error);
            return [];
        }
    }

    // 保存域名数据
    saveDomains(domains) {
        try {
            fs.writeFileSync(this.dataPath, JSON.stringify(domains, null, 2));
            return true;
        } catch (error) {
            console.error('保存域名数据失败:', error);
            return false;
        }
    }

    // 检查子域名是否已存在
    isDomainExists(subdomain) {
        const domains = this.getAllDomains();
        // 使用Unicode归一化处理中文字符
        const normalizedSubdomain = subdomain.toLowerCase().normalize('NFKC');
        
        // 检查是否包含禁用词
        if (this.config.domainConfig.forbiddenWords.some(word => 
            normalizedSubdomain.toLowerCase().includes(word))) {
            throw new Error('域名包含禁用词汇');
        }
        
        // 检查长度
        if (normalizedSubdomain.length > this.config.domainConfig.maxSubdomainLength) {
            throw new Error(`域名长度超过限制（最大${this.config.domainConfig.maxSubdomainLength}字符）`);
        }
        
        // 检查字符是否符合要求
        if (!this.config.domainConfig.allowedCharacters.test(normalizedSubdomain)) {
            throw new Error('域名包含非法字符');
        }
        
        return domains.some(domain => 
            domain.subdomain.toLowerCase().normalize('NFKC') === normalizedSubdomain
        );
    }

    // 同步DNS记录到真实DNS服务
    async syncDNSToRealService(subdomain, dnsRecords) {
        const results = [];
        
        // 同步到DNSPod
        if (this.dnsManager) {
            try {
                // 先获取现有记录
                const existingRecords = await this.dnsManager.getSubdomainRecords(subdomain);
                
                // 删除旧记录
                for (const record of existingRecords) {
                    await this.dnsManager.deleteRecord(record.RecordId);
                }

                // 创建新记录
                const dnsResults = await this.dnsManager.batchCreateRecords(subdomain, dnsRecords);
                
                const successCount = dnsResults.filter(r => r.success).length;
                const totalCount = dnsResults.length;
                
                console.log(`📊 DNSPod同步结果: ${successCount}/${totalCount} 条记录同步成功`);
                
                results.push({
                    provider: 'DNSPod',
                    success: successCount > 0,
                    message: `DNSPod: 成功同步 ${successCount}/${totalCount} 条DNS记录`,
                    details: dnsResults
                });
            } catch (error) {
                console.error('DNSPod同步失败:', error);
                results.push({
                    provider: 'DNSPod',
                    success: false,
                    message: `DNSPod同步失败: ${error.message}`,
                    error: error.message
                });
            }
        }
        
        // 同步到EdgeOne
        if (this.edgeOneManager && this.edgeOneManager.isEnabled()) {
            try {
                // 将DNS记录转换为EdgeOne格式
                const edgeOneRecords = dnsRecords.map(record => ({
                    name: `${subdomain}.${this.config.domainConfig.mainDomain}`,
                    type: record.type,
                    content: record.value,
                    ttl: record.ttl || 600
                }));
                
                const edgeOneResults = await this.edgeOneManager.batchCreateRecords(edgeOneRecords);
                
                console.log(`📊 EdgeOne同步结果: ${edgeOneResults.summary}`);
                
                results.push({
                    provider: 'EdgeOne',
                    success: edgeOneResults.success,
                    message: `EdgeOne: ${edgeOneResults.summary}`,
                    details: edgeOneResults.results
                });
            } catch (error) {
                console.error('EdgeOne同步失败:', error);
                results.push({
                    provider: 'EdgeOne',
                    success: false,
                    message: `EdgeOne同步失败: ${error.message}`,
                    error: error.message
                });
            }
        }
        
        // 如果都没有配置，返回本地存储信息
        if (results.length === 0) {
            console.log('ℹ️ 未配置任何外部DNS服务，仅使用本地存储');
            return { 
                success: true, 
                message: '仅使用本地存储，未配置外部DNS服务',
                details: []
            };
        }
        
        const overallSuccess = results.some(r => r.success);
        
        return {
            success: overallSuccess,
            message: `多DNS服务同步完成: ${results.map(r => r.message).join('; ')}`,
            details: results
        };
    }

    // 创建新域名记录
    async createDomain(subdomain, password, ownerInfo = {}) {
        // 检查域名是否已存在
        if (this.isDomainExists(subdomain)) {
            throw new Error('该子域名已被注册');
        }

        // 加密密码
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 对中文域名进行处理
        const normalizedSubdomain = subdomain.toLowerCase().normalize('NFKC');

        const newDomain = {
            id: this.generateId(),
            subdomain: normalizedSubdomain,
            fullDomain: `${normalizedSubdomain}.${this.config.domainConfig.mainDomain}`,
            password: hashedPassword,
            ownerInfo: {
                email: ownerInfo.email || '',
                phone: ownerInfo.phone || '',
                createdAt: new Date().toISOString(),
                ...ownerInfo
            },
            dnsRecords: [
                // 默认不设置任何记录，让用户自由配置
                // 小白用户可以留空或添加简单的CNAME记录指向托管服务
            ],
            isActive: true,
            lastAccessed: new Date().toISOString()
        };

        const domains = this.getAllDomains();
        domains.push(newDomain);
        
        if (this.saveDomains(domains)) {
            // 尝试同步到真实DNS服务
            const syncResult = await this.syncDNSToRealService(subdomain, newDomain.dnsRecords);
            
            return {
                ...newDomain,
                dnsSyncResult: syncResult
            };
        } else {
            throw new Error('保存域名信息失败');
        }
    }

    // 验证域名密码
    async verifyDomainPassword(subdomain, password) {
        const domains = this.getAllDomains();
        // 使用Unicode归一化处理中文字符
        const normalizedSubdomain = subdomain.toLowerCase().normalize('NFKC');
        const domain = domains.find(d => 
            d.subdomain.toLowerCase().normalize('NFKC') === normalizedSubdomain
        );
        
        if (!domain) {
            throw new Error('域名不存在');
        }

        const isValid = await bcrypt.compare(password, domain.password);
        if (isValid) {
            // 更新最后访问时间
            domain.lastAccessed = new Date().toISOString();
            this.saveDomains(domains);
        }
        
        return isValid;
    }

    // 获取域名详情（需要密码验证）
    async getDomainDetails(subdomain, password) {
        const isValid = await this.verifyDomainPassword(subdomain, password);
        if (!isValid) {
            throw new Error('密码错误');
        }

        const domains = this.getAllDomains();
        // 使用Unicode归一化处理中文字符
        const normalizedSubdomain = subdomain.toLowerCase().normalize('NFKC');
        const domain = domains.find(d => 
            d.subdomain.toLowerCase().normalize('NFKC') === normalizedSubdomain
        );
        return domain;
    }

    // 更新DNS记录
    async updateDnsRecords(subdomain, password, records) {
        const isValid = await this.verifyDomainPassword(subdomain, password);
        if (!isValid) {
            throw new Error('密码错误');
        }

        const domains = this.getAllDomains();
        // 使用Unicode归一化处理中文字符
        const normalizedSubdomain = subdomain.toLowerCase().normalize('NFKC');
        const domainIndex = domains.findIndex(d => 
            d.subdomain.toLowerCase().normalize('NFKC') === normalizedSubdomain
        );
        
        if (domainIndex !== -1) {
            domains[domainIndex].dnsRecords = records;
            domains[domainIndex].lastModified = new Date().toISOString();
            
            if (this.saveDomains(domains)) {
                // 同步到真实DNS服务
                const syncResult = await this.syncDNSToRealService(subdomain, records);
                
                return {
                    ...domains[domainIndex],
                    dnsSyncResult: syncResult
                };
            } else {
                throw new Error('更新DNS记录失败');
            }
        } else {
            throw new Error('域名不存在');
        }
    }

    // 删除域名
    async deleteDomain(subdomain, password) {
        const isValid = await this.verifyDomainPassword(subdomain, password);
        if (!isValid) {
            throw new Error('密码错误');
        }

        // 先从真实DNS服务删除记录
        if (this.dnsManager) {
            try {
                const existingRecords = await this.dnsManager.getSubdomainRecords(subdomain);
                for (const record of existingRecords) {
                    await this.dnsManager.deleteRecord(record.RecordId);
                }
                console.log(`✅ 已从DNSPod服务删除子域名: ${subdomain}`);
            } catch (error) {
                console.error('删除DNSPod记录失败:', error);
            }
        }
        
        // 从EdgeOne删除记录
        if (this.edgeOneManager && this.edgeOneManager.isEnabled()) {
            try {
                // 获取EdgeOne中的DNS记录并删除
                const records = await this.edgeOneManager.getDNSRecords(`${subdomain}.${this.config.domainConfig.mainDomain}`);
                if (records.success && records.result) {
                    for (const record of records.result) {
                        await this.edgeOneManager.deleteDNSRecord(record.id);
                    }
                    console.log(`✅ 已从EdgeOne服务删除子域名: ${subdomain}`);
                }
            } catch (error) {
                console.error('删除EdgeOne记录失败:', error);
            }
        }

        const domains = this.getAllDomains();
        // 使用Unicode归一化处理中文字符
        const normalizedSubdomain = subdomain.toLowerCase().normalize('NFKC');
        const filteredDomains = domains.filter(d => 
            d.subdomain.toLowerCase().normalize('NFKC') !== normalizedSubdomain
        );
        
        return this.saveDomains(filteredDomains);
    }

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 获取域名统计信息
    getStatistics() {
        const domains = this.getAllDomains();
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        
        return {
            totalDomains: domains.length,
            activeDomains: domains.filter(d => d.isActive).length,
            recentRegistrations: domains.filter(d => 
                new Date(d.ownerInfo.createdAt) > thirtyDaysAgo
            ).length,
            dnsSyncEnabled: !!this.dnsManager
        };
    }

    // 测试DNS连接
    async testDNSConnection() {
        if (!this.dnsManager) {
            return {
                success: false,
                message: 'DNS管理器未配置'
            };
        }
        
        return await this.dnsManager.testConnection();
    }
}

module.exports = DomainModel;