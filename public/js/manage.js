// 域名管理页面JavaScript
class DomainManagementApp {
    constructor() {
        this.currentSubdomain = this.getSubdomainFromUrl();
        this.domainData = null;
        this.dnsRecordsChanged = false;
        this.init();
    }

    init() {
        this.updatePageTitle();
        this.bindEvents();
        this.setupDNSManagement();
    }

    // 从URL获取子域名
    getSubdomainFromUrl() {
        const pathParts = window.location.pathname.split('/');
        // 解码URL中的中文字符
        return decodeURIComponent(pathParts[pathParts.length - 1]);
    }

    // 更新页面标题和显示
    updatePageTitle() {
        document.getElementById('domainDisplay').textContent = 
            `管理域名: ${this.currentSubdomain}.chy本尊.top`;
    }

    // 绑定事件
    bindEvents() {
        // 身份验证表单
        document.getElementById('authForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuthentication();
        });

        // 添加DNS记录按钮
        document.getElementById('addRecordBtn').addEventListener('click', () => {
            this.addDNSRecord();
        });

        document.getElementById('addFirstRecord').addEventListener('click', () => {
            this.addDNSRecord();
        });

        // 保存DNS记录按钮
        document.getElementById('saveDnsBtn').addEventListener('click', () => {
            this.saveDNSRecords();
        });

        // 查看托管教程按钮
        document.getElementById('tutorialBtn').addEventListener('click', () => {
            this.goToTutorial();
        });

        // 删除域名按钮
        document.getElementById('deleteDomainBtn').addEventListener('click', () => {
            this.showDeleteConfirmation();
        });

        // 删除确认模态框
        document.getElementById('cancelDelete').addEventListener('click', () => {
            this.hideDeleteConfirmation();
        });

