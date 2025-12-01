<<<<<<< HEAD
// DOM 元素
document.addEventListener('DOMContentLoaded', function() {
    // 初始化页面
    initPage();
});

/**
 * 初始化页面
 */
function initPage() {
    // 添加导航高亮
    initNavigation();

    // 添加按钮交互效果
    initButtonEffects();

    // 添加卡片悬停效果
    initCardEffects();

    // 添加平滑滚动
    initSmoothScroll();

    // 添加页面加载动画
    initPageAnimations();
}

/**
 * 初始化导航功能
 */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // 如果是当前页面，阻止默认行为
            if (this.classList.contains('active')) {
                e.preventDefault();
            }

            // 移除所有活动状态
            navLinks.forEach(l => l.classList.remove('active'));

            // 添加当前链接的活动状态
            this.classList.add('active');
        });
    });

    // 根据当前URL设置活动导航
    const currentPath = window.location.pathname;
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath.split('/').pop()) {
            link.classList.add('active');
        }
    });
}

/**
 * 初始化按钮交互效果
 */
function initButtonEffects() {
    const buttons = document.querySelectorAll('.btn');

    buttons.forEach(button => {
        // 鼠标按下效果
        button.addEventListener('mousedown', function() {
            this.style.transform = 'scale(0.98)';
        });

        // 鼠标释放效果
        button.addEventListener('mouseup', function() {
            this.style.transform = 'scale(1)';
        });

        // 鼠标离开效果
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });

        // 键盘焦点效果
        button.addEventListener('focus', function() {
            this.style.outline = '2px solid #137fec';
            this.style.outlineOffset = '2px';
        });

        button.addEventListener('blur', function() {
            this.style.outline = 'none';
        });
    });
}

/**
 * 初始化卡片悬停效果
 */
function initCardEffects() {
    const cards = document.querySelectorAll('.feature-card');

    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            // 添加轻微的上浮效果
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        });
    });
}

/**
 * 初始化平滑滚动
 */
function initSmoothScroll() {
    // 为所有内部链接添加平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * 初始化页面加载动画
 */
function initPageAnimations() {
    // 添加页面加载完成后的渐入效果
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease-in';

    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);

    // 为主要元素添加渐入动画
    const animatedElements = [
        '.hero-title',
        '.hero-subtitle',
        '.hero-buttons',
        '.feature-card'
    ];

    animatedElements.forEach((selector, index) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((element, elemIndex) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            element.style.transition = `opacity 0.6s ease ${index * 0.1 + elemIndex * 0.1}s, transform 0.6s ease ${index * 0.1 + elemIndex * 0.1}s`;

            setTimeout(() => {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, 300 + index * 100 + elemIndex * 50);
        });
    });
}

/**
 * 工具函数：防抖
 */
=======
// Global E-Commerce JavaScript Functions

