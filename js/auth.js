/**
 * 用户认证模块
 * 负责用户登录、注册、会话管理等功能
 *
 * @author E-Commerce Platform
 * @version 1.0.0
 */

/**
 * 用户认证管理类
 */
class AuthManager {
    constructor() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.loginModal = null;
        this.registerModal = null;

        this.init();
    }

    /**
     * 初始化认证管理器
     */
    init() {
        // 检查本地存储的认证状态
        this.restoreAuthState();

        // 创建认证模态框
        this.createAuthModals();

        // 绑定事件监听器
        this.bindEventListeners();

        // 监听认证状态变化
        if (window.stateManager) {
            State.subscribe('isAuthenticated', this.handleAuthStateChange.bind(this));
            State.subscribe('user', this.handleUserChange.bind(this));
        }
    }

    /**
     * 恢复认证状态
     */
    restoreAuthState() {
        const token = localStorage.getItem('authToken');
        const userInfo = localStorage.getItem('userInfo');

        if (token && userInfo) {
            try {
                this.currentUser = JSON.parse(userInfo);
                this.isAuthenticated = true;

                // 验证token是否有效
                this.validateToken();
            } catch (error) {
                console.error('Failed to restore auth state:', error);
                this.clearAuthState();
            }
        }
    }

    /**
     * 验证Token有效性
     */
    async validateToken() {
        try {
            const response = await AuthApi.getCurrentUser();
            if (response.success) {
                this.currentUser = response.data;
                this.saveAuthState(response.data);
                this.updateUI();
            } else {
                throw new Error('Token invalid');
            }
        } catch (error) {
            console.error('Token validation failed:', error);
            this.clearAuthState();
            this.updateUI();
        }
    }

    /**
     * 创建认证模态框
     */
    createAuthModals() {
        // 创建登录模态框
        this.loginModal = this.createLoginModal();

        // 创建注册模态框
        this.registerModal = this.createRegisterModal();

        // 添加到页面
        document.body.appendChild(this.loginModal);
        document.body.appendChild(this.registerModal);
    }

    /**
     * 创建登录模态框
     */
    createLoginModal() {
        const modal = document.createElement('div');
        modal.className = 'modal auth-modal';
        modal.id = 'loginModal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="authManager.closeLoginModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>用户登录</h2>
                    <button class="modal-close" onclick="authManager.closeLoginModal()">
                        <img src="assets/icons/close.png" alt="Close" width="24" height="24">
                    </button>
                </div>
                <div class="modal-body">
                    <form id="loginForm" class="auth-form">
                        <div class="form-group">
                            <label for="loginEmail">邮箱地址</label>
                            <input type="email" id="loginEmail" name="email" required
                                   placeholder="请输入邮箱地址">
                            <span class="form-error"></span>
                        </div>
                        <div class="form-group">
                            <label for="loginPassword">密码</label>
                            <div class="password-input">
                                <input type="password" id="loginPassword" name="password" required
                                       placeholder="请输入密码">
                                <button type="button" class="password-toggle"
                                        onclick="authManager.togglePassword('loginPassword')">
                                    <img src="assets/icons/eye.png" alt="Show password" width="20" height="20">
                                </button>
                            </div>
                            <span class="form-error"></span>
                        </div>
                        <div class="form-options">
                            <label class="checkbox-label">
                                <input type="checkbox" name="rememberMe">
                                <span>记住我</span>
                            </label>
                            <a href="#" class="forgot-password">忘记密码？</a>
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">
                            登录
                        </button>
                    </form>
                    <div class="auth-divider">
                        <span>或</span>
                    </div>
                    <div class="social-login">
                        <button class="btn btn-outline btn-full">
                            <img src="assets/icons/wechat.png" alt="WeChat" width="20" height="20">
                            微信登录
                        </button>
                    </div>
                    <div class="auth-switch">
                        <span>还没有账号？</span>
                        <a href="#" onclick="authManager.showRegisterModal(); authManager.closeLoginModal(); return false;">
                            立即注册
                        </a>
                    </div>
                </div>
            </div>
        `;

        // 绑定表单提交事件
        const loginForm = modal.querySelector('#loginForm');
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));

        return modal;
    }

    /**
     * 创建注册模态框
     */
    createRegisterModal() {
        const modal = document.createElement('div');
        modal.className = 'modal auth-modal';
        modal.id = 'registerModal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="authManager.closeRegisterModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>用户注册</h2>
                    <button class="modal-close" onclick="authManager.closeRegisterModal()">
                        <img src="assets/icons/close.png" alt="Close" width="24" height="24">
                    </button>
                </div>
                <div class="modal-body">
                    <form id="registerForm" class="auth-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="registerFirstName">名字</label>
                                <input type="text" id="registerFirstName" name="firstName" required
                                       placeholder="请输入名字">
                                <span class="form-error"></span>
                            </div>
                            <div class="form-group">
                                <label for="registerLastName">姓氏</label>
                                <input type="text" id="registerLastName" name="lastName" required
                                       placeholder="请输入姓氏">
                                <span class="form-error"></span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="registerEmail">邮箱地址</label>
                            <input type="email" id="registerEmail" name="email" required
                                   placeholder="请输入邮箱地址">
                            <span class="form-error"></span>
                        </div>
                        <div class="form-group">
                            <label for="registerPhone">手机号码</label>
                            <input type="tel" id="registerPhone" name="phone" required
                                   placeholder="请输入手机号码">
                            <span class="form-error"></span>
                        </div>
                        <div class="form-group">
                            <label for="registerPassword">密码</label>
                            <div class="password-input">
                                <input type="password" id="registerPassword" name="password" required
                                       placeholder="请输入密码（至少6位）" minlength="6">
                                <button type="button" class="password-toggle"
                                        onclick="authManager.togglePassword('registerPassword')">
                                    <img src="assets/icons/eye.png" alt="Show password" width="20" height="20">
                                </button>
                            </div>
                            <span class="form-error"></span>
                        </div>
                        <div class="form-group">
                            <label for="registerConfirmPassword">确认密码</label>
                            <div class="password-input">
                                <input type="password" id="registerConfirmPassword" name="confirmPassword" required
                                       placeholder="请再次输入密码">
                                <button type="button" class="password-toggle"
                                        onclick="authManager.togglePassword('registerConfirmPassword')">
                                    <img src="assets/icons/eye.png" alt="Show password" width="20" height="20">
                                </button>
                            </div>
                            <span class="form-error"></span>
                        </div>
                        <div class="form-group">
                            <label class="checkbox-label">
                                <input type="checkbox" name="agreeTerms" required>
                                <span>我已阅读并同意</span>
                                <a href="#" class="terms-link">服务条款</a>
                                <span>和</span>
                                <a href="#" class="privacy-link">隐私政策</a>
                            </label>
                        </div>
                        <button type="submit" class="btn btn-primary btn-full">
                            注册
                        </button>
                    </form>
                    <div class="auth-divider">
                        <span>或</span>
                    </div>
                    <div class="social-login">
                        <button class="btn btn-outline btn-full">
                            <img src="assets/icons/wechat.png" alt="WeChat" width="20" height="20">
                            微信注册
                        </button>
                    </div>
                    <div class="auth-switch">
                        <span>已有账号？</span>
                        <a href="#" onclick="authManager.showLoginModal(); authManager.closeRegisterModal(); return false;">
                            立即登录
                        </a>
                    </div>
                </div>
            </div>
        `;

        // 绑定表单提交事件
        const registerForm = modal.querySelector('#registerForm');
        registerForm.addEventListener('submit', (e) => this.handleRegister(e));

        return modal;
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 监听用户点击登录/注册按钮
        document.addEventListener('click', (e) => {
            if (e.target.closest('.profile-icon') || e.target.closest('[data-action="login"]')) {
                if (this.isAuthenticated) {
                    this.showUserMenu();
                } else {
                    this.showLoginModal();
                }
            }

            if (e.target.closest('[data-action="logout"]')) {
                this.logout();
            }

            if (e.target.closest('[data-action="register"]')) {
                this.showRegisterModal();
            }
        });

        // 监听ESC键关闭模态框
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // 忘记密码
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('forgot-password')) {
                e.preventDefault();
                this.showForgotPasswordModal();
            }
        });
    }

    /**
     * 处理登录
     */
    async handleLogin(e) {
        e.preventDefault();

        const form = e.target;
        const formData = new FormData(form);
        const loginData = {
            email: formData.get('email'),
            password: formData.get('password'),
            rememberMe: formData.get('rememberMe') === 'on'
        };

        // 验证表单
        if (!this.validateLoginForm(form, loginData)) {
            return;
        }

        // 显示加载状态
        this.setFormLoading(form, true);

        try {
            const result = await State.login(loginData);

            if (result.success) {
                this.showNotification('登录成功', 'success');
                this.closeLoginModal();
                this.updateUI();
            } else {
                this.setFormError(form, result.message);
            }
        } catch (error) {
            console.error('Login failed:', error);
            this.setFormError(form, '登录失败，请稍后重试');
        } finally {
            this.setFormLoading(form, false);
        }
    }

    /**
     * 处理注册
     */
    async handleRegister(e) {
        e.preventDefault();

        const form = e.target;
        const formData = new FormData(form);
        const registerData = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword'),
            agreeTerms: formData.get('agreeTerms') === 'on'
        };

        // 验证表单
        if (!this.validateRegisterForm(form, registerData)) {
            return;
        }

        // 显示加载状态
        this.setFormLoading(form, true);

        try {
            const response = await AuthApi.register(registerData);

            if (response.success) {
                this.showNotification('注册成功，请登录', 'success');
                this.closeRegisterModal();
                this.showLoginModal();

                // 清空注册表单
                form.reset();
            } else {
                this.setFormError(form, response.message || '注册失败');
            }
        } catch (error) {
            console.error('Registration failed:', error);
            this.setFormError(form, '注册失败，请稍后重试');
        } finally {
            this.setFormLoading(form, false);
        }
    }

    /**
     * 验证登录表单
     */
    validateLoginForm(form, data) {
        let isValid = true;

        // 验证邮箱
        if (!this.validateEmail(data.email)) {
            this.setFieldError(form, 'email', '请输入有效的邮箱地址');
            isValid = false;
        }

        // 验证密码
        if (!data.password || data.password.length < 6) {
            this.setFieldError(form, 'password', '密码长度不能少于6位');
            isValid = false;
        }

        return isValid;
    }

    /**
     * 验证注册表单
     */
    validateRegisterForm(form, data) {
        let isValid = true;

        // 验证名字
        if (!data.firstName || data.firstName.trim().length < 1) {
            this.setFieldError(form, 'firstName', '请输入名字');
            isValid = false;
        }

        // 验证姓氏
        if (!data.lastName || data.lastName.trim().length < 1) {
            this.setFieldError(form, 'lastName', '请输入姓氏');
            isValid = false;
        }

        // 验证邮箱
        if (!this.validateEmail(data.email)) {
            this.setFieldError(form, 'email', '请输入有效的邮箱地址');
            isValid = false;
        }

        // 验证手机号
        if (!this.validatePhone(data.phone)) {
            this.setFieldError(form, 'phone', '请输入有效的手机号码');
            isValid = false;
        }

        // 验证密码
        if (!data.password || data.password.length < 6) {
            this.setFieldError(form, 'password', '密码长度不能少于6位');
            isValid = false;
        }

        // 验证确认密码
        if (data.password !== data.confirmPassword) {
            this.setFieldError(form, 'confirmPassword', '两次输入的密码不一致');
            isValid = false;
        }

        // 验证同意条款
        if (!data.agreeTerms) {
            this.setFormError(form, '请先阅读并同意服务条款和隐私政策');
            isValid = false;
        }

        return isValid;
    }

    /**
     * 验证邮箱
     */
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * 验证手机号
     */
    validatePhone(phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    }

    /**
     * 设置字段错误
     */
    setFieldError(form, fieldName, message) {
        const field = form.querySelector(`[name="${fieldName}"]`);
        const errorElement = field.parentElement.querySelector('.form-error');

        if (errorElement) {
            errorElement.textContent = message;
            field.classList.add('error');
        }
    }

    /**
     * 设置表单错误
     */
    setFormError(form, message) {
        // 清除现有错误
        form.querySelectorAll('.form-error').forEach(error => {
            error.textContent = '';
        });
        form.querySelectorAll('input').forEach(field => {
            field.classList.remove('error');
        });

        // 显示新错误
        const errorContainer = form.querySelector('.auth-form') || form;
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error form-error-global';
        errorDiv.textContent = message;

        const existingError = errorContainer.querySelector('.form-error-global');
        if (existingError) {
            existingError.remove();
        }

        errorContainer.insertBefore(errorDiv, errorContainer.firstChild);
    }

    /**
     * 设置表单加载状态
     */
    setFormLoading(form, loading) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (loading) {
            submitBtn.disabled = true;
            submitBtn.textContent = '处理中...';
            submitBtn.classList.add('loading');
        } else {
            submitBtn.disabled = false;
            submitBtn.textContent = form.id === 'loginForm' ? '登录' : '注册';
            submitBtn.classList.remove('loading');
        }
    }

    /**
     * 切换密码显示
     */
    togglePassword(fieldId) {
        const field = document.getElementById(fieldId);
        const toggle = field.nextElementSibling;

        if (field.type === 'password') {
            field.type = 'text';
            toggle.querySelector('img').src = 'assets/icons/eye-off.png';
        } else {
            field.type = 'password';
            toggle.querySelector('img').src = 'assets/icons/eye.png';
        }
    }

    /**
     * 显示登录模态框
     */
    showLoginModal() {
        this.closeAllModals();
        this.loginModal.classList.add('show');
        document.body.style.overflow = 'hidden';

        // 聚焦邮箱输入框
        setTimeout(() => {
            document.getElementById('loginEmail')?.focus();
        }, 100);
    }

    /**
     * 显示注册模态框
     */
    showRegisterModal() {
        this.closeAllModals();
        this.registerModal.classList.add('show');
        document.body.style.overflow = 'hidden';

        // 聚焦名字输入框
        setTimeout(() => {
            document.getElementById('registerFirstName')?.focus();
        }, 100);
    }

    /**
     * 显示忘记密码模态框
     */
    showForgotPasswordModal() {
        // 简单实现，实际应该创建完整的忘记密码流程
        this.showNotification('忘记密码功能开发中，请联系客服', 'info');
    }

    /**
     * 关闭登录模态框
     */
    closeLoginModal() {
        this.loginModal.classList.remove('show');
        document.body.style.overflow = '';

        // 清除表单错误
        const form = this.loginModal.querySelector('#loginForm');
        form.reset();
        form.querySelectorAll('.form-error').forEach(error => {
            error.textContent = '';
        });
        form.querySelectorAll('input').forEach(field => {
            field.classList.remove('error');
        });
    }

    /**
     * 关闭注册模态框
     */
    closeRegisterModal() {
        this.registerModal.classList.remove('show');
        document.body.style.overflow = '';

        // 清除表单错误
        const form = this.registerModal.querySelector('#registerForm');
        form.reset();
        form.querySelectorAll('.form-error').forEach(error => {
            error.textContent = '';
        });
        form.querySelectorAll('input').forEach(field => {
            field.classList.remove('error');
        });
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        this.loginModal.classList.remove('show');
        this.registerModal.classList.remove('show');
        document.body.style.overflow = '';
    }

    /**
     * 显示用户菜单
     */
    showUserMenu() {
        // 创建用户下拉菜单
        const existingMenu = document.querySelector('.user-menu');
        if (existingMenu) {
            existingMenu.remove();
            return;
        }

        const userMenu = document.createElement('div');
        userMenu.className = 'user-menu';
        userMenu.innerHTML = `
            <div class="user-menu-header">
                <div class="user-avatar">
                    <img src="${this.currentUser.avatar || 'assets/icons/profile.png'}"
                         alt="User Avatar" width="40" height="40">
                </div>
                <div class="user-info">
                    <div class="user-name">${this.currentUser.firstName} ${this.currentUser.lastName}</div>
                    <div class="user-email">${this.currentUser.email}</div>
                </div>
            </div>
            <div class="user-menu-items">
                <a href="#" class="menu-item" data-action="profile">
                    <img src="assets/icons/profile.png" alt="Profile" width="20" height="20">
                    个人资料
                </a>
                <a href="order.html" class="menu-item" data-action="orders">
                    <img src="assets/icons/order-tracking.png" alt="Orders" width="20" height="20">
                    我的订单
                </a>
                <a href="#" class="menu-item" data-action="settings">
                    <img src="assets/icons/settings.png" alt="Settings" width="20" height="20">
                    账户设置
                </a>
                <a href="#" class="menu-item" data-action="addresses">
                    <img src="assets/icons/location.png" alt="Addresses" width="20" height="20">
                    收货地址
                </a>
                <a href="#" class="menu-item" data-action="logout">
                    <img src="assets/icons/logout.png" alt="Logout" width="20" height="20">
                    退出登录
                </a>
            </div>
        `;

        // 定位菜单
        const profileIcon = document.querySelector('.profile-icon');
        const rect = profileIcon.getBoundingClientRect();
        userMenu.style.top = `${rect.bottom + 10}px`;
        userMenu.style.right = `${window.innerWidth - rect.right}px`;

        document.body.appendChild(userMenu);

        // 点击外部关闭菜单
        setTimeout(() => {
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.user-menu') && !e.target.closest('.profile-icon')) {
                    userMenu.remove();
                }
            }, { once: true });
        }, 100);
    }

    /**
     * 处理认证状态变化
     */
    handleAuthStateChange(isAuthenticated) {
        this.isAuthenticated = isAuthenticated;
        this.updateUI();
    }

    /**
     * 处理用户变化
     */
    handleUserChange(user) {
        this.currentUser = user;
        this.updateUI();
    }

    /**
     * 更新UI
     */
    updateUI() {
        const profileIcon = document.querySelector('.profile-icon');
        if (!profileIcon) return;

        if (this.isAuthenticated && this.currentUser) {
            // 显示用户头像
            profileIcon.innerHTML = `
                <img src="${this.currentUser.avatar || 'assets/icons/profile.png'}"
                     alt="User Avatar" width="24" height="24"
                     class="user-avatar-small">
            `;
        } else {
            // 显示默认图标
            profileIcon.innerHTML = `
                <img src="assets/icons/profile.png" alt="Profile" width="24" height="24">
            `;
        }

        // 更新购物车徽章
        if (window.searchPage) {
            window.searchPage.updateCartBadge();
        }
    }

    /**
     * 登出
     */
    async logout() {
        try {
            await State.logout();
            this.showNotification('已安全退出', 'success');
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            this.isAuthenticated = false;
            this.currentUser = null;
            this.updateUI();
        }
    }

    /**
     * 保存认证状态
     */
    saveAuthState(userData) {
        localStorage.setItem('userInfo', JSON.stringify(userData));
    }

    /**
     * 清除认证状态
     */
    clearAuthState() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userInfo');
        this.isAuthenticated = false;
        this.currentUser = null;
    }

    /**
     * 显示通知
     */
    showNotification(message, type = 'info') {
        if (window.searchPage) {
            window.searchPage.showNotification(message, type);
        } else {
            // 简单的通知实现
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;

            document.body.appendChild(notification);

            setTimeout(() => notification.classList.add('show'), 10);
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }
    }
}

// 创建全局认证管理器实例
const authManager = new AuthManager();

// 导出到全局作用域
window.AuthManager = AuthManager;
window.authManager = authManager;

// 导出便捷函数
window.Auth = {
    isAuthenticated: () => authManager.isAuthenticated,
    getCurrentUser: () => authManager.currentUser,
    showLogin: () => authManager.showLoginModal(),
    showRegister: () => authManager.showRegisterModal(),
    logout: () => authManager.logout()
};