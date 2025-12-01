# 电商应用原型 (E-Commerce Prototype)

基于 Figma 设计稿构建的完整电商应用原型，包含产品搜索、购物车管理、结账流程和订单跟踪等功能。

## 🎯 项目概述

这个项目是根据 [Figma 设计稿](https://www.figma.com/design/XPPjdCD5GMD6m1LLXHwS2l/html.to.design-%E2%80%94-by-%E2%80%B9div%E2%80%BARIOTS-%E2%80%94-Import-websites-to-Figma-designs--web-html-css---Community-?t=MFaFSljD9r2czkig-0) 精确实现的电商应用原型。

## 📱 页面功能

### 1. 首页 (index.html)
- 欢迎页面介绍
- 四大功能特性展示
- 导航菜单
- 响应式设计

### 2. 商品搜索 (search.html)
- 智能搜索功能
- 多维度筛选（分类、价格区间、排序）
- 产品网格展示
- 实时搜索结果更新
- 一键加入购物车

### 3. 购物车 (cart.html)
- 商品数量调整
- 选择/取消选择功能
- 订单摘要实时计算
- 优惠券输入
- 批量删除功能

### 4. 结账流程 (checkout.html)
- 三步骤结账流程（配送 → 付款 → 确认）
- 配送方式选择
- 多种支付方式支持
- 表单验证
- SSL 安全支付标识

### 5. 订单管理 (order.html)
- 订单状态展示（待付款、已发货、已完成等）
- 订单搜索功能
- 状态筛选
- 订单操作（取消、付款、确认收货、再次购买）

## 🎨 设计特色

### 基于 Figma 设计
- 完全遵循设计稿的颜色、字体和布局规范
- 使用 Manrope 字体家族
- 精确的颜色变量系统
- 响应式设计适配

### 颜色系统
- 主色调：Azure Radiance (#137FEC)
- 文字色：Ebony (#111827)
- 背景色：White Porcelain (#F6F7F8)
- 状态色：Salem (成功)、Royal Blue (进行中)、Ecstasy (待处理)

### 字体规范
- Heading 1: 48px, ExtraBold (800)
- Heading 2: 20px, Bold (700)
- Body Text: 14-16px, Regular (400)
- Button Text: 14-16px, SemiBold (600)

## 🛠️ 技术栈

### 前端技术
- **HTML5**: 语义化标记
- **CSS3**: 现代 CSS 特性、Grid、Flexbox
- **Vanilla JavaScript**: ES6+ 特性、模块化设计
- **Responsive Design**: 移动优先的响应式设计

### 功能特性
- **LocalStorage**: 购物车数据持久化
- **状态管理**: 集中式的状态管理类
- **表单验证**: 前端实时验证
- **动画效果**: CSS 过渡和关键帧动画

## 📁 项目结构

```
ecommerce-prototype/
├── index.html              # 首页
├── search.html             # 商品搜索页面
├── cart.html               # 购物车页面
├── checkout.html           # 结账页面
├── order.html              # 订单管理页面
├── css/
│   └── style.css           # 共享样式文件
├── js/
│   └── main.js             # 主要 JavaScript 功能
└── README.md               # 项目说明文档
```

## 🚀 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd ecommerce-prototype
```

### 2. 直接打开
由于是纯前端项目，直接用浏览器打开 `index.html` 即可：

```bash
# 使用默认浏览器
open index.html

# 或者使用 Live Server 等工具
```

### 3. 开发环境
推荐使用支持 Live Server 的代码编辑器（如 VS Code）以获得最佳开发体验。

## 🔧 核心功能

### 购物车管理 (CartManager)
- 添加商品到购物车
- 更新商品数量
- 删除购物车商品
- 计算总价和商品数量
- 本地存储持久化

### 订单管理 (OrderManager)
- 创建新订单
- 订单状态更新
- 订单历史记录
- 订单号生成

### 搜索管理 (SearchManager)
- 搜索历史记录
- 实时搜索结果
- 筛选和排序功能

## 📱 响应式设计

### 断点设置
- **桌面端**: >1200px
- **平板端**: 768px - 1200px
- **手机端**: <768px
- **小屏手机**: <480px

### 适配特性
- 弹性布局 (Flexbox & Grid)
- 流式文字大小
- 触摸友好的按钮尺寸
- 优化的导航菜单

## 🎯 交互设计

### 用户体验
- 即时反馈和通知
- 加载状态指示器
- 表单验证提示
- 平滑的页面过渡
- 键盘快捷键支持

### 动画效果
- 页面加载淡入动画
- 按钮悬停效果
- 卡片悬停变换
- 加载旋转动画

## 🔒 数据存储

### LocalStorage 使用
- **cart**: 购物车商品数据
- **orders**: 订单历史记录
- **searchHistory**: 搜索历史

### 数据结构示例
```javascript
// 购物车数据
{
  "id": 1698394123456,
  "name": "无线蓝牙耳机",
  "price": 299.00,
  "quantity": 1,
  "variant": "颜色: 黑色"
}

// 订单数据
{
  "id": "20231026001",
  "date": "2023-10-26",
  "status": "completed",
  "items": [...],
  "total": 2799.00
}
```

## 🎨 样式系统

### CSS 变量
项目使用 CSS 自定义属性实现主题化：

```css
:root {
    --azure-radiance: #137FEC;
    --ebony: #111827;
    --white-porcelain: #F6F7F8;
    --mystic: #E5E7EB;
    /* ... 更多变量 */
}
```

### 组件化样式
- 模块化的 CSS 类
- 可复用的组件样式
- 统一的间距和尺寸系统

## 🧪 测试功能

### 功能测试
- ✅ 搜索和筛选功能
- ✅ 购物车添加/删除/更新
- ✅ 结账流程完整性
- ✅ 订单状态管理
- ✅ 响应式设计

### 浏览器兼容性
- ✅ Chrome (最新版本)
- ✅ Firefox (最新版本)
- ✅ Safari (最新版本)
- ✅ Edge (最新版本)

## 🚀 部署说明

### 静态托管
项目可以部署到任何静态托管服务：

- **Netlify**: 拖拽部署
- **Vercel**: Git 集成部署
- **GitHub Pages**: 免费静态托管
- **Firebase Hosting**: Google 静态托管

### 本地服务器
```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .

# PHP
php -S localhost:8000
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目基于 MIT 许可证开源 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- 感谢 [Figma](https://www.figma.com/) 提供的强大设计工具
- 感谢 [Google Fonts](https://fonts.google.com/) 提供的 Manrope 字体
- 设计灵感来源于原始的 html.to.design 社区项目

---

**开发完成时间**: 2024年11月24日
**项目状态**: ✅ 完成并可用