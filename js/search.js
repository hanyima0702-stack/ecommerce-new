/**
 * 搜索页面专用脚本
 * 负责商品搜索、筛选、排序等功能
 *
 * @author E-Commerce Platform
 * @version 1.0.0
 */

/**
 * 搜索页面类
 */
class SearchPage {
    constructor() {
        this.currentPage = 1;
        this.pageSize = 12;
        this.searchParams = {
            keyword: '',
            categoryIds: [],
            brandIds: [],
            minPrice: null,
            maxPrice: null,
            tag: '',
            isFeatured: null,
            isNew: null,
            isHot: null,
            sortBy: 'created_time',
            sortOrder: 'desc',
            status: 1
        };

        this.categories = [];
        this.brands = [];
        this.searchResults = [];

        this.init();
    }

    /**
     * 初始化搜索页面
     */
    async init() {
        // 等待状态管理器初始化完成
        if (!window.stateManager) {
            setTimeout(() => this.init(), 100);
            return;
        }

        try {
            // 加载筛选数据
            await this.loadFilters();

            // 初始化UI组件
            this.initSearchBar();
            this.initFilters();
            this.initSortDropdown();
            this.initPagination();

            // 从URL参数获取搜索条件
            this.loadSearchParamsFromURL();

            // 执行初始搜索
            await this.performSearch();

            // 绑定事件监听器
            this.bindEventListeners();

            console.log('Search page initialized');
        } catch (error) {
            console.error('Failed to initialize search page:', error);
            State.setError('搜索页面初始化失败');
        }
    }

    /**
     * 加载筛选数据
     */
    async loadFilters() {
        try {
            // 从状态管理器获取数据
            this.categories = State.get('products.categories') || [];
            this.brands = State.get('products.brands') || [];

            // 如果状态管理器中没有数据，直接从API加载
            if (this.categories.length === 0) {
                const categoryResponse = await CategoryApi.getCategories();
                if (categoryResponse.success) {
                    this.categories = categoryResponse.data;
                }
            }

            if (this.brands.length === 0) {
                const brandResponse = await BrandApi.getBrands();
                if (brandResponse.success) {
                    this.brands = brandResponse.data;
                }
            }

            // 渲染筛选器
            this.renderCategoryFilters();
            this.renderBrandFilters();

        } catch (error) {
            console.error('Failed to load filters:', error);
        }
    }

