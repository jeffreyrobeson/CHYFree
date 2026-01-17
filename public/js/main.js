// 主页JavaScript
class DomainRegistrationApp {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadStatistics();
        this.setupValidation();
    }

    bindEvents() {
        // 表单提交事件
        document.getElementById('registrationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegistration();
        });

        // 实时域名可用性检查
        document.getElementById('subdomain').addEventListener('input', 
            this.debounce(() => this.checkDomainAvailability(), 500)
        );

        // 密码强度检查
        document.getElementById('password').addEventListener('input', 
            () => this.checkPasswordStrength()
        );

        // 密码匹配检查
        const confirmPasswordInput = document.getElementById('confirmPassword');
        const passwordInput = document.getElementById('password');
        
        [passwordInput, confirmPasswordInput].forEach(input => {
            input.addEventListener('input', () => this.checkPasswordMatch());
        });
    }

    // 防抖函数
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // 显示通知
    showNotification(message, type = 'success') {
        // 移除现有的通知
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // 自动隐藏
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

    // 加载统计数据
    async loadStatistics() {
        try {
            // 根据当前路径决定API请求路径
            const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
            const response = await fetch(`${basePath}/api/statistics`);
            const result = await response.json();
            
            if (result.success) {
                document.getElementById('totalDomains').textContent = result.data.totalDomains;
                document.getElementById('activeDomains').textContent = result.data.activeDomains;
                document.getElementById('recentRegistrations').textContent = result.data.recentRegistrations;
            }
        } catch (error) {
            console.error('加载统计数据失败:', error);
        }
    }

    // 检查域名可用性
    async checkDomainAvailability() {
        const subdomainInput = document.getElementById('subdomain');
        const statusElement = document.getElementById('availabilityStatus');
        const subdomain = subdomainInput.value.trim();
        
        if (!subdomain) {
            statusElement.textContent = '';
            statusElement.className = 'availability-status';
            return;
        }

        // 显示检查中状态
        statusElement.textContent = '🔍 正在检查...';
        statusElement.className = 'availability-status status-checking';

        try {
            // 根据当前路径决定API请求路径
            const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
            const response = await fetch(`${basePath}/api/check-availability?subdomain=${encodeURIComponent(subdomain)}`);
            const result = await response.json();
            
            if (result.success) {
                if (result.data.isAvailable) {
                    statusElement.textContent = '✅ 域名可用';
                    statusElement.className = 'availability-status status-available';
                } else {
                    statusElement.textContent = '❌ 域名已被注册';
                    statusElement.className = 'availability-status status-unavailable';
                }
            }
        } catch (error) {
            console.error('检查域名可用性失败:', error);
            statusElement.textContent = '❌ 检查失败，请重试';
            statusElement.className = 'availability-status status-unavailable';
        }
    }

    // 检查密码强度
    checkPasswordStrength() {
        const password = document.getElementById('password').value;
        const strengthIndicator = document.getElementById('passwordStrength');
        
        if (!password) {
            strengthIndicator.style.display = 'none';
            return;
        }

        strengthIndicator.style.display = 'block';
        
        let strength = 0;
        if (password.length >= 6) strength++;
        if (password.length >= 10) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        strengthIndicator.className = 'password-strength';
        if (strength <= 2) {
            strengthIndicator.classList.add('strength-weak');
        } else if (strength <= 4) {
            strengthIndicator.classList.add('strength-medium');
        } else {
            strengthIndicator.classList.add('strength-strong');
        }
    }

    // 检查密码匹配
    checkPasswordMatch() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const matchElement = document.getElementById('passwordMatch');
        
        if (!confirmPassword) {
            matchElement.textContent = '';
            matchElement.className = 'password-match';
            return;
        }

        if (password === confirmPassword) {
            matchElement.textContent = '✅ 密码匹配';
            matchElement.className = 'password-match match-valid';
        } else {
            matchElement.textContent = '❌ 密码不匹配';
            matchElement.className = 'password-match match-invalid';
        }
    }

    // 设置表单验证
    setupValidation() {
        const form = document.getElementById('registrationForm');
        
        form.addEventListener('submit', (e) => {
            if (!this.validateForm()) {
                e.preventDefault();
            }
        });
    }

    // 表单验证
    validateForm() {
        const subdomain = document.getElementById('subdomain').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();

        // 验证子域名
        if (!subdomain) {
            this.showNotification('请输入子域名前缀', 'error');
            return false;
        }

        // 验证子域名格式（支持中文）
        const domainPattern = /^[一-龥a-zA-Z0-9][一-龥a-zA-Z0-9-]{1,61}[一-龥a-zA-Z0-9]$/;
        if (!domainPattern.test(subdomain)) {
            this.showNotification('域名格式不正确，请使用字母、数字、中文或连字符', 'error');
            return false;
        }

        // 验证密码
        if (!password) {
            this.showNotification('请输入密码', 'error');
            return false;
        }

        if (password.length < 6) {
            this.showNotification('密码长度至少6位', 'error');
            return false;
        }

        // 验证密码确认
        if (password !== confirmPassword) {
            this.showNotification('两次输入的密码不一致', 'error');
            return false;
        }

        // 验证邮箱格式（如果填写了）
        if (email && !this.isValidEmail(email)) {
            this.showNotification('邮箱格式不正确', 'error');
            return false;
        }

        // 验证手机号格式（如果填写了）
        if (phone && !this.isValidPhone(phone)) {
            this.showNotification('手机号格式不正确', 'error');
            return false;
        }

        return true;
    }

    // 邮箱格式验证
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // 手机号格式验证
    isValidPhone(phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    }

    // 处理域名注册
    async handleRegistration() {
        const submitBtn = document.getElementById('submitBtn');
        
        // 再次验证表单
        if (!this.validateForm()) {
            return;
        }

        this.setButtonLoading(submitBtn, true);

        try {
            const formData = {
                subdomain: document.getElementById('subdomain').value.trim(),
                password: document.getElementById('password').value,
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim()
            };

            // 根据当前路径决定API请求路径
            const basePath = window.location.pathname.startsWith('/freeyumingzhucei') ? '/freeyumingzhucei' : '';
            const response = await fetch(`${basePath}/api/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                this.showNotification('🎉 域名注册成功！', 'success');
                this.resetForm();
                this.loadStatistics(); // 刷新统计数据
                
                // 5秒后跳转到DNS信息页面
                setTimeout(() => {
                    window.location.href = `/dns-info`;
                    // 在DNS信息页面停留5秒后，再跳转到托管教程
                    setTimeout(() => {
                        window.location.href = `/tutorial?domain=${formData.subdomain}.chy本尊.top&time=${new Date().toLocaleString('zh-CN')}`;
                    }, 8000);
                }, 5000);
            } else {
                this.showNotification(`注册失败：${result.message}`, 'error');
            }

        } catch (error) {
            console.error('注册请求失败:', error);
            this.showNotification('网络错误，请稍后重试', 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    // 重置表单
    resetForm() {
        document.getElementById('registrationForm').reset();
        
        // 清除状态显示
        document.getElementById('availabilityStatus').textContent = '';
        document.getElementById('availabilityStatus').className = 'availability-status';
        
        document.getElementById('passwordStrength').style.display = 'none';
        document.getElementById('passwordMatch').textContent = '';
        document.getElementById('passwordMatch').className = 'password-match';
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new DomainRegistrationApp();
});