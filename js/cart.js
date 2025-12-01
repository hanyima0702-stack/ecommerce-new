/**
 * 购物车页面专用脚本
 * 负责购物车商品的显示、数量调整、删除等功能
 *
 * @author E-Commerce Platform
 * @version 1.0.0
 */

/**
 * 购物车页面类
 */
class CartPage {
    constructor() {
        this.cart = null;
        this.selectedItems = new Set();
        this.isAllSelected = false;

        this.init();
    }

    /**
     * 初始化购物车页面
     */
    async init() {
        // 等待状态管理器初始化完成
        if (!window.stateManager) {
            setTimeout(() => this.init(), 100);
            return;
        }

        try {
            // 加载购物车数据
            await this.loadCart();

            // 初始化UI组件
            this.initCartEvents();
            this.initQuantityControls();
            this.initSelectionControls();
            this.initCheckoutButton();

            // 绑定事件监听器
            this.bindEventListeners();

            console.log('Cart page initialized');
        } catch (error) {
            console.error('Failed to initialize cart page:', error);
            State.setError('购物车页面初始化失败');
            this.renderEmptyState('购物车加载失败，请刷新页面重试');
        }
    }

    /**
     * 加载购物车数据
     */
    async loadCart() {
        try {
            State.setLoading(true);
            State.setError(null);

            // 从状态管理器获取购物车数据
            const cart = State.get('cart');
            if (cart && cart.items && cart.items.length > 0) {
                this.cart = cart;
                this.updateSelectedItems();
                this.renderCart();
                this.renderOrderSummary();
            } else {
                // 从服务器加载最新数据
                await State.loadCart();
                this.cart = State.get('cart');
                this.updateSelectedItems();
                this.renderCart();
                this.renderOrderSummary();
            }
        } catch (error) {
            console.error('Failed to load cart:', error);
            this.renderEmptyState('购物车加载失败，请稍后重试');
            State.setError('购物车加载失败');
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 初始化购物车事件
     */
    initCartEvents() {
        // 绑定删除单个商品事件
        document.addEventListener('click', async (e) => {
            if (e.target.closest('.remove-item-btn')) {
                e.preventDefault();
                const itemId = parseInt(e.target.closest('.remove-item-btn').dataset.itemId);
                await this.removeCartItem(itemId);
            }

            if (e.target.closest('.item-checkbox')) {
                const itemId = parseInt(e.target.closest('.item-checkbox').dataset.itemId);
                this.toggleItemSelection(itemId, e.target.checked);
            }
        });
    }

    /**
     * 初始化数量控制
     */
    initQuantityControls() {
        document.addEventListener('click', async (e) => {
            if (e.target.closest('.quantity-decrease')) {
                e.preventDefault();
                const itemId = parseInt(e.target.closest('.quantity-decrease').dataset.itemId);
                await this.decreaseQuantity(itemId);
            }

            if (e.target.closest('.quantity-increase')) {
                e.preventDefault();
                const itemId = parseInt(e.target.closest('.quantity-increase').dataset.itemId);
                await this.increaseQuantity(itemId);
            }

            if (e.target.closest('.quantity-input')) {
                const input = e.target;
                const itemId = parseInt(input.dataset.itemId);

                // 处理输入变化
                let timeout;
                clearTimeout(timeout);
                timeout = setTimeout(async () => {
                    const newQuantity = parseInt(input.value) || 1;
                    await this.updateQuantity(itemId, newQuantity);
                }, 500);
            }
        });
    }

    /**
     * 初始化选择控制
     */
    initSelectionControls() {
        // 全选控制
        const selectAllCheckbox = document.querySelector('#selectAll');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                this.toggleAllSelection(e.target.checked);
            });
        }

