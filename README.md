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
- Axios 客户端在 `src/api`，TanStack Vue Query 管理商品和分类请求、缓存及取消。Pinia 购物车在 `src/stores/cart.ts`，VueUse 将购物车保存到当前浏览器的 LocalStorage。Motion for Vue 按需加载加购动效。

- `/` 展示家居专题、分类入口、横向精选商品及高评分推荐，`/products/:id` 提供商品图片、规格、评价和同类推荐。
- `/products` 每页显示 12 件商品。搜索、分类、价格、评分、排序和页码保存在 URL 中。价格、评分阈值及搜索与分类交集在完整候选集上计算。
- `/cart` 支持合并同款、调整数量、删除、清空和刷新恢复。数量上限使用已读取的商品库存，金额以整数美分计算，统一显示为 USD。

- `/wishlist` 在本机保存收藏。商品卡支持快速预览、数量选择与加购。全局搜索支持 Ctrl/Cmd + K、方向键、Enter 和 Esc。
- 全局购物袋抽屉与 `/cart` 共享库存校验和数量。`/checkout` 使用浏览器表单校验并模拟提交，只清空当前购物车。收货信息仅保留在页面内存中。

## 组件与素材

商品卡的图片、标题链接与快捷操作布局改编自 [HyperUI Product Cards](https://github.com/markmead/hyperui/blob/main/public/examples/marketing/product-cards/3.html)。弹窗、命令面板、抽屉、数量输入和提示使用 Nuxt UI。Nuxt UI、HyperUI、Motion for Vue 使用 MIT 许可，Lucide 图标包含 ISC 与 Feather MIT 许可，Inter 使用 SIL Open Font License。许可文本随站点发布在 [third-party-notices.txt](public/third-party-notices.txt)。

首页封面沿用项目已有静物图。商品区与专题商品图引用 DummyJSON API 返回的 CDN 地址。DummyJSON 的项目代码采用 [MIT 许可](https://github.com/Ovi/DummyJSON/blob/master/LICENSE)，第三方商品品牌及图片权利归各自权利人。

静态部署时，将前端路由回退到 `index.html`，以支持直接访问和刷新商品详情地址。