        document.getElementById('confirmDelete').addEventListener('click', () => {
            this.confirmDeleteDomain();
        });
    }

    // 显示通知
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // 设置按钮加载状态
    setButtonLoading(button, loading) {
        const btnText = button.querySelector('.btn-text');
        const btnLoading = button.querySelector('.btn-loading');
        
        if (loading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    // 显示加载遮罩
    showLoading(message = '加载中...') {
        const loadingOverlay = document.createElement('div');
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.innerHTML = `
            <div class="spinner"></div>
            <span>${message}</span>
        `;
        document.body.appendChild(loadingOverlay);
    }

    // 隐藏加载遮罩
    hideLoading() {
        const loadingOverlay = document.querySelector('.loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.remove();
        }
    }

    // 处理身份验证
    async handleAuthentication() {
        const authForm = document.getElementById('authForm');
        const authBtn = authForm.querySelector('button[type="submit"]');
        const password = document.getElementById('authPassword').value;

        if (!password) {
            this.showNotification('请输入密码', 'error');
            return;
        }

        this.setButtonLoading(authBtn, true);
        this.showLoading('正在验证身份...');

        try {
            // 根据当前路径决定API请求路径
            const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
            const response = await fetch(`${basePath}/api/details`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    subdomain: this.currentSubdomain,
                    password: password
                })
            });

            const result = await response.json();

            if (result.success) {
                this.domainData = result.data;
                this.showDomainInfo();
                this.populateDomainDetails();
                this.populateDNSRecords();
                this.showNotification('身份验证成功', 'success');
            } else {
                this.showNotification(`验证失败：${result.message}`, 'error');
            }

        } catch (error) {
            console.error('身份验证请求失败:', error);
            this.showNotification('网络错误，请稍后重试', 'error');
        } finally {
            this.setButtonLoading(authBtn, false);
            this.hideLoading();
        }
    }

    // 显示域名信息区域
    showDomainInfo() {
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('domainInfoSection').style.display = 'block';
    }

    // 填充域名基本信息
    populateDomainDetails() {
        const data = this.domainData;
        
        document.getElementById('fullDomain').textContent = data.fullDomain;
        document.getElementById('createdAt').textContent = 
            new Date(data.ownerInfo.createdAt).toLocaleString('zh-CN');
        document.getElementById('lastAccessed').textContent = 
            new Date(data.lastAccessed).toLocaleString('zh-CN');
        document.getElementById('status').textContent = data.isActive ? '活跃' : '非活跃';
        document.getElementById('status').className = 
            data.isActive ? 'value status-active' : 'value status-inactive';
    }

    // 设置DNS管理功能
    setupDNSManagement() {
        // 监听DNS表格变化
        const tableBody = document.getElementById('dnsTableBody');
        const observer = new MutationObserver(() => {
            this.markDNSSaveNeeded();
        });
        
        observer.observe(tableBody, {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true
        });
    }

    // 标记DNS需要保存
    markDNSSaveNeeded() {
        this.dnsRecordsChanged = true;
        const saveBtn = document.getElementById('saveDnsBtn');
        saveBtn.disabled = false;
    }

    // 填充DNS记录
    populateDNSRecords() {
        const tableBody = document.getElementById('dnsTableBody');
        const emptyState = document.getElementById('emptyDnsState');
        const records = this.domainData.dnsRecords || [];

        tableBody.innerHTML = '';

        if (records.length === 0) {
            emptyState.style.display = 'block';
            document.querySelector('.dns-table').style.display = 'none';
            return;
        }

        emptyState.style.display = 'none';
        document.querySelector('.dns-table').style.display = 'table';

        records.forEach((record, index) => {
            this.addDNSRecordRow(record, index);
        });
    }

    // 添加DNS记录行
    addDNSRecordRow(record = {}, index = null) {
        const tableBody = document.getElementById('dnsTableBody');
        const rowIndex = index !== null ? index : tableBody.children.length;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <select class="record-input record-type" data-row="${rowIndex}">
                    <option value="A" ${record.type === 'A' ? 'selected' : ''}>A</option>
                    <option value="CNAME" ${record.type === 'CNAME' ? 'selected' : ''}>CNAME</option>
                    <option value="TXT" ${record.type === 'TXT' ? 'selected' : ''}>TXT</option>
                    <option value="MX" ${record.type === 'MX' ? 'selected' : ''}>MX</option>
                </select>
            </td>
            <td><input type="text" class="record-input record-host" value="${record.host || '@'}" data-row="${rowIndex}" placeholder="@"></td>
            <td><input type="text" class="record-input record-value" value="${record.value || ''}" data-row="${rowIndex}" placeholder="记录值"></td>
            <td><input type="number" class="record-input record-ttl" value="${record.ttl || 600}" data-row="${rowIndex}" min="60" max="86400"></td>
            <td><button class="delete-record-btn" data-row="${rowIndex}">删除</button></td>
        `;

        tableBody.appendChild(row);

        // 绑定删除按钮事件
        row.querySelector('.delete-record-btn').addEventListener('click', (e) => {
            e.target.closest('tr').remove();
            this.reindexDNSRows();
            this.markDNSSaveNeeded();
        });

        // 绑定输入事件
        const inputs = row.querySelectorAll('.record-input');
        inputs.forEach(input => {
            input.addEventListener('input', () => this.markDNSSaveNeeded());
        });
    }

    // 重新索引DNS行
    reindexDNSRows() {
        const rows = document.querySelectorAll('#dnsTableBody tr');
        rows.forEach((row, index) => {
            const inputs = row.querySelectorAll('.record-input');
            inputs.forEach(input => {
                input.setAttribute('data-row', index);
            });
            const deleteBtn = row.querySelector('.delete-record-btn');
            deleteBtn.setAttribute('data-row', index);
        });
    }

    // 添加新的DNS记录
    addDNSRecord() {
        this.addDNSRecordRow();
        document.getElementById('emptyDnsState').style.display = 'none';
        document.querySelector('.dns-table').style.display = 'table';
        this.markDNSSaveNeeded();
    }

    // 获取当前DNS记录数据
    getCurrentDNSRecords() {
        const rows = document.querySelectorAll('#dnsTableBody tr');
        const records = [];

        rows.forEach(row => {
            const type = row.querySelector('.record-type').value;
            const host = row.querySelector('.record-host').value;
            const value = row.querySelector('.record-value').value;
            const ttl = parseInt(row.querySelector('.record-ttl').value) || 600;

            if (type && host && value) {
                records.push({ type, host, value, ttl });
            }
        });

        return records;
    }

    // 保存DNS记录
    async saveDNSRecords() {
        if (!this.dnsRecordsChanged) {
            this.showNotification('没有需要保存的更改', 'warning');
            return;
        }

        const saveBtn = document.getElementById('saveDnsBtn');
        const password = document.getElementById('authPassword').value;

        if (!password) {
            this.showNotification('请先进行身份验证', 'error');
            return;
        }

        const records = this.getCurrentDNSRecords();

        this.setButtonLoading(saveBtn, true);
        this.showLoading('正在保存DNS记录...');

        try {
            // 根据当前路径决定API请求路径
            const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
            const response = await fetch(`${basePath}/api/dns-records`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    subdomain: this.currentSubdomain,
                    password: password,
                    records: records
                })
            });

            const result = await response.json();

            if (result.success) {
                this.domainData.dnsRecords = records;
                this.dnsRecordsChanged = false;
                saveBtn.disabled = true;
                this.showNotification('DNS记录保存成功', 'success');
            } else {
                this.showNotification(`保存失败：${result.message}`, 'error');
            }

        } catch (error) {
            console.error('保存DNS记录失败:', error);
            this.showNotification('网络错误，请稍后重试', 'error');
        } finally {
            this.setButtonLoading(saveBtn, false);
            this.hideLoading();
        }
    }

    // 显示删除确认对话框
    showDeleteConfirmation() {
        document.getElementById('deleteModal').style.display = 'flex';
    }

    // 隐藏删除确认对话框
    hideDeleteConfirmation() {
        document.getElementById('deleteModal').style.display = 'none';
    }

    // 确认删除域名
    async confirmDeleteDomain() {
        const password = document.getElementById('authPassword').value;
        
        if (!password) {
            this.showNotification('请先进行身份验证', 'error');
            return;
        }

        this.hideDeleteConfirmation();
        this.showLoading('正在删除域名...');

        try {
            // 根据当前路径决定API请求路径
            const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
            const response = await fetch(`${basePath}/api/delete`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    subdomain: this.currentSubdomain,
                    password: password
                })
            });

            const result = await response.json();

            if (result.success) {
                this.showNotification('域名删除成功', 'success');
                // 3秒后返回首页
                setTimeout(() => {
                    // 根据当前路径决定跳转路径
                    const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
                    window.location.href = basePath;
                }, 3000);
            } else {
                this.showNotification(`删除失败：${result.message}`, 'error');
            }

        } catch (error) {
            console.error('删除域名失败:', error);
            this.showNotification('网络错误，请稍后重试', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 跳转到托管教程
    goToTutorial() {
        const domain = `${this.currentSubdomain}.chy本尊.top`;
        const time = new Date(this.domainData.ownerInfo.createdAt).toLocaleString('zh-CN');
        
        // 根据当前路径决定跳转路径
        const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
        window.location.href = `${basePath}/tutorial?domain=${encodeURIComponent(domain)}&time=${encodeURIComponent(time)}`;
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new DomainManagementApp();
});