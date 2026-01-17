const DomainModel = require('../models/DomainModel');
const config = require('../../config/release.config');

class DomainController {
    constructor() {
        this.domainModel = new DomainModel();
        this.config = config;
    }

    // 注册新域名
    async registerDomain(req, res) {
        try {
            const { subdomain, password, email, phone } = req.body;
            
            // 创建域名记录
            const newDomain = await this.domainModel.createDomain(subdomain, password, {
                email: email || '',
                phone: phone || ''
            });

            res.status(201).json({
                success: true,
                message: '域名注册成功',
                data: {
                    id: newDomain.id,
                    subdomain: newDomain.subdomain,
                    fullDomain: newDomain.fullDomain,
                    createdAt: newDomain.ownerInfo.createdAt
                }
            });

        } catch (error) {
            console.error('域名注册错误:', error);
            
            if (error.message === '该子域名已被注册') {
                return res.status(409).json({
                    success: false,
                    error: '域名已存在',
                    message: '该子域名已被他人注册，请选择其他名称'
                });
            }
            
            res.status(500).json({
                success: false,
                error: '注册失败',
                message: error.message || '系统错误，请稍后重试'
            });
        }
    }

    // 验证域名密码并获取详情
    async getDomainDetails(req, res) {
        try {
            const { subdomain, password } = req.body;
            
            if (!subdomain || !password) {
                return res.status(400).json({
                    success: false,
                    error: '参数缺失',
                    message: '请提供域名和密码'
                });
            }

            const domainDetails = await this.domainModel.getDomainDetails(subdomain, password);
            
            // 隐藏敏感信息
            const safeDomainDetails = {
                id: domainDetails.id,
                subdomain: domainDetails.subdomain,
                fullDomain: domainDetails.fullDomain,
                ownerInfo: {
                    email: domainDetails.ownerInfo.email,
                    phone: domainDetails.ownerInfo.phone,
                    createdAt: domainDetails.ownerInfo.createdAt
                },
                dnsRecords: domainDetails.dnsRecords,
                isActive: domainDetails.isActive,
                lastAccessed: domainDetails.lastAccessed,
                lastModified: domainDetails.lastModified
            };

            res.json({
                success: true,
                data: safeDomainDetails
            });

        } catch (error) {
            console.error('获取域名详情错误:', error);
            
            if (error.message === '域名不存在') {
                return res.status(404).json({
                    success: false,
                    error: '域名不存在',
                    message: '未找到该域名'
                });
            }
            
            if (error.message === '密码错误') {
                return res.status(401).json({
                    success: false,
                    error: '密码错误',
                    message: '密码不正确'
                });
            }
            
            res.status(500).json({
                success: false,
                error: '获取详情失败',
                message: error.message || '系统错误'
            });
        }
    }

    // 更新DNS记录
    async updateDnsRecords(req, res) {
        try {
            const { subdomain, password, records } = req.body;
            
            if (!records || !Array.isArray(records)) {
                return res.status(400).json({
                    success: false,
                    error: '参数错误',
                    message: 'DNS记录格式不正确'
                });
            }

            // 验证DNS记录格式
            for (let record of records) {
                if (!record.type || !record.value) {
                    return res.status(400).json({
                        success: false,
                        error: 'DNS记录格式错误',
                        message: '每条记录必须包含类型和值'
                    });
                }
            }

            const updatedDomain = await this.domainModel.updateDnsRecords(subdomain, password, records);
            
            res.json({
                success: true,
                message: 'DNS记录更新成功',
                data: {
                    dnsRecords: updatedDomain.dnsRecords,
                    lastModified: updatedDomain.lastModified
                }
            });

        } catch (error) {
            console.error('更新DNS记录错误:', error);
            
            if (error.message === '域名不存在') {
                return res.status(404).json({
                    success: false,
                    error: '域名不存在',
                    message: '未找到该域名'
                });
            }
            
            if (error.message === '密码错误') {
                return res.status(401).json({
                    success: false,
                    error: '密码错误',
                    message: '密码不正确'
                });
            }
            
            res.status(500).json({
                success: false,
                error: '更新失败',
                message: error.message || '系统错误'
            });
        }
    }

    // 检查域名是否可用
    async checkDomainAvailability(req, res) {
        try {
            const { subdomain } = req.query;
            
            if (!subdomain) {
                return res.status(400).json({
                    success: false,
                    error: '参数缺失',
                    message: '请提供要检查的子域名'
                });
            }

            const isAvailable = !this.domainModel.isDomainExists(subdomain);
            
            res.json({
                success: true,
                data: {
                    subdomain: subdomain.toLowerCase(),
                    isAvailable: isAvailable,
                    fullDomain: `${subdomain.toLowerCase()}.${this.config.domainConfig.mainDomain}`
                }
            });

        } catch (error) {
            console.error('检查域名可用性错误:', error);
            res.status(500).json({
                success: false,
                error: '检查失败',
                message: error.message || '系统错误'
            });
        }
    }

    // 获取平台统计信息
    async getStatistics(req, res) {
        try {
            const stats = this.domainModel.getStatistics();
            
            res.json({
                success: true,
                data: stats
            });

        } catch (error) {
            console.error('获取统计信息错误:', error);
            res.status(500).json({
                success: false,
                error: '获取统计失败',
                message: error.message || '系统错误'
            });
        }
    }

    // 删除域名
    async deleteDomain(req, res) {
        try {
            const { subdomain, password } = req.body;
            
            const result = await this.domainModel.deleteDomain(subdomain, password);
            
            if (result) {
                res.json({
                    success: true,
                    message: '域名删除成功'
                });
            } else {
                res.status(500).json({
                    success: false,
                    error: '删除失败',
                    message: '删除域名时发生错误'
                });
            }

        } catch (error) {
            console.error('删除域名错误:', error);
            
            if (error.message === '域名不存在') {
                return res.status(404).json({
                    success: false,
                    error: '域名不存在',
                    message: '未找到该域名'
                });
            }
            
            if (error.message === '密码错误') {
                return res.status(401).json({
                    success: false,
                    error: '密码错误',
                    message: '密码不正确'
                });
            }
            
            res.status(500).json({
                success: false,
                error: '删除失败',
                message: error.message || '系统错误'
            });
        }
    }
}

module.exports = DomainController;