    /**
     * 初始化搜索栏
     */
    initSearchBar() {
        const searchInput = document.querySelector('.search-input');
        const searchBtn = document.querySelector('.search-btn');

        if (searchInput) {
            // 绑定Enter键搜索
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSearch();
                }
            });

            // 绑定输入变化（实时搜索建议）
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.searchParams.keyword = e.target.value.trim();
                    this.updateSearchButton();
                }, 300);
            });
        }

        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch());
        }
    }

    /**
     * 初始化筛选器
     */
    initFilters() {
        // 价格范围筛选器
        this.initPriceFilter();

        // 评分筛选器
        this.initRatingFilter();

        // 标签筛选器
        this.initTagFilter();

        // 特性筛选器（新品、热销、推荐）
        this.initFeatureFilters();
    }

    /**
     * 初始化价格筛选器
     */
    initPriceFilter() {
        const priceInputs = document.querySelectorAll('.price-input');
        priceInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const { min, max } = this.getPriceRange();
                this.searchParams.minPrice = min;
                this.searchParams.maxPrice = max;
                this.applyFilters();
            });
        });
    }

    /**
     * 初始化评分筛选器
     */
    initRatingFilter() {
        const ratingInputs = document.querySelectorAll('.rating-filter input');
        ratingInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.searchParams.rating = this.getSelectedRatings();
                this.applyFilters();
            });
        });
    }

    /**
     * 初始化标签筛选器
     */
    initTagFilter() {
        const tagInputs = document.querySelectorAll('.tag-filter input');
        tagInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.searchParams.tag = this.getSelectedTags();
                this.applyFilters();
            });
        });
    }

    /**
     * 初始化特性筛选器
     */
    initFeatureFilters() {
        const featureInputs = document.querySelectorAll('.feature-filter input');
        featureInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const feature = e.target.value;
                const isChecked = e.target.checked;

                switch (feature) {
                    case 'featured':
                        this.searchParams.isFeatured = isChecked ? 1 : null;
                        break;
                    case 'new':
                        this.searchParams.isNew = isChecked ? 1 : null;
                        break;
                    case 'hot':
                        this.searchParams.isHot = isChecked ? 1 : null;
                        break;
                }

                this.applyFilters();
            });
        });
    }

    /**
     * 初始化排序下拉菜单
     */
    initSortDropdown() {
        const sortSelect = document.querySelector('.sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                this.searchParams.sortBy = sortBy;
                this.searchParams.sortOrder = sortOrder;
                this.applyFilters();
            });
        }
    }

    /**
     * 初始化分页
     */
    initPagination() {
        const paginationContainer = document.querySelector('.pagination');
        if (paginationContainer) {
            paginationContainer.addEventListener('click', (e) => {
                const pageBtn = e.target.closest('.page-btn');
                if (pageBtn && !pageBtn.classList.contains('active')) {
                    const pageNum = parseInt(pageBtn.textContent) ||
                                   (pageBtn.classList.contains('prev') ? this.currentPage - 1 :
                                    pageBtn.classList.contains('next') ? this.currentPage + 1 : this.currentPage);

                    if (pageNum > 0 && pageNum <= this.getTotalPages()) {
                        this.currentPage = pageNum;
                        this.performSearch();
                    }
                }
            });
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 订阅状态变化
        State.subscribe('ui.loading', this.handleLoadingChange.bind(this));
        State.subscribe('ui.error', this.handleErrorChange.bind(this));

        // 订阅购物车变化
        State.subscribe('cart.itemCount', this.updateCartBadge.bind(this));

        // 浏览器前进后退
        window.addEventListener('popstate', (e) => {
            this.loadSearchParamsFromURL();
            this.performSearch();
        });
    }

    /**
     * 处理加载状态变化
     */
    handleLoadingChange(loading) {
        const resultsContainer = document.querySelector('.products-grid');
        if (resultsContainer) {
            if (loading) {
                resultsContainer.innerHTML = `
                    <div class="loading-container">
                        <div class="loading-spinner"></div>
                        <p>正在搜索商品...</p>
                    </div>
                `;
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
     * 处理搜索
     */
    handleSearch() {
        this.currentPage = 1;
        this.updateURL();
        this.performSearch();
    }

    /**
     * 执行搜索
     */
    async performSearch() {
        try {
            State.setLoading(true);
            State.setError(null);

            const searchParams = {
                ...this.searchParams,
                pageNum: this.currentPage,
                pageSize: this.pageSize
            };

            const response = await State.searchProducts(searchParams);

            // --- 调试日志 --- //
            console.log('Search API Response:', response);
            // ---------------- //

            if (response.success) {
                this.searchResults = response.data.records || [];
                this.renderSearchResults(response.data);
                this.updatePagination(response.data);
                this.updateSearchStats(response.data);
            } else {
                throw new Error(response.message || '搜索失败');
            }
        } catch (error) {
            console.error('Search failed:', error);
            this.renderEmptyState('搜索失败，请稍后重试');
            State.setError(error.message);
        } finally {
            State.setLoading(false);
        }
    }

    /**
     * 渲染搜索结果
     */
    renderSearchResults(data) {
        const container = document.querySelector('.products-grid');

        // --- 调试日志 --- //
        console.log('Rendering search results with data:', data);
        console.log('Found container element:', container);
        // ---------------- //

        if (!container) return;

        if (!data.records || data.records.length === 0) {
            this.renderEmptyState();
            return;
        }

        const productsHTML = data.records.map(product => this.createProductCard(product)).join('');
        container.innerHTML = productsHTML;

        // 绑定商品卡片事件
        this.bindProductCardEvents();
    }

    /**
     * 创建商品卡片HTML
     */
    createProductCard(product) {
        const imageUrl = product.imageUrl || 'assets/icons/product-placeholder.png';
        const price = ApiUtils.formatPrice(product.price);
        const originalPrice = product.originalPrice ? ApiUtils.formatPrice(product.originalPrice) : '';
        const rating = this.renderRating(product.averageRating || 0, product.reviewCount || 0);

        return `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="${imageUrl}" alt="${product.name}"
                         onerror="this.src='assets/icons/product-placeholder.png'">
                    ${product.isNew ? '<span class="product-badge new">新品</span>' : ''}
                    ${product.isHot ? '<span class="product-badge hot">热销</span>' : ''}
                    ${product.isFeatured ? '<span class="product-badge featured">推荐</span>' : ''}
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description || ''}</p>
                    <div class="product-meta">
                        <span class="product-category">${product.categoryName || ''}</span>
                        <span class="product-brand">${product.brandName || ''}</span>
                    </div>
                    <div class="product-rating">
                        ${rating}
                    </div>
                    <div class="product-actions">
                        <div class="price-info">
                            <span class="product-price">${price}</span>
                            ${originalPrice ? `<span class="product-original-price">${originalPrice}</span>` : ''}
                        </div>
                        <button class="add-to-cart" data-product-id="${product.id}"
                                ${product.stock <= 0 ? 'disabled' : ''}>
                            <img src="assets/icons/cart.png" alt="Add to Cart" width="16" height="20">
                            ${product.stock <= 0 ? '缺货' : '加入购物车'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染评分
     */
    renderRating(rating, count) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        let starsHTML = '';

        // 实心星星
        for (let i = 0; i < fullStars; i++) {
            starsHTML += '<img src="assets/icons/star-full.png" alt="Star" class="star-icon">';
        }

        // 半星
        if (hasHalfStar) {
            starsHTML += '<img src="assets/icons/star-half.png" alt="Half Star" class="star-icon">';
        }

        // 空心星星
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += '<img src="assets/icons/star-empty.png" alt="Empty Star" class="star-icon">';
        }

        return `
            ${starsHTML}
            <span class="rating-count">(${count})</span>
        `;
    }

    /**
     * 渲染空状态
     */
    renderEmptyState(message = '未找到相关商品') {
        const container = document.querySelector('.products-grid');
        if (!container) return;

        container.innerHTML = `
            <div class="empty-state">
                <img src="assets/icons/empty-search.png" alt="No results" width="80" height="80">
                <h3>${message}</h3>
                <p>尝试调整搜索条件或浏览其他商品</p>
                <button class="btn btn-outline" onclick="searchPage.clearFilters()">清除筛选条件</button>
            </div>
        `;
    }

    /**
     * 渲染分类筛选器
     */
    renderCategoryFilters() {
        const container = document.querySelector('.category-filters');
        if (!container || !this.categories.length) return;

        const categoriesHTML = this.categories.map(category => `
            <label class="filter-option">
                <input type="checkbox" value="${category.id}"
                       ${this.searchParams.categoryIds.includes(category.id) ? 'checked' : ''}>
                <span>${category.name}</span>
            </label>
        `).join('');

        container.innerHTML = categoriesHTML;

        // 绑定事件
        container.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                this.updateCategoryFilters();
                this.applyFilters();
            }
        });
    }

    /**
     * 渲染品牌筛选器
     */
    renderBrandFilters() {
        const container = document.querySelector('.brand-filters');
        if (!container || !this.brands.length) return;

        const brandsHTML = this.brands.map(brand => `
            <label class="filter-option">
                <input type="checkbox" value="${brand.id}"
                       ${this.searchParams.brandIds.includes(brand.id) ? 'checked' : ''}>
                <span>${brand.name}</span>
            </label>
        `).join('');

        container.innerHTML = brandsHTML;

        // 绑定事件
        container.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                this.updateBrandFilters();
                this.applyFilters();
            }
        });
    }

    /**
     * 绑定商品卡片事件
     */
    bindProductCardEvents() {
        // 加入购物车按钮
        const addToCartButtons = document.querySelectorAll('.add-to-cart');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', async (e) => {
                e.preventDefault();
                const productId = parseInt(button.dataset.productId);
                await this.addToCart(productId);
            });
        });

        // 商品图片点击（查看详情）
        const productImages = document.querySelectorAll('.product-image img');
        productImages.forEach(img => {
            img.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                const productId = card.dataset.productId;
                this.viewProductDetail(productId);
            });
        });

        // 商品名称点击（查看详情）
        const productNames = document.querySelectorAll('.product-name');
        productNames.forEach(name => {
            name.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                const productId = card.dataset.productId;
                this.viewProductDetail(productId);
            });
        });
    }

    /**
     * 添加到购物车
     */
    async addToCart(productId) {
        try {
            const result = await State.addToCart(productId, 1);

            if (result.success) {
                this.showNotification('已添加到购物车', 'success');
                this.updateCartBadge();
            } else {
                this.showNotification(result.message, 'error');
            }
        } catch (error) {
            console.error('Add to cart failed:', error);
            this.showNotification('添加到购物车失败', 'error');
        }
    }

    /**
     * 查看商品详情
     */
    viewProductDetail(productId) {
        // 跳转到商品详情页或显示详情弹窗
        window.location.href = `product-detail.html?id=${productId}`;
    }

    /**
     * 应用筛选条件
     */
    applyFilters() {
        this.currentPage = 1;
        this.updateURL();
        this.performSearch();
    }

    /**
     * 更新分类筛选器
     */
    updateCategoryFilters() {
        const checkboxes = document.querySelectorAll('.category-filters input[type="checkbox"]:checked');
        this.searchParams.categoryIds = Array.from(checkboxes).map(cb => parseInt(cb.value));
    }

    /**
     * 更新品牌筛选器
     */
    updateBrandFilters() {
        const checkboxes = document.querySelectorAll('.brand-filters input[type="checkbox"]:checked');
        this.searchParams.brandIds = Array.from(checkboxes).map(cb => parseInt(cb.value));
    }

    /**
     * 获取价格范围
     */
    getPriceRange() {
        const minInput = document.querySelector('.price-input.min');
        const maxInput = document.querySelector('.price-input.max');

        const min = minInput ? parseFloat(minInput.value) || null : null;
        const max = maxInput ? parseFloat(maxInput.value) || null : null;

        return { min, max };
    }

    /**
     * 获取选中的评分
     */
    getSelectedRatings() {
        const checkedInputs = document.querySelectorAll('.rating-filter input:checked');
        return Math.min(...Array.from(checkedInputs).map(input => parseInt(input.value)));
    }

    /**
     * 获取选中的标签
     */
    getSelectedTags() {
        const checkedInputs = document.querySelectorAll('.tag-filter input:checked');
        return checkedInputs.map(input => input.value).join(',');
    }

    /**
     * 从URL参数加载搜索条件
     */
    loadSearchParamsFromURL() {
        const urlParams = new URLSearchParams(window.location.search);

        this.searchParams.keyword = urlParams.get('keyword') || '';
        this.searchParams.categoryIds = urlParams.get('categoryIds') ?
            urlParams.get('categoryIds').split(',').map(id => parseInt(id)) : [];
        this.searchParams.brandIds = urlParams.get('brandIds') ?
            urlParams.get('brandIds').split(',').map(id => parseInt(id)) : [];
        this.searchParams.minPrice = urlParams.get('minPrice') ? parseFloat(urlParams.get('minPrice')) : null;
        this.searchParams.maxPrice = urlParams.get('maxPrice') ? parseFloat(urlParams.get('maxPrice')) : null;
        this.searchParams.sortBy = urlParams.get('sortBy') || 'created_time';
        this.searchParams.sortOrder = urlParams.get('sortOrder') || 'desc';
        this.currentPage = parseInt(urlParams.get('pageNum')) || 1;

        // 更新UI
        this.updateSearchBar();
        this.updateFiltersUI();
    }

    /**
     * 更新URL参数
     */
    updateURL() {
        const urlParams = new URLSearchParams();

        if (this.searchParams.keyword) {
            urlParams.set('keyword', this.searchParams.keyword);
        }

        if (this.searchParams.categoryIds.length > 0) {
            urlParams.set('categoryIds', this.searchParams.categoryIds.join(','));
        }

        if (this.searchParams.brandIds.length > 0) {
            urlParams.set('brandIds', this.searchParams.brandIds.join(','));
        }

        if (this.searchParams.minPrice !== null) {
            urlParams.set('minPrice', this.searchParams.minPrice);
        }

        if (this.searchParams.maxPrice !== null) {
            urlParams.set('maxPrice', this.searchParams.maxPrice);
        }

        if (this.searchParams.sortBy !== 'created_time' || this.searchParams.sortOrder !== 'desc') {
            urlParams.set('sortBy', this.searchParams.sortBy);
            urlParams.set('sortOrder', this.searchParams.sortOrder);
        }

        if (this.currentPage !== 1) {
            urlParams.set('pageNum', this.currentPage);
        }

        const newURL = `${window.location.pathname}${urlParams.toString() ? '?' + urlParams.toString() : ''}`;
        window.history.pushState({ searchParams: this.searchParams }, '', newURL);
    }

    /**
     * 更新搜索栏UI
     */
    updateSearchBar() {
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.value = this.searchParams.keyword;
        }
    }

    /**
     * 更新筛选器UI
     */
    updateFiltersUI() {
        // 更新分类复选框
        this.searchParams.categoryIds.forEach(categoryId => {
            const checkbox = document.querySelector(`.category-filters input[value="${categoryId}"]`);
            if (checkbox) checkbox.checked = true;
        });

        // 更新品牌复选框
        this.searchParams.brandIds.forEach(brandId => {
            const checkbox = document.querySelector(`.brand-filters input[value="${brandId}"]`);
            if (checkbox) checkbox.checked = true;
        });

        // 更新价格输入
        const minInput = document.querySelector('.price-input.min');
        const maxInput = document.querySelector('.price-input.max');
        if (minInput && this.searchParams.minPrice !== null) {
            minInput.value = this.searchParams.minPrice;
        }
        if (maxInput && this.searchParams.maxPrice !== null) {
            maxInput.value = this.searchParams.maxPrice;
        }

        // 更新排序选择
        const sortSelect = document.querySelector('.sort-select');
        if (sortSelect) {
            sortSelect.value = `${this.searchParams.sortBy}-${this.searchParams.sortOrder}`;
        }
    }

    /**
     * 更新搜索统计信息
     */
    updateSearchStats(data) {
        const resultsCount = document.querySelector('.results-count');
        if (resultsCount) {
            const keyword = this.searchParams.keyword || '全部商品';
            const total = data.total || 0;
            const start = (this.currentPage - 1) * this.pageSize + 1;
            const end = Math.min(start + data.records.length - 1, total);

            resultsCount.textContent = `显示 ${start}-${end} 个结果，共 ${total} 个 "${keyword}"`;
        }
    }

    /**
     * 更新分页
     */
    updatePagination(data) {
        const container = document.querySelector('.pagination');
        if (!container) return;

        const totalPages = this.getTotalPages();
        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        let paginationHTML = '';

        // 上一页按钮
        paginationHTML += `
            <button class="page-btn ${this.currentPage === 1 ? 'disabled' : ''}"
                    ${this.currentPage === 1 ? 'disabled' : ''}>
                <img src="assets/icons/prev.png" alt="Previous" width="24" height="24">
            </button>
        `;

        // 页码按钮
        const pageNumbers = this.getPageNumbers();
        pageNumbers.forEach(pageNum => {
            if (pageNum === '...') {
                paginationHTML += '<span class="page-dots">...</span>';
            } else {
                paginationHTML += `
                    <button class="page-btn ${pageNum === this.currentPage ? 'active' : ''}">
                        ${pageNum}
                    </button>
                `;
            }
        });

        // 下一页按钮
        paginationHTML += `
            <button class="page-btn ${this.currentPage === totalPages ? 'disabled' : ''}"
                    ${this.currentPage === totalPages ? 'disabled' : ''}>
                <img src="assets/icons/next.png" alt="Next" width="24" height="24">
            </button>
        `;

        container.innerHTML = paginationHTML;
    }

    /**
     * 获取总页数
     */
    getTotalPages() {
        const total = this.searchResults.total || 0;
        return Math.ceil(total / this.pageSize);
    }

    /**
     * 获取要显示的页码
     */
    getPageNumbers() {
        const totalPages = this.getTotalPages();
        const current = this.currentPage;

        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        if (current <= 3) {
            return [1, 2, 3, 4, 5, '...', totalPages];
        }

        if (current >= totalPages - 2) {
            return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        }

        return [1, '...', current - 1, current, current + 1, '...', totalPages];
    }

    /**
     * 更新购物车徽章
     */
    updateCartBadge() {
        const itemCount = State.get('cart.itemCount');
        const cartLink = document.querySelector('a[href="cart.html"]');

        if (cartLink) {
            // 移除现有徽章
            const existingBadge = cartLink.querySelector('.cart-badge');
            if (existingBadge) {
                existingBadge.remove();
            }

            // 添加新徽章
            if (itemCount > 0) {
                const badge = document.createElement('span');
                badge.className = 'cart-badge';
                badge.textContent = itemCount > 99 ? '99+' : itemCount;
                cartLink.appendChild(badge);
            }
        }
    }

    /**
     * 显示通知
     */
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // 添加到页面
        document.body.appendChild(notification);

        // 动画显示
        setTimeout(() => notification.classList.add('show'), 10);

        // 自动移除
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * 清除筛选条件
     */
    clearFilters() {
        this.searchParams = {
            keyword: '',
            categoryIds: [],
            brandIds: [],
            minPrice: null,
            maxPrice: null,
            tag: '',
            isFeatured: null,
            isNew: null,
            isHot: null,
            sortBy: 'created_time',
            sortOrder: 'desc',
            status: 1
        };

        this.currentPage = 1;
        this.updateURL();
        this.updateSearchBar();
        this.updateFiltersUI();
        this.performSearch();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.searchPage = new SearchPage();
});