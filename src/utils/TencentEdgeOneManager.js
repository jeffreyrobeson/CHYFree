const axios = require('axios');

class TencentEdgeOneManager {
    constructor() {
        // 从环境变量获取腾讯云EdgeOne凭证
        this.apiToken = process.env.EDGEONE_API_TOKEN;
        this.zoneId = process.env.EDGEONE_ZONE_ID;
        this.accountId = process.env.EDGEONE_ACCOUNT_ID;
        
        if (!this.apiToken || !this.zoneId || !this.accountId) {
            console.log('⚠️ EdgeOne配置不完整，跳过EdgeOne集成');
            this.enabled = false;
        } else {
            this.enabled = true;
            this.baseURL = `https://api.cloudflare.com/client/v4/zones/${this.zoneId}`;
        }
    }

    // 检查是否已启用EdgeOne
    isEnabled() {
        return this.enabled;
    }

    // 创建DNS记录
    async createDNSRecord(name, type, content, ttl = 600) {
        if (!this.enabled) {
            return { success: false, message: 'EdgeOne未配置' };
        }

        try {
            const response = await axios.post(
                `${this.baseURL}/dns_records`,
                {
                    type: type,
                    name: name,
                    content: content,
                    ttl: ttl,
                    proxied: true // 启用CDN加速
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                console.log(`✅ EdgeOne DNS记录创建成功: ${name} -> ${content}`);
                return { 
                    success: true, 
                    result: response.data.result,
                    message: 'DNS记录创建成功'
                };
            } else {
                console.error('❌ EdgeOne DNS记录创建失败:', response.data.errors);
                return { 
                    success: false, 
                    message: response.data.errors[0]?.message || '创建失败' 
                };
            }
        } catch (error) {
            console.error('❌ EdgeOne DNS记录创建错误:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.errors?.[0]?.message || error.message 
            };
        }
    }

    // 更新DNS记录
    async updateDNSRecord(recordId, name, type, content, ttl = 600) {
        if (!this.enabled) {
            return { success: false, message: 'EdgeOne未配置' };
        }

        try {
            const response = await axios.put(
                `${this.baseURL}/dns_records/${recordId}`,
                {
                    type: type,
                    name: name,
                    content: content,
                    ttl: ttl,
                    proxied: true
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                console.log(`✅ EdgeOne DNS记录更新成功: ${name} -> ${content}`);
                return { 
                    success: true, 
                    result: response.data.result,
                    message: 'DNS记录更新成功'
                };
            } else {
                console.error('❌ EdgeOne DNS记录更新失败:', response.data.errors);
                return { 
                    success: false, 
                    message: response.data.errors[0]?.message || '更新失败' 
                };
            }
        } catch (error) {
            console.error('❌ EdgeOne DNS记录更新错误:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.errors?.[0]?.message || error.message 
            };
        }
    }

    // 删除DNS记录
    async deleteDNSRecord(recordId) {
        if (!this.enabled) {
            return { success: false, message: 'EdgeOne未配置' };
        }

        try {
            const response = await axios.delete(
                `${this.baseURL}/dns_records/${recordId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                console.log(`✅ EdgeOne DNS记录删除成功: ${recordId}`);
                return { 
                    success: true, 
                    message: 'DNS记录删除成功'
                };
            } else {
                console.error('❌ EdgeOne DNS记录删除失败:', response.data.errors);
                return { 
                    success: false, 
                    message: response.data.errors[0]?.message || '删除失败' 
                };
            }
        } catch (error) {
            console.error('❌ EdgeOne DNS记录删除错误:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.errors?.[0]?.message || error.message 
            };
        }
    }

    // 获取DNS记录列表
    async getDNSRecords(name = null, type = null) {
        if (!this.enabled) {
            return { success: false, message: 'EdgeOne未配置' };
        }

        try {
            const params = {};
            if (name) params.name = name;
            if (type) params.type = type;

            const response = await axios.get(`${this.baseURL}/dns_records`, {
                headers: {
                    'Authorization': `Bearer ${this.apiToken}`,
                    'Content-Type': 'application/json'
                },
                params: params
            });

            if (response.data.success) {
                console.log(`✅ EdgeOne DNS记录获取成功`);
                return { 
                    success: true, 
                    result: response.data.result,
                    message: 'DNS记录获取成功'
                };
            } else {
                console.error('❌ EdgeOne DNS记录获取失败:', response.data.errors);
                return { 
                    success: false, 
                    message: response.data.errors[0]?.message || '获取失败' 
                };
            }
        } catch (error) {
            console.error('❌ EdgeOne DNS记录获取错误:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.errors?.[0]?.message || error.message 
            };
        }
    }

    // 测试连接
    async testConnection() {
        if (!this.enabled) {
            return { success: false, message: 'EdgeOne未配置' };
        }

        try {
            const response = await axios.get(`${this.baseURL}`, {
                headers: {
                    'Authorization': `Bearer ${this.apiToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.success) {
                console.log('✅ 腾讯云EdgeOne连接测试成功');
                console.log(`Zone: ${response.data.result.name}`);
                return { 
                    success: true, 
                    message: 'EdgeOne连接正常',
                    zone: response.data.result.name
                };
            } else {
                console.error('❌ 腾讯云EdgeOne连接测试失败:', response.data.errors);
                return { 
                    success: false, 
                    message: response.data.errors[0]?.message || '连接失败' 
                };
            }
        } catch (error) {
            console.error('❌ 腾讯云EdgeOne连接测试错误:', error.response?.data || error.message);
            return { 
                success: false, 
                message: error.response?.data?.errors?.[0]?.message || error.message 
            };
        }
    }

    // 批量创建DNS记录
    async batchCreateRecords(records) {
        if (!this.enabled) {
            return { success: false, message: 'EdgeOne未配置' };
        }

        const results = [];
        for (const record of records) {
            const result = await this.createDNSRecord(
                record.name,
                record.type,
                record.content,
                record.ttl || 600
            );
            results.push({
                record: record,
                ...result
            });
        }

        const successCount = results.filter(r => r.success).length;
        console.log(`📊 EdgeOne批量创建结果: ${successCount}/${results.length} 成功`);

        return {
            success: successCount > 0,
            results: results,
            summary: `成功创建 ${successCount}/${results.length} 条记录`
        };
    }
}

module.exports = TencentEdgeOneManager;