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
- Axios 客户端在 `src/api`，TanStack Vue Query 管理读取状态和缓存，Pinia 已注册用于后续业务状态。Motion for Vue 和 VueUse 处理首页入场与减少动态效果偏好。

第一阶段提供品牌首页、家居商品列表及详情读取、购物车空状态。购物车业务、收藏和结算留待后续阶段。静态部署时，将前端路由回退到 `index.html`，以支持直接访问和刷新商品详情地址。