// Cart Management
class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.updateCartDisplay();
    }

    loadCart() {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartDisplay();
    }

    addToCart(productName, price, quantity = 1, variant = '') {
        const existingItem = this.cart.find(item =>
            item.name === productName && item.variant === variant
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: Date.now(),
                name: productName,
                price: price,
                quantity: quantity,
                variant: variant
            });
        }

        this.saveCart();
        this.showNotification(`${productName} 已添加到购物车`);
        return true;
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
    }

    updateQuantity(itemId, quantity) {
        const item = this.cart.find(item => item.id === itemId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.saveCart();
        }
    }

    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
    }

    updateCartDisplay() {
        // Update cart icon count
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            const totalItems = this.getTotalItems();
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }

        // Update cart items if on cart page
        if (window.location.pathname.includes('cart.html')) {
            this.renderCartItems();
        }
    }

    renderCartItems() {
        const cartContainer = document.querySelector('.cart-items');
        if (!cartContainer) return;

        if (this.cart.length === 0) {
            cartContainer.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <div class="text-heading-3" style="color: var(--lynch); margin-bottom: 16px;">购物车为空</div>
                    <a href="search.html" class="btn btn-primary">去购物</a>
                </div>
            `;
            return;
        }

        cartContainer.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <div style="display: flex; align-items: center; gap: 4px; margin-top: 4px; width: 20px; height: 24px; cursor: pointer;" onclick="toggleItemSelect(this)">
                    <div style="width: 20px; height: 20px; border: 1px solid var(--geyser); border-radius: 4px; display: flex; align-items: center; justify-content: center;">
                        <svg width="11" height="8" viewBox="0 0 11 8" fill="none" style="display: none;">
                            <path d="M1 4L4 7L10 1" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </div>
                </div>
                <div class="cart-item-image" style="background: linear-gradient(135deg, #8B7355, #A0826D);"></div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-variant">${item.variant || '默认规格'}</div>
                </div>
                <div class="cart-item-price">¥${item.price.toFixed(2)}</div>
                <div class="quantity-controls">
                    <button class="btn-icon" onclick="cartManager.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <div style="width: 32px; display: flex; align-items: center; justify-content: center;" class="text-medium">${item.quantity}</div>
                    <button class="btn-icon" onclick="cartManager.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </div>
        `).join('');

        // Update order summary
        this.updateOrderSummary();
    }

    updateOrderSummary() {
        const subtotalElement = document.querySelector('.summary-value');
        const totalElement = document.querySelector('.summary-total');

        if (subtotalElement) {
            subtotalElement.textContent = `¥${this.getTotalPrice().toFixed(2)}`;
        }

        if (totalElement) {
            const shipping = 5; // Fixed shipping cost
            const total = this.getTotalPrice() + shipping;
            totalElement.textContent = `¥${total.toFixed(2)}`;
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = type === 'success' ? 'success-message' : 'error-message';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.zIndex = '1000';
        notification.style.maxWidth = '300px';

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Order Management
class OrderManager {
    constructor() {
        this.orders = this.loadOrders();
    }

    loadOrders() {
        const savedOrders = localStorage.getItem('orders');
        return savedOrders ? JSON.parse(savedOrders) : this.getSampleOrders();
    }

    saveOrders() {
        localStorage.setItem('orders', JSON.stringify(this.orders));
    }

    getSampleOrders() {
        return [
            {
                id: '20231026001',
                date: '2023-10-26',
                status: 'completed',
                items: [
                    {
                        name: '现代简约布艺沙发',
                        variant: '颜色: 灰色, 尺寸: 三人位',
                        price: 2799,
                        quantity: 1
                    }
                ],
                total: 2799
            },
            {
                id: '20231024005',
                date: '2023-10-24',
                status: 'shipped',
                items: [
                    {
                        name: '高级棉质连帽卫衣',
                        variant: '颜色: 蓝色, 尺寸: L',
                        price: 299,
                        quantity: 1
                    }
                ],
                total: 299
            },
            {
                id: '20231023011',
                date: '2023-10-23',
                status: 'pending',
                items: [
                    {
                        name: '降噪无线蓝牙耳机',
                        variant: '颜色: 白色',
                        price: 599,
                        quantity: 1
                    }
                ],
                total: 599
            }
        ];
    }

    createOrder(items, shippingInfo, paymentInfo) {
        const order = {
            id: this.generateOrderId(),
            date: new Date().toISOString().split('T')[0],
            status: 'pending',
            items: items,
            shipping: shippingInfo,
            payment: paymentInfo,
            total: items.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 5
        };

        this.orders.unshift(order);
        this.saveOrders();
        return order;
    }

    generateOrderId() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${year}${month}${day}${random}`;
    }

    updateOrderStatus(orderId, newStatus) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            this.saveOrders();
            return true;
        }
        return false;
    }

    getOrdersByStatus(status) {
        if (status === 'all') {
            return this.orders;
        }
        return this.orders.filter(order => order.status === status);
    }
}

// Search Functionality
class SearchManager {
    constructor() {
        this.searchHistory = this.loadSearchHistory();
    }

    loadSearchHistory() {
        const saved = localStorage.getItem('searchHistory');
        return saved ? JSON.parse(saved) : [];
    }

    saveSearchHistory() {
        localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
    }

    addToHistory(term) {
        // Remove if already exists
        this.searchHistory = this.searchHistory.filter(item => item !== term);
        // Add to beginning
        this.searchHistory.unshift(term);
        // Keep only last 10 searches
        this.searchHistory = this.searchHistory.slice(0, 10);
        this.saveSearchHistory();
    }

    clearHistory() {
        this.searchHistory = [];
        this.saveSearchHistory();
    }
}

// Utility Functions
function formatPrice(price) {
    return `¥${price.toFixed(2)}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePhone(phone) {
    const regex = /^1[3-9]\d{9}$/;
    return regex.test(phone);
}

>>>>>>> 7c980f3da029f3c6d0e2ad4458254312dbeaeda7
function debounce(func, wait) {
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

<<<<<<< HEAD
/**
 * 工具函数：节流
 */
function throttle(func, limit) {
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

/**
 * 处理窗口大小变化
 */
window.addEventListener('resize', debounce(() => {
    // 重新计算响应式布局
    const features = document.querySelector('.features-grid');
    if (features && window.innerWidth <= 768) {
        features.style.gridTemplateColumns = '1fr';
    } else if (features && window.innerWidth <= 1200) {
        features.style.gridTemplateColumns = 'repeat(2, 1fr)';
    } else if (features) {
        features.style.gridTemplateColumns = 'repeat(4, 1fr)';
    }
}, 250));

/**
 * 处理滚动事件
 */
window.addEventListener('scroll', throttle(() => {
    // Header 滚动效果
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 2px 4px -1px rgba(0, 0, 0, 0.1), 0 2px 2px -1px rgba(0, 0, 0, 0.06)';
    } else {
        header.style.boxShadow = 'none';
    }
}, 100));

// 错误处理
window.addEventListener('error', function(e) {
    console.error('页面错误:', e.error);
});

// 导出主要函数供其他脚本使用
window.EcommerceApp = {
    initPage,
    debounce,
    throttle
};
=======
// Initialize global instances
const cartManager = new CartManager();
const orderManager = new OrderManager();
const searchManager = new SearchManager();

// Document ready functions
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart display
    cartManager.updateCartDisplay();

    // Add cart icon to header if not present
    const cartIconWrapper = document.querySelector('.cart-icon-wrapper');
    if (cartIconWrapper && !cartIconWrapper.querySelector('.cart-count')) {
        const cartCount = document.createElement('span');
        cartCount.className = 'cart-count';
        cartCount.style.cssText = `
            position: absolute;
            top: -5px;
            right: -5px;
            background-color: var(--flamingo);
            color: white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.8rem;
            font-weight: bold;
        `;
        cartIconWrapper.style.position = 'relative';
        cartIconWrapper.appendChild(cartCount);
    }

    // Initialize smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add loading states
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.classList.contains('btn-primary') && !this.classList.contains('no-loading')) {
                const originalContent = this.innerHTML;
                this.innerHTML = '<span class="loading-spinner"></span> 处理中...';
                this.disabled = true;

                setTimeout(() => {
                    this.innerHTML = originalContent;
                    this.disabled = false;
                }, 1500);
            }
        });
    });
});

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    // Could send to error tracking service here
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CartManager,
        OrderManager,
        SearchManager,
        formatPrice,
        formatDate,
        validateEmail,
        validatePhone,
        debounce
    };
}
>>>>>>> 7c980f3da029f3c6d0e2ad4458254312dbeaeda7
