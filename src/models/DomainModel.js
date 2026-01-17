const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const TencentDNSManager = require('../utils/TencentDNSManager');
const config = require('../../config/release.config');

class DomainModel {
    constructor() {
        this.dataPath = config.storage.filePath;
        this.dnsManager = null;
        this.config = config;
        this.initDNSManager();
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
        if (!this.dnsManager) {
            console.log('ℹ️ DNS管理器未配置，跳过真实DNS同步');
            return { success: false, message: 'DNS管理器未配置' };
        }

        try {
            // 先获取现有记录
            const existingRecords = await this.dnsManager.getSubdomainRecords(subdomain);
            
            // 删除旧记录
            for (const record of existingRecords) {
                await this.dnsManager.deleteRecord(record.RecordId);
            }

            // 创建新记录
            const results = await this.dnsManager.batchCreateRecords(subdomain, dnsRecords);
            
            const successCount = results.filter(r => r.success).length;
            const totalCount = results.length;
            
            console.log(`📊 DNS同步结果: ${successCount}/${totalCount} 条记录同步成功`);
            
            return {
                success: successCount > 0,
                message: `成功同步 ${successCount}/${totalCount} 条DNS记录`,
                details: results
            };
        } catch (error) {
            console.error('DNS同步失败:', error);
            return {
                success: false,
                message: `DNS同步失败: ${error.message}`,
                error: error.message
            };
        }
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
                console.log(`✅ 已从真实DNS服务删除子域名: ${subdomain}`);
            } catch (error) {
                console.error('删除真实DNS记录失败:', error);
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