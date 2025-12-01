document.addEventListener('DOMContentLoaded', () => {
    const productsGrid = document.getElementById('products-grid');

    if (productsGrid) {
        loadHotProducts(productsGrid);
    }
});

/**
 * 加载热门商品并渲染到页面
 * @param {HTMLElement} container - 用于显示商品的容器元素
 */
async function loadHotProducts(container) {
    try {
        // 显示加载状态
        container.innerHTML = '<p class="loading-text">正在加载热门商品...</p>';

        const response = await ProductApi.getHotProducts(8);

        if (response.success && Array.isArray(response.data)) {
            const products = response.data;
            // 清空加载提示
            container.innerHTML = '';

            if (products.length === 0) {
                container.innerHTML = '<p class="info-text">暂无热门商品</p>';
                return;
            }

            products.forEach(product => {
                const productCard = createProductCard(product);
                container.innerHTML += productCard;
            });
        } else {
            throw new Error(response.message || '获取商品数据失败');
        }
    } catch (error) {
        console.error('加载热门商品失败:', error);
        container.innerHTML = '<p class="error-text">无法加载商品，请稍后重试。</p>';
    }
}

/**
 * 根据商品数据创建单个商品卡片的HTML字符串
 * @param {object} product - 商品数据对象
 * @returns {string} - 商品卡片的HTML字符串
 */
function createProductCard(product) {
    // 使用默认图片，因为API响应中可能没有图片URL
    const imageUrl = product.imageUrl || 'assets/images/default-product.png';
    const price = ApiUtils.formatPrice(product.price);

    return `
        <div class="product-card">
            <div class="product-image-container">
                <img src="${imageUrl}" alt="${product.name}" class="product-image">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">${price}</p>
            </div>
            <div class="product-actions">
                <button class="btn btn-primary" onclick="cartManager.addToCart('${product.name}', ${product.price})">加入购物车</button>
            </div>
        </div>
    `;
}
