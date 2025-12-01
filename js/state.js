/**
 * 应用状态管理
 * 负责管理全局应用状态，包括用户信息、购物车、UI状态等
 *
 * @author E-Commerce Platform
 * @version 1.0.0
 */

/**
 * 应用状态管理器
 */
class StateManager {
    constructor() {
        this.state = {
            // 用户状态
            user: this.loadFromStorage('userInfo') || null,
            isAuthenticated: this.isAuthenticated(),

            // 购物车状态
            cart: {
                items: [],
                itemCount: 0,
                subtotal: 0,
                total: 0
            },

            // UI状态
            ui: {
                loading: false,
                error: null,
                currentPage: '',
                sidebarOpen: false
            },

            // 商品状态
            products: {
                searchResults: [],
                featuredProducts: [],
                newProducts: [],
                hotProducts: [],
                categories: [],
                brands: [],
                currentProduct: null
            },

            // 订单状态
            orders: {
                list: [],
                currentOrder: null,
                filters: {
                    status: 'all' // all, pending, paid, shipped, completed, cancelled
                }
            }
        };

        // 观察者模式：订阅状态变化
        this.listeners = new Map();
        this.init();
    }

    /**
     * 初始化状态管理器
     */
    async init() {
        // 从存储中恢复状态
        this.restoreCartFromStorage();

        // 初始化应用状态
        await this.initializeAppState();

        // 设置页面卸载时的状态保存
        window.addEventListener('beforeunload', () => {
            this.saveCartToStorage();
        });

        console.log('StateManager initialized');
    }

    /**
     * 初始化应用状态
     */
    async initializeAppState() {
        try {
            // 如果用户已登录，获取用户最新信息
            if (this.state.isAuthenticated) {
                const response = await AuthApi.getCurrentUser();
                if (response.success) {
                    this.setState('user', response.data);
                } else {
                    // Token可能已过期，清除认证状态
                    this.logout();
                }
            }

            // 加载基础数据
            await Promise.all([
                this.loadCategories(),
                this.loadBrands(),
                this.loadFeaturedProducts(),
                this.loadNewProducts(),
                this.loadHotProducts()
            ]);

        } catch (error) {
            console.error('Failed to initialize app state:', error);
            this.setError('应用初始化失败，请刷新页面');
        }
    }

    /**
     * 获取状态
     */
    getState(path = null) {
        if (!path) {
            return this.state;
        }

        return path.split('.').reduce((obj, key) => {
            return obj && obj[key] !== undefined ? obj[key] : null;
        }, this.state);
    }