        // 批量删除按钮
        const deleteSelectedBtn = document.querySelector('.delete-selected');
        if (deleteSelectedBtn) {
            deleteSelectedBtn.addEventListener('click', async () => {
                await this.removeSelectedItems();
            });
        }
    }

    /**
     * 初始化结账按钮
     */
    initCheckoutButton() {
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.proceedToCheckout();
            });
        }

        // 优惠券输入框
        const couponInput = document.querySelector('.coupon-input');
        const applyCouponBtn = document.querySelector('.apply-btn');

        if (applyCouponBtn) {
            applyCouponBtn.addEventListener('click', async () => {
                await this.applyCoupon(couponInput.value.trim());
            });
        }

        if (couponInput) {
            couponInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    applyCouponBtn.click();
                }
            });
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 订阅购物车状态变化
        State.subscribe('cart', this.handleCartChange.bind(this));

        // 订阅加载状态变化
        State.subscribe('ui.loading', this.handleLoadingChange.bind(this));

        // 订阅错误状态变化
        State.subscribe('ui.error', this.handleErrorChange.bind(this));
    }

    /**
     * 处理购物车变化
     */
    handleCartChange(newCart) {
        this.cart = newCart;
        this.updateSelectedItems();
        this.renderCart();
        this.renderOrderSummary();
    }

    /**
     * 处理加载状态变化
     */
    handleLoadingChange(loading) {
        const cartContent = document.querySelector('.cart-content');
        if (cartContent) {
            if (loading) {
                cartContent.style.opacity = '0.5';
                cartContent.style.pointerEvents = 'none';
            } else {
                cartContent.style.opacity = '1';
                cartContent.style.pointerEvents = 'auto';
            }
        }
    }

    /**
     * 处理错误状态变化
     */
    handleErrorChange(error) {
        if (error) {
            this.showNotification(error, 'error');
        }
    }

    /**
     * 渲染购物车
     */
    renderCart() {
        const container = document.querySelector('.cart-items');
        if (!container) return;

        if (!this.cart || !this.cart.items || this.cart.items.length === 0) {
            this.renderEmptyCart(container);
            return;
        }

        const cartItemsHTML = this.cart.items.map(item => this.createCartItemHTML(item)).join('');
        container.innerHTML = `
            <div class="cart-header">
                <div class="select-all">
                    <input type="checkbox" id="selectAll" class="checkbox-input" ${this.isAllSelected ? 'checked' : ''}>
                    <label for="selectAll" class="checkbox-label">全选</label>
                </div>
                <button class="delete-selected">
                    <img src="assets/icons/delete.png" alt="Delete" width="18" height="18">
                    删除选中
                </button>
            </div>
            ${cartItemsHTML}
        `;

        // 更新页面标题
        const pageTitle = document.querySelector('.page-title');
        if (pageTitle) {
            pageTitle.textContent = `我的购物车 (${this.cart.itemCount || 0} 件商品)`;
        }

        // 重新绑定事件
        this.bindItemEvents();
    }

    /**
     * 创建购物车商品HTML
     */
    createCartItemHTML(item) {
        const isSelected = this.selectedItems.has(item.id);
        const imageUrl = item.productImageUrl || 'assets/icons/product-placeholder.png';
        const price = ApiUtils.formatPrice(item.productPrice);
        const originalPrice = item.productOriginalPrice ? ApiUtils.formatPrice(item.productOriginalPrice) : '';
        const totalPrice = ApiUtils.formatPrice(item.totalPrice);
        const variantString = item.variantString || '';
        const isOutOfStock = item.isOutOfStock();

        return `
            <div class="cart-item ${!isSelected ? 'unselected' : ''} ${isOutOfStock ? 'out-of-stock' : ''}"
                 data-item-id="${item.id}">
                <div class="item-checkbox">
                    <input type="checkbox" class="checkbox-input item-checkbox"
                           data-item-id="${item.id}"
                           ${isSelected ? 'checked' : ''}
                           ${isOutOfStock ? 'disabled' : ''}>
                </div>
                <img src="${imageUrl}" alt="${item.productName}"
                     class="item-image"
                     onerror="this.src='assets/icons/product-placeholder.png'">
                <div class="item-details">
                    <h3 class="item-name">${item.productName}</h3>
                    ${variantString ? `<p class="item-variant">${variantString}</p>` : ''}
                    <div class="item-meta">
                        <span class="item-category">${item.categoryName || ''}</span>
                        ${isOutOfStock ? '<span class="out-of-stock-badge">缺货</span>' : ''}
                    </div>
                </div>
                <div class="item-price">
                    <span class="current-price">${price}</span>
                    ${originalPrice ? `<span class="original-price">${originalPrice}</span>` : ''}
                </div>
                <div class="item-quantity">
                    <button class="quantity-btn quantity-decrease"
                            data-item-id="${item.id}"
                            ${item.quantity <= 1 || isOutOfStock ? 'disabled' : ''}>
                        <img src="assets/icons/minus.png" alt="Decrease" width="16" height="16">
                    </button>
                    <input type="number" class="quantity-input"
                           data-item-id="${item.id}"
                           value="${item.quantity}"
                           min="1"
                           max="${item.productStock || 999}"
                           ${isOutOfStock ? 'disabled' : ''}>
                    <button class="quantity-btn quantity-increase"
                            data-item-id="${item.id}"
                            ${item.quantity >= (item.productStock || 999) || isOutOfStock ? 'disabled' : ''}>
                        <img src="assets/icons/plus.png" alt="Increase" width="16" height="16">
                    </button>
                </div>
                <div class="item-total">
                    <span class="total-price">${totalPrice}</span>
                    <button class="remove-item-btn" data-item-id="${item.id}">
                        <img src="assets/icons/delete.png" alt="Remove" width="16" height="16">
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * 渲染空购物车
     */
    renderEmptyCart(container) {
        container.innerHTML = `
            <div class="empty-cart">
                <img src="assets/icons/empty-cart.png" alt="Empty Cart" width="80" height="80">
                <h3>购物车是空的</h3>
                <p>快去挑选心仪的商品吧！</p>
                <a href="search.html" class="btn btn-primary">
                    <img src="assets/icons/shopping-bag.png" alt="Shopping" width="20" height="20">
                    去购物
                </a>
            </div>
        `;

        // 更新页面标题
        const pageTitle = document.querySelector('.page-title');
        if (pageTitle) {
            pageTitle.textContent = '我的购物车 (0 件商品)';
        }

        // 隐藏订单汇总
        const orderSummary = document.querySelector('.order-summary');
        if (orderSummary) {
            orderSummary.style.display = 'none';
        }
    }

    /**
     * 渲染空状态
     */
    renderEmptyState(message = '购物车为空') {
        const container = document.querySelector('.cart-items');
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <img src="assets/icons/empty-cart.png" alt="Empty Cart" width="80" height="80">
                    <h3>${message}</h3>
                    <p>请稍后重试或联系客服</p>
                    <button class="btn btn-outline" onclick="location.reload()">
                        刷新页面
                    </button>
                </div>
            `;
        }
    }

    /**
     * 渲染订单汇总
     */
    renderOrderSummary() {
        const container = document.querySelector('.order-summary');
        if (!container) return;

        if (!this.cart || this.cart.itemCount === 0) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'block';

        const subtotal = ApiUtils.formatPrice(this.cart.subtotal);
        const shippingFee = ApiUtils.formatPrice(this.cart.shippingFee);
        const discountAmount = ApiUtils.formatPrice(this.cart.discountAmount);
        const total = ApiUtils.formatPrice(this.cart.totalAmount);

        container.innerHTML = `
            <h3 class="summary-title">订单汇总</h3>

            <div class="summary-row">
                <span>小计 (${this.getSelectedItemCount()} 件商品)</span>
                <span>${subtotal}</span>
            </div>

            <div class="summary-row">
                <span>优惠</span>
                <span class="discount">-${discountAmount}</span>
            </div>

            <div class="summary-row">
                <span>运费</span>
                <span>${shippingFee}</span>
            </div>

            <div class="summary-divider"></div>

            <div class="summary-row total">
                <span>总计</span>
                <span>${total}</span>
            </div>

            <div class="coupon-section">
                <input type="text" placeholder="优惠券码" class="coupon-input">
                <button class="apply-btn">应用</button>
            </div>

            <a href="checkout.html" class="checkout-btn ${this.getSelectedItemCount() === 0 ? 'disabled' : ''}">
                去结算 (${this.getSelectedItemCount()})
            </a>

            <div class="continue-shopping">
                <a href="search.html" class="btn btn-outline">继续购物</a>
            </div>
        `;
    }

    /**
     * 绑定商品事件
     */
    bindItemEvents() {
        // 商品图片点击跳转到商品详情
        const itemImages = document.querySelectorAll('.item-image');
        itemImages.forEach(img => {
            img.addEventListener('click', (e) => {
                const itemElement = e.target.closest('.cart-item');
                const productId = itemElement.dataset.productId;
                if (productId) {
                    window.location.href = `product-detail.html?id=${productId}`;
                }
            });
        });

        // 商品名称点击跳转到商品详情
        const itemNames = document.querySelectorAll('.item-name');
        itemNames.forEach(name => {
            name.addEventListener('click', (e) => {
                const itemElement = e.target.closest('.cart-item');
                const productId = itemElement.dataset.productId;
                if (productId) {
                    window.location.href = `product-detail.html?id=${productId}`;
                }
            });
        });
    }

    /**
     * 更新选中项目
     */
    updateSelectedItems() {
        if (!this.cart || !this.cart.items) {
            this.selectedItems.clear();
            this.isAllSelected = false;
            return;
        }

        this.selectedItems.clear();
        let allSelected = true;

        this.cart.items.forEach(item => {
            if (item.selected && !item.isOutOfStock()) {
                this.selectedItems.add(item.id);
            } else {
                allSelected = false;
            }
        });

        this.isAllSelected = allSelected && this.cart.items.length > 0;
    }

    /**
     * 切换商品选择状态
     */
    async toggleItemSelection(itemId, selected) {
        try {
            State.setLoading(true);

            const result = await this.selectCartItem(itemId, selected);

            if (!result.success) {
                // 恢复checkbox状态
                const checkbox = document.querySelector(`.item-checkbox[data-item-id="${itemId}"]`);
                if (checkbox) {
                    checkbox.checked = !selected;
                }
                this.showNotification(result.message || '操作失败', 'error');
            }
        } catch (error) {
            console.error('Toggle selection failed:', error);
            this.showNotification('操作失败，请稍后重试', 'error');
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 切换全选状态
     */
    async toggleAllSelection(selected) {
        try {
            State.setLoading(true);

            // 调用全选API
            const response = await CartApi.selectAllCartItems(selected);

            if (response.success) {
                // 重新加载购物车数据
                await State.loadCart();
            } else {
                this.showNotification(response.message || '操作失败', 'error');
            }
        } catch (error) {
            console.error('Toggle all selection failed:', error);
            this.showNotification('操作失败，请稍后重试', 'error');
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 选择购物车商品
     */
    async selectCartItem(itemId, selected) {
        try {
            const response = await CartApi.selectCartItem(itemId, selected);
            return { success: response.success, message: response.message };
        } catch (error) {
            console.error('Select cart item failed:', error);
            return { success: false, message: '网络错误，请稍后重试' };
        }
    }

    /**
     * 增加商品数量
     */
    async increaseQuantity(itemId) {
        const item = this.cart.items.find(i => i.id === itemId);
        if (!item) return;

        const newQuantity = item.quantity + 1;
        await this.updateQuantity(itemId, newQuantity);
    }

    /**
     * 减少商品数量
     */
    async decreaseQuantity(itemId) {
        const item = this.cart.items.find(i => i.id === itemId);
        if (!item || item.quantity <= 1) return;

        const newQuantity = item.quantity - 1;
        await this.updateQuantity(itemId, newQuantity);
    }

    /**
     * 更新商品数量
     */
    async updateQuantity(itemId, quantity) {
        try {
            State.setLoading(true);

            if (quantity < 1) {
                quantity = 1;
            }

            const response = await State.updateCartItem(itemId, quantity);

            if (!response.success) {
                this.showNotification(response.message || '更新数量失败', 'error');
                // 恢复输入框值
                const input = document.querySelector(`.quantity-input[data-item-id="${itemId}"]`);
                if (input) {
                    const item = this.cart.items.find(i => i.id === itemId);
                    if (item) {
                        input.value = item.quantity;
                    }
                }
            }
        } catch (error) {
            console.error('Update quantity failed:', error);
            this.showNotification('更新数量失败，请稍后重试', 'error');
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 删除购物车商品
     */
    async removeCartItem(itemId) {
        try {
            State.setLoading(true);

            const response = await State.removeFromCart(itemId);

            if (!response.success) {
                this.showNotification(response.message || '删除失败', 'error');
            }
        } catch (error) {
            console.error('Remove cart item failed:', error);
            this.showNotification('删除失败，请稍后重试', 'error');
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 删除选中的商品
     */
    async removeSelectedItems() {
        const selectedIds = Array.from(this.selectedItems);

        if (selectedIds.length === 0) {
            this.showNotification('请先选择要删除的商品', 'warning');
            return;
        }

        if (!confirm(`确定要删除选中的 ${selectedIds.length} 件商品吗？`)) {
            return;
        }

        try {
            State.setLoading(true);

            const response = await CartApi.removeCartItems(selectedIds);

            if (response.success) {
                this.showNotification(`已删除 ${selectedIds.length} 件商品`, 'success');
                await State.loadCart();
            } else {
                this.showNotification(response.message || '删除失败', 'error');
            }
        } catch (error) {
            console.error('Remove selected items failed:', error);
            this.showNotification('删除失败，请稍后重试', 'error');
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 应用优惠券
     */
    async applyCoupon(couponCode) {
        if (!couponCode) {
            this.showNotification('请输入优惠券码', 'warning');
            return;
        }

        try {
            State.setLoading(true);

            // TODO: 实现优惠券API
            // const response = await CouponApi.applyCoupon(couponCode);

            // 临时模拟
            setTimeout(() => {
                this.showNotification('优惠券功能开发中', 'info');
                State.setLoading(false);
            }, 1000);

        } catch (error) {
            console.error('Apply coupon failed:', error);
            this.showNotification('优惠券应用失败，请稍后重试', 'error');
            State.setLoading(false);
        }
    }

    /**
     * 进入结算页面
     */
    async proceedToCheckout() {
        const selectedCount = this.getSelectedItemCount();

        if (selectedCount === 0) {
            this.showNotification('请选择要结算的商品', 'warning');
            return;
        }

        try {
            // 验证选中商品是否都有效
            const invalidItems = this.cart.items.filter(item =>
                this.selectedItems.has(item.id) && item.isOutOfStock()
            );

            if (invalidItems.length > 0) {
                this.showNotification('选中的商品包含缺货商品，请重新选择', 'warning');
                return;
            }

            // 跳转到结算页面
            window.location.href = 'checkout.html';
        } catch (error) {
            console.error('Proceed to checkout failed:', error);
            this.showNotification('进入结算页面失败，请稍后重试', 'error');
        }
    }

    /**
     * 获取选中商品数量
     */
    getSelectedItemCount() {
        return Array.from(this.selectedItems).length;
    }

    /**
     * 显示通知
     */
    showNotification(message, type = 'info') {
        // 使用全局通知系统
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

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.cartPage = new CartPage();
});