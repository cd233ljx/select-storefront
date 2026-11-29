# SELECT.

《基于 Vue 3 的在线商城前端设计与实现》综合课程设计。SELECT. 是生活方式选物商城，使用 DummyJSON 的公开 REST API 展示演示商品，支持从浏览、收藏到购物袋与模拟结算的完整流程。

## 本地运行

使用 Node.js 22.13+（22.x）或 24+，以及 pnpm 10.32.1。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的本地地址。开发环境和构建产物都需要访问 `https://dummyjson.com` 及商品图片 CDN。若需切换到兼容的 API，可复制 `.env.example` 为 `.env.local`，填写 `VITE_API_BASE_URL` 后重启开发服务或重新构建。

| 命令                | 用途                                     |
| ------------------- | ---------------------------------------- |
| `pnpm type-check`   | 检查 Vue 和 TypeScript 类型              |
| `pnpm lint`         | 运行 ESLint                              |
| `pnpm test`         | 运行购物袋金额、库存及组合筛选的单元测试 |
| `pnpm format:check` | 检查 Prettier 格式                       |
| `pnpm build`        | 构建 `dist/` 并检查类型                  |
| `pnpm preview`      | 在本地预览生产产物                       |

## 功能与路由

| 地址            | 功能                                                                 |
| --------------- | -------------------------------------------------------------------- |
| `/`             | 家居特辑、分类入口、编辑精选滑轨、生活专题和高评分商品               |
| `/products`     | 关键词搜索、分类、价格和评分组合筛选，支持排序与每页 12 件商品的分页 |
| `/products/:id` | 商品相册和放大预览、价格、评分、描述、库存、规格、评价及同类商品     |
| `/cart`         | 合并同款、增减数量、删除、清空和金额汇总，与全局购物袋抽屉实时同步   |
| `/wishlist`     | 收藏与取消收藏，在当前浏览器刷新后恢复                               |
| `/checkout`     | 收货信息验证和订单摘要，提交成功后清空购物袋并显示本次模拟结果       |

商品查询提供加载、无结果、失败重试及详情不存在的提示。商品图片加载失败时在原图片位置显示替代图标。

## 技术栈与目录

Vue 3 Composition API、TypeScript、Vite 和 Vue Router 负责页面及路由。Nuxt UI、Tailwind CSS 和 Lucide 提供界面组件和图标。Axios 负责请求，TanStack Vue Query 管理查询，Pinia 和 VueUse 负责本地状态，Motion for Vue 用于加购动画。

```text
src/
  api/           Axios 客户端和商品接口
  assets/        本地封面、图片回退资源和样式
  components/    导航、商品展示和购物袋组件
  composables/   查询、交互及弹层焦点逻辑
  router/        路由、标题和滚动恢复
  stores/        购物袋及收藏状态
  utils/         分类映射、价格、筛选和列表动效工具
  views/         各路由页面
public/          站点图标、许可说明及静态路由回退配置
tests/           购物核心逻辑单元测试
```

## DummyJSON API 与数据流

| 请求                           | 用途                              |
| ------------------------------ | --------------------------------- |
| `GET /products`                | 首页、商品列表及高评分推荐候选    |
| `GET /products/search?q=lamp`  | 商品列表与 Spotlight 的关键词检索 |
| `GET /products/categories`     | 分类筛选选项                      |
| `GET /products/category/:slug` | 分类商品及详情页同类推荐          |
| `GET /products/:id`            | 商品详情及库存                    |