    /**
     * 设置状态
     */
    setState(path, value) {
        const keys = path.split('.');
        let current = this.state;

        // 导航到目标路径
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) {
                current[keys[i]] = {};
            }
            current = current[keys[i]];
        }

        // 设置新值
        const oldValue = current[keys[keys.length - 1]];
        current[keys[keys.length - 1]] = value;

        // 通知订阅者
        this.notify(path, value, oldValue);
    }

    /**
     * 更新状态（支持部分更新）
     */
    updateState(path, updates) {
        const current = this.getState(path) || {};
        const updated = { ...current, ...updates };
        this.setState(path, updated);
    }

    /**
     * 订阅状态变化
     */
    subscribe(path, callback) {
        if (!this.listeners.has(path)) {
            this.listeners.set(path, new Set());
        }

        this.listeners.get(path).add(callback);

        // 返回取消订阅函数
        return () => {
            const callbacks = this.listeners.get(path);
            if (callbacks) {
                callbacks.delete(callback);
                if (callbacks.size === 0) {
                    this.listeners.delete(path);
                }
            }
        };
    }

    /**
     * 通知状态变化
     */
    notify(path, newValue, oldValue) {
        const callbacks = this.listeners.get(path);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(newValue, oldValue, path);
                } catch (error) {
                    console.error('Error in state subscriber:', error);
                }
            });
        }
    }

    /**
     * 设置加载状态
     */
    setLoading(loading) {
        this.setState('ui.loading', loading);
    }

    /**
     * 设置错误信息
     */
    setError(error) {
        this.setState('ui.error', error);
        if (error) {
            // 3秒后自动清除错误信息
            setTimeout(() => {
                if (this.getState('ui.error') === error) {
                    this.setState('ui.error', null);
                }
            }, 3000);
        }
    }

    /**
     * 用户登录
     */
    async login(credentials) {
        try {
            this.setLoading(true);
            this.setError(null);

            const response = await AuthApi.login(credentials);

            if (response.success) {
                this.setState('user', response.data.user);
                this.setState('isAuthenticated', true);

                // 保存到本地存储
                localStorage.setItem('userInfo', JSON.stringify(response.data.user));

                // 加载用户相关数据
                await this.loadCart();

                return { success: true };
            } else {
                throw new Error(response.message || '登录失败');
            }
        } catch (error) {
            this.setError(error.message);
            return { success: false, message: error.message };
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * 用户登出
     */
    async logout() {
        try {
            await AuthApi.logout();
        } catch (error) {
            console.error('Logout API call failed:', error);
        } finally {
            // 清除状态
            this.setState('user', null);
            this.setState('isAuthenticated', false);
            this.setState('cart', {
                items: [],
                itemCount: 0,
                subtotal: 0,
                total: 0
            });

            // 清除本地存储
            localStorage.removeItem('authToken');
            localStorage.removeItem('userInfo');
            localStorage.removeItem('cartState');
        }
    }

    /**
     * 检查用户认证状态
     */
    isAuthenticated() {
        return !!localStorage.getItem('authToken');
    }

    /**
     * 加载购物车
     */
    async loadCart() {
        if (!this.state.isAuthenticated) {
            return;
        }

        try {
            const response = await CartApi.getCart();
            if (response.success) {
                this.setState('cart', response.data);
                this.saveCartToStorage();
            }
        } catch (error) {
            console.error('Failed to load cart:', error);
        }
    }

    /**
     * 添加商品到购物车
     */
    async addToCart(productId, quantity = 1, variant = {}) {
        try {
            this.setLoading(true);

            const response = await CartApi.addToCart(productId, quantity, variant);

            if (response.success) {
                // 刷新购物车状态
                await this.loadCart();

                // 更新购物车徽章数量
                this.updateCartBadge();

                return { success: true };
            } else {
                throw new Error(response.message || '添加到购物车失败');
            }
        } catch (error) {
            this.setError(error.message);
            return { success: false, message: error.message };
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * 更新购物车商品数量
     */
    async updateCartItem(itemId, quantity) {
        try {
            const response = await CartApi.updateCartItem(itemId, quantity);

            if (response.success) {
                await this.loadCart();
                this.updateCartBadge();
                return { success: true };
            } else {
                throw new Error(response.message || '更新失败');
            }
        } catch (error) {
            this.setError(error.message);
            return { success: false, message: error.message };
        }
    }

    /**
     * 从购物车删除商品
     */
    async removeFromCart(itemId) {
        try {
            const response = await CartApi.removeCartItem(itemId);

            if (response.success) {
                await this.loadCart();
                this.updateCartBadge();
                return { success: true };
            } else {
                throw new Error(response.message || '删除失败');
            }
        } catch (error) {
            this.setError(error.message);
            return { success: false, message: error.message };
        }
    }

    /**
     * 更新购物车徽章数量
     */
    updateCartBadge() {
        const itemCount = this.getState('cart.itemCount');

        // 更新导航栏中的购物车徽章
        const cartLink = document.querySelector('a[href="cart.html"]');
        if (cartLink) {
            // 移除现有徽章
            const existingBadge = cartLink.querySelector('.cart-badge');
            if (existingBadge) {
                existingBadge.remove();
            }

            // 添加新徽章（如果有商品）
            if (itemCount > 0) {
                const badge = document.createElement('span');
                badge.className = 'cart-badge';
                badge.textContent = itemCount > 99 ? '99+' : itemCount;
                cartLink.appendChild(badge);
            }
        }
    }

    /**
     * 加载分类数据
     */
    async loadCategories() {
        try {
            const response = await CategoryApi.getCategories();
            if (response.success) {
                this.setState('products.categories', response.data);
            }
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    }

    /**
     * 加载品牌数据
     */
    async loadBrands() {
        try {
            const response = await BrandApi.getBrands();
            if (response.success) {
                this.setState('products.brands', response.data);
            }
        } catch (error) {
            console.error('Failed to load brands:', error);
        }
    }

    /**
     * 加载推荐商品
     */
    async loadFeaturedProducts() {
        try {
            const response = await ProductApi.getFeaturedProducts(8);
            if (response.success) {
                this.setState('products.featuredProducts', response.data.items || []);
            }
        } catch (error) {
            console.error('Failed to load featured products:', error);
        }
    }

    /**
     * 加载新品商品
     */
    async loadNewProducts() {
        try {
            const response = await ProductApi.getNewProducts(8);
            if (response.success) {
                this.setState('products.newProducts', response.data.items || []);
            }
        } catch (error) {
            console.error('Failed to load new products:', error);
        }
    }

    /**
     * 加载热销商品
     */
    async loadHotProducts() {
        try {
            const response = await ProductApi.getHotProducts(8);
            if (response.success) {
                this.setState('products.hotProducts', response.data.items || []);
            }
        } catch (error) {
            console.error('Failed to load hot products:', error);
        }
    }

    /**
     * 搜索商品
     */
    async searchProducts(params = {}) {
        try {
            this.setLoading(true);
            this.setError(null);

            const response = await ProductApi.searchProducts(params);

            if (response.success) {
                this.setState('products.searchResults', response.data.items || []);
                return { success: true, data: response.data };
            } else {
                throw new Error(response.message || '搜索失败');
            }
        } catch (error) {
            this.setError(error.message);
            return { success: false, message: error.message };
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * 保存购物车状态到本地存储
     */
    saveCartToStorage() {
        const cartState = this.getState('cart');
        localStorage.setItem('cartState', JSON.stringify(cartState));
    }

    /**
     * 从本地存储恢复购物车状态
     */
    restoreCartFromStorage() {
        try {
            const cartState = localStorage.getItem('cartState');
            if (cartState) {
                const cart = JSON.parse(cartState);
                this.setState('cart', cart);
            }
        } catch (error) {
            console.error('Failed to restore cart state:', error);
        }
    }

    /**
     * 从本地存储加载数据
     */
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Failed to load ${key} from storage:`, error);
            return null;
        }
    }

    /**
     * 保存数据到本地存储
     */
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error(`Failed to save ${key} to storage:`, error);
        }
    }
}

// 创建全局状态管理器实例
const stateManager = new StateManager();

// 导出到全局作用域
window.StateManager = StateManager;
window.stateManager = stateManager;

// 导出便捷的状态管理函数
window.State = {
    // 获取状态
    get: (path) => stateManager.getState(path),

    // 订阅状态变化
    subscribe: (path, callback) => stateManager.subscribe(path, callback),

    // 用户相关
    login: (credentials) => stateManager.login(credentials),
    logout: () => stateManager.logout(),

    // 购物车相关
    loadCart: () => stateManager.loadCart(),
    addToCart: (productId, quantity, variant) => stateManager.addToCart(productId, quantity, variant),
    updateCartItem: (itemId, quantity) => stateManager.updateCartItem(itemId, quantity),
    removeFromCart: (itemId) => stateManager.removeFromCart(itemId),

    // 商品相关
    searchProducts: (params) => stateManager.searchProducts(params),

    // UI相关
    setLoading: (loading) => stateManager.setLoading(loading),
    setError: (error) => stateManager.setError(error)
};