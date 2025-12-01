/**
 * API客户端 - 负责与后端服务的所有通信
 *
 * @author E-Commerce Platform
 * @version 1.0.0
 */

// API基础配置
const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3
};

/**
 * API客户端类
 */
class ApiClient {
    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
        this.timeout = API_CONFIG.TIMEOUT;
    }

    /**
     * 通用HTTP请求方法
     * @param {string} endpoint - API端点
     * @param {Object} options - 请求选项
     * @returns {Promise} - API响应
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const token = localStorage.getItem('authToken');

        // 构建请求配置
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            },
            ...options
        };

        try {
            // 创建请求控制器用于超时处理
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);

            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            // 处理HTTP错误状态
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || errorData.error || `HTTP ${response.status}`;
                throw new ApiError(response.status, errorMessage);
            }

            // 处理204 No Content响应
            if (response.status === 204) {
                return { success: true };
            }

            const jsonResponse = await response.json();
            return jsonResponse;
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new ApiError(408, '请求超时，请检查网络连接');
            }

            if (error instanceof ApiError) {
                throw error;
            }

            console.error('API请求失败:', error);
            throw new ApiError(500, '网络连接失败，请稍后重试');
        }
    }

    /**
     * GET请求
     */
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.request(url, { method: 'GET' });
    }

    /**
     * POST请求
     */
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * PUT请求
     */
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * DELETE请求
     */
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

/**
 * API错误类
 */
class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
    }
}

/**
 * 商品API服务
 */
const ProductApi = {
    // 获取商品列表（支持分页和筛选）
    async getProducts(params = {}) {
        return apiClient.get('/products', params);
    },

    // 获取商品详情
    async getProduct(id) {
        return apiClient.get(`/products/${id}`);
    },

    // 搜索商品
    async searchProducts(params = {}) {
        return apiClient.get('/products/search', params);
    },

    // 获取推荐商品
    async getFeaturedProducts(limit = 8) {
        return apiClient.get('/products/featured', { limit });
    },

    // 获取新品商品
    async getNewProducts(limit = 8) {
        return apiClient.get('/products/new', { limit });
    },

    // 获取热销商品
    async getHotProducts(limit = 8) {
        return apiClient.get('/products/hot', { limit });
    },

    // 获取相关商品
    async getRelatedProducts(productId, limit = 4) {
        return apiClient.get('/products/related', { productId, limit });
    }
};

/**
 * 分类API服务
 */
const CategoryApi = {
    // 获取所有分类
    async getCategories() {
        return apiClient.get('/categories');
    },

    // 获取分类详情
    async getCategory(id) {
        return apiClient.get(`/categories/${id}`);
    }
};

/**
 * 品牌API服务
 */
const BrandApi = {
    // 获取所有品牌
    async getBrands() {
        return apiClient.get('/brands');
    },

    // 获取品牌详情
    async getBrand(id) {
        return apiClient.get(`/brands/${id}`);
    }
};

/**
 * 认证API服务
 */
const AuthApi = {
    // 用户登录
    async login(credentials) {
        const response = await apiClient.post('/auth/login', credentials);
        if (response.success && response.data) {
            localStorage.setItem('authToken', response.data.token);
            localStorage.setItem('userInfo', JSON.stringify(response.data.user));
        }
        return response;
    },

    // 用户注册
    async register(userData) {
        return apiClient.post('/auth/register', userData);
    },

    // 用户登出
    async logout() {
        try {
            await apiClient.post('/auth/logout');
        } finally {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userInfo');
        }
    },

    // 获取当前用户信息
    async getCurrentUser() {
        return apiClient.get('/auth/me');
    },

    // 刷新Token
    async refreshToken() {
        const response = await apiClient.post('/auth/refresh');
        if (response.success && response.data) {
            localStorage.setItem('authToken', response.data.token);
        }
        return response;
    }
};

/**
 * 购物车API服务
 */
const CartApi = {
    // 获取购物车列表
    async getCart() {
        return apiClient.get('/cart');
    },

    // 添加商品到购物车
    async addToCart(productId, quantity = 1, variant = {}) {
        return apiClient.post('/cart/items', {
            productId,
            quantity,
            ...variant
        });
    },

    // 更新购物车商品数量
    async updateCartItem(itemId, quantity) {
        return apiClient.put(`/cart/items/${itemId}`, { quantity });
    },

    // 删除购物车商品
    async removeCartItem(itemId) {
        return apiClient.delete(`/cart/items/${itemId}`);
    },

    // 清空购物车
    async clearCart() {
        return apiClient.delete('/cart');
    },

    // 批量删除购物车商品
    async removeCartItems(itemIds) {
        return apiClient.post('/cart/items/batch-delete', { itemIds });
    }
};

/**
 * 订单API服务
 */
const OrderApi = {
    // 创建订单
    async createOrder(orderData) {
        return apiClient.post('/orders', orderData);
    },

    // 获取用户订单列表
    async getOrders(params = {}) {
        return apiClient.get('/orders', params);
    },

    // 获取订单详情
    async getOrder(id) {
        return apiClient.get(`/orders/${id}`);
    },

    // 取消订单
    async cancelOrder(id, reason = '') {
        return apiClient.put(`/orders/${id}/cancel`, { reason });
    },

    // 确认收货
    async confirmOrder(id) {
        return apiClient.put(`/orders/${id}/confirm`);
    },

    // 申请售后
    async applyAfterSale(orderId, type, reason) {
        return apiClient.post('/orders/after-sale', {
            orderId,
            type,
            reason
        });
    }
};

/**
 * 评价API服务
 */
const ReviewApi = {
    // 获取商品评价
    async getProductReviews(productId, params = {}) {
        return apiClient.get(`/products/${productId}/reviews`, params);
    },

    // 提交商品评价
    async submitReview(productId, reviewData) {
        return apiClient.post(`/products/${productId}/reviews`, reviewData);
    },

    // 修改评价
    async updateReview(reviewId, reviewData) {
        return apiClient.put(`/reviews/${reviewId}`, reviewData);
    },

    // 删除评价
    async deleteReview(reviewId) {
        return apiClient.delete(`/reviews/${reviewId}`);
    }
};

// 创建全局API客户端实例
const apiClient = new ApiClient();

// 导出到全局作用域
window.ApiClient = ApiClient;
window.ProductApi = ProductApi;
window.CategoryApi = CategoryApi;
window.BrandApi = BrandApi;
window.AuthApi = AuthApi;
window.CartApi = CartApi;
window.OrderApi = OrderApi;
window.ReviewApi = ReviewApi;

// 导出常用工具函数
window.ApiUtils = {
    // 检查用户是否已登录
    isAuthenticated() {
        return !!localStorage.getItem('authToken');
    },

    // 获取当前用户信息
    getCurrentUser() {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo) : null;
    },

    // 格式化价格显示
    formatPrice(price) {
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'CNY'
        }).format(price);
    },

    // 格式化日期
    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    },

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
    },

    // 节流函数
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};