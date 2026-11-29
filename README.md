# SELECT.

Good things, thoughtfully selected.

《基于 Vue3 的在线商城前端设计与实现》综合课程设计。SELECT. 是一个现代生活方式选物商城，商品数据来自 [DummyJSON](https://dummyjson.com/docs/products)。

## 本地运行

使用 Node.js 22.13+（22.x）或 24+，以及 pnpm 10.32.1。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

API 默认使用 `https://dummyjson.com`。需要切换数据源时，可复制 `.env.example` 为 `.env.local` 并设置 `VITE_API_BASE_URL`。

| 命令                | 用途                        |
| ------------------- | --------------------------- |
| `pnpm type-check`   | 检查 Vue 和 TypeScript 类型 |
| `pnpm lint`         | 运行 ESLint                 |
| `pnpm format:check` | 检查 Prettier 格式          |
| `pnpm format`       | 格式化源文件                |
| `pnpm build`        | 构建生产产物并检查类型      |
| `pnpm preview`      | 本地预览生产产物            |

## 工程结构

- Vue 3 Composition API、TypeScript、Vite 和 Vue Router 提供 SPA 底座。页面路由在 `src/router`，共用导航和页脚在 `src/components/layout`。
- [Nuxt UI v4 的 Vue 集成](https://ui.nuxt.com/docs/getting-started/installation/vue)连接 Tailwind CSS v4 与本地打包的 Lucide 图标。品牌令牌在 `src/assets/main.css`，Inter 本地加载，中文使用系统字体回退。
- Axios 客户端在 `src/api`，TanStack Vue Query 管理商品和分类请求、缓存及取消。Pinia 购物车在 `src/stores/cart.ts`，VueUse 将购物车保存到当前浏览器的 LocalStorage。Motion for Vue 处理首页入场效果。

- `/` 展示分类入口和高评分商品，`/products/:id` 提供商品图片、规格、评价和同类推荐。
- `/products` 每页显示 12 件商品。搜索、分类、价格、评分、排序和页码保存在 URL 中。价格、评分阈值及搜索与分类交集在完整候选集上计算。
- `/cart` 支持合并同款、调整数量、删除、清空和刷新恢复。数量上限使用已读取的商品库存，金额以整数美分计算，统一显示为 USD。

静态部署时，将前端路由回退到 `index.html`，以支持直接访问和刷新商品详情地址。