- 列表与搜索使用 `select` 提取卡片字段，通过 `limit`、`skip`、`sortBy` 和 `order` 处理服务端分页和排序。首页精选与需要组合筛选的请求使用 `limit=0` 取完整候选集。组合筛选在客户端取分类、价格及评分的交集，再排序和分页。API 参数见 [DummyJSON 商品文档](https://dummyjson.com/docs/products)。
- 商品列表将关键词、分类、价格、评分、排序和页码写入 URL。列表搜索和 Spotlight 分别以约 320 ms 和 160 ms 防抖。Vue Query 将请求参数纳入缓存键，Axios 接收取消信号。商品查询通常在 60 秒内复用，分类在 5 分钟内复用。
- Pinia 让页面和抽屉共享购物袋数据。购物袋和收藏通过 LocalStorage 持久化在当前浏览器，键为 `select.cart.v1` 和 `select.wishlist.v1`。购物袋依据已读到的库存限制数量，查看详情时用最新的商品响应校正已有条目。商品使用 API 的 `price`，合计以整数美分计算并显示为 USD。
- 模拟结算在浏览器中验证表单，生成一次页面内确认结果并清空购物袋。收货信息只在当前页面内存中处理。

## 视觉与交互

- 暖白底色、橄榄绿和衬线封面延续生活方式编辑风格。路由按页拆包，列表和缩略图使用原生懒加载，Lucide 图标随站点打包。
- 桌面使用 Mega Menu 和悬浮商品快捷操作。手机端使用导航和筛选抽屉，商品快捷操作直接显示，相册支持横向滑动。
- Spotlight 可用 Ctrl/Cmd + K 打开，方向键选择，Enter 打开结果，Esc 关闭。商品支持快速预览、相册放大和飞入购物袋动效。系统启用减少动态效果时，加购动画停用，页面过渡缩短。

## 静态部署

运行 `pnpm build` 后，将 `dist/` 发布到站点根路径。Vue Router 使用 History 模式，主机应先提供存在的静态文件，再将前端路由请求回退到 `index.html`。本地可先运行 `pnpm preview`，然后直接打开并刷新 `/products/12`。部署配置见 [Vite 静态部署文档](https://vite.dev/guide/static-deploy.html) 和 [Vue Router History 模式文档](https://router.vuejs.org/guide/essentials/history-mode.html)。

- 对于 Netlify，构建命令为 `pnpm build`，发布目录为 `dist`。`public/_redirects` 随构建复制至产物目录，提供 History 路由回退。[Netlify SPA 重写文档](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/#history-pushstate-and-single-page-apps)
- 对于 Nginx，将站点 `root` 指向 `dist` 的绝对路径，并在 `server` 块内使用以下配置。

```nginx
location /assets/ {
    try_files $uri =404;
}

location / {
    try_files $uri $uri/ /index.html;
}
```

## 第三方组件与素材

- 商品卡布局改编自 HyperUI Product Cards，采用 MIT 许可。弹窗、抽屉、命令面板及数量组件来自 Nuxt UI，加购动效使用 Motion for Vue，二者采用 MIT 许可。[HyperUI 商品卡示例](https://github.com/markmead/hyperui/blob/main/public/examples/marketing/product-cards/3.html)
- Lucide 使用 ISC 许可，Feather 衍生图标保留 MIT 署名。Inter 本地字体使用 SIL Open Font License 1.1。组件示例、图标及字体的许可文本见 [third-party-notices.txt](public/third-party-notices.txt)。生产构建另外生成 `dist/bundle-licenses.md`，记录打包的 JavaScript 依赖许可。[Lucide 许可](https://github.com/lucide-icons/lucide/blob/main/LICENSE)
- 首页封面沿用仓库初始版本的静物图，仓库未记录该图的来源和授权。商品及专题配图使用 DummyJSON 返回的 CDN 地址。DummyJSON 项目代码采用 MIT 许可，商品图片与品牌的使用权限以各权利人的条款为准。[DummyJSON 代码许可](https://github.com/Ovi/DummyJSON/blob/master/LICENSE)

## 推荐答辩流程

1. 从首页展示家居特辑、精选滑轨和生活专题。
2. 按 Ctrl/Cmd + K，搜索 `lamp`，用方向键选择「查看全部搜索结果」。
3. 打开选物目录，进入「家具」，选择「价格从高到低」，打开一件商品的快速预览，再进入完整详情。
4. 查看图片、描述和库存，加入购物袋，观察加购动画和数量变化。
5. 打开购物袋抽屉，调整数量，进入完整购物袋并刷新，核对数量和合计。收藏夹也可单独演示刷新恢复。
6. 前往模拟结算。先提交空表单展示校验，再填写演示用收货信息，确认订单金额及购物袋清空。
7. 切到手机视口，演示导航抽屉、筛选抽屉和触控商品操作。
