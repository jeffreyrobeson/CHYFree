const tencentcloud = require("tencentcloud-sdk-nodejs");
const DnspodClient = tencentcloud.dnspod.v20210323.Client;

class TencentDNSManager {
    constructor() {
        // 从环境变量获取腾讯云凭证
        this.secretId = process.env.TENCENT_SECRET_ID;
        this.secretKey = process.env.TENCENT_SECRET_KEY;
        
        if (!this.secretId || !this.secretKey) {
            throw new Error('请在.env文件中配置腾讯云凭证');
        }

        // 初始化客户端
        this.client = new DnspodClient({
            credential: {
                secretId: this.secretId,
                secretKey: this.secretKey,
            },
            region: "ap-beijing", // DNSPod不需要特定region
            profile: {
                httpProfile: {
                    endpoint: "dnspod.tencentcloudapi.com",
                },
            },
        });

        this.domain = process.env.PRIMARY_DOMAIN || 'chy本尊.top';
    }

    // 获取域名ID
    async getDomainId() {
        try {
            const params = {
                Offset: 0,
                Limit: 100
            };
            
            const data = await this.client.DescribeDomainList(params);
            
            const domainInfo = data.DomainList.find(d => d.Name === this.domain);
            if (!domainInfo) {
                throw new Error(`未找到域名: ${this.domain}`);
            }
            
            return domainInfo.DomainId;
        } catch (error) {
            console.error('获取域名ID失败:', error);
            throw error;
        }
    }

    // 检查记录是否存在
    async recordExists(subdomain, recordType, recordValue) {
        try {
            const domainId = await this.getDomainId();
            const params = {
                Domain: this.domain,
                DomainId: domainId,
                SubDomain: subdomain,
                RecordType: recordType
            };
            
            const data = await this.client.DescribeRecordList(params);
            
            return data.RecordList.some(record => 
                record.Value === recordValue && record.Type === recordType
            );
        } catch (error) {
            console.error('检查记录存在性失败:', error);
            return false;
        }
    }

    // 创建DNS记录
    async createRecord(subdomain, recordType, recordValue, recordLine = '默认') {
        try {
            // 先检查记录是否已存在
            if (await this.recordExists(subdomain, recordType, recordValue)) {
                console.log(`记录已存在: ${subdomain}.${this.domain} -> ${recordValue}`);
                return true;
            }

            const domainId = await this.getDomainId();
            const params = {
                Domain: this.domain,
                DomainId: domainId,
                SubDomain: subdomain,
                RecordType: recordType,
                RecordLine: recordLine,
                Value: recordValue,
                TTL: 600
            };
            
            const data = await this.client.CreateRecord(params);
            console.log(`成功创建记录: ${subdomain}.${this.domain} -> ${recordValue}`);
            return data.RecordId;
        } catch (error) {
            console.error('创建DNS记录失败:', error);
            throw error;
        }
    }

    // 更新DNS记录
    async updateRecord(recordId, subdomain, recordType, recordValue, recordLine = '默认') {
        try {
            const domainId = await this.getDomainId();
            const params = {
                Domain: this.domain,
                DomainId: domainId,
                RecordId: recordId,
                SubDomain: subdomain,
                RecordType: recordType,
                RecordLine: recordLine,
                Value: recordValue,
                TTL: 600
            };
            
            await this.client.ModifyRecord(params);
            console.log(`成功更新记录: ${subdomain}.${this.domain} -> ${recordValue}`);
            return true;
        } catch (error) {
            console.error('更新DNS记录失败:', error);
            throw error;
        }
    }

    // 删除DNS记录
    async deleteRecord(recordId) {
        try {
            const domainId = await this.getDomainId();
            const params = {
                Domain: this.domain,
                DomainId: domainId,
                RecordId: recordId
            };
            
            await this.client.DeleteRecord(params);
            console.log(`成功删除记录 ID: ${recordId}`);
            return true;
        } catch (error) {
            console.error('删除DNS记录失败:', error);
            throw error;
        }
    }

    // 获取子域名的所有记录
    async getSubdomainRecords(subdomain) {
        try {
            const domainId = await this.getDomainId();
            const params = {
                Domain: this.domain,
                DomainId: domainId,
                SubDomain: subdomain
            };
            
            const data = await this.client.DescribeRecordList(params);
            return data.RecordList || [];
        } catch (error) {
            console.error('获取子域名记录失败:', error);
            return [];
        }
    }

    // 批量创建记录
    async batchCreateRecords(subdomain, records) {
        const results = [];
        
        for (const record of records) {
            try {
                const recordId = await this.createRecord(
                    subdomain,
                    record.type,
                    record.value,
                    record.line || '默认'
                );
                results.push({
                    success: true,
                    record: record,
                    recordId: recordId
                });
            } catch (error) {
                results.push({
                    success: false,
                    record: record,
                    error: error.message
                });
            }
        }
        
        return results;
    }

    // 测试连接
    async testConnection() {
        try {
            const domainId = await this.getDomainId();
            console.log(`✅ 腾讯云DNS连接成功`);
            console.log(`域名: ${this.domain}`);
            console.log(`域名ID: ${domainId}`);
            return true;
        } catch (error) {
            console.error('❌ 腾讯云DNS连接失败:', error.message);
            return false;
        }
    }
}

module.exports = TencentDNSManager;