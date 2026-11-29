# SELECT. 精选生活

SELECT. 是《基于 Vue 3 的在线商城前端设计与实现》综合课程设计。商城使用 DummyJSON 的公开 REST API，支持浏览、中英文搜索、收藏、购物袋和中国大陆地址模拟结算。

## 本地运行

使用 Node.js 22.13+（22.x）或 24+，以及 pnpm 10.32.1。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的地址。商城默认访问 `https://dummyjson.com` 和商品图 CDN。复制 `.env.example` 为 `.env.local` 后可用 `VITE_API_BASE_URL` 指定兼容接口，用 `VITE_DEMO_CNY_PER_USD` 配置每美元对应的人民币元数。配置在开发服务重启或重新构建后生效。

| 命令                | 用途                                                     |
| ------------------- | -------------------------------------------------------- |
| `pnpm type-check`   | 检查 Vue 和 TypeScript 类型                              |
| `pnpm lint`         | 运行 ESLint                                              |
| `pnpm test`         | 验证库存、筛选、人民币金额、旧购物袋、中文搜索和结算校验 |
| `pnpm format:check` | 检查 Prettier 格式                                       |
| `pnpm build`        | 构建 `dist/` 并检查类型                                  |
| `pnpm preview`      | 在本地预览生产产物                                       |

## 商城功能

| 路由            | 功能                                                                             |
| --------------- | -------------------------------------------------------------------------------- |
| `/`             | 可切换的家居、香氛和桌面专题首屏，图像分类入口，编辑精选滑轨与生活专题           |
| `/products`     | 搜索、分类、折叠筛选、双端价格滑块、精确输入、评分、排序与分页                   |
| `/products/:id` | 商品相册、缩略图、放大与滑动，规格、配送、售后与评价，同类推荐，桌面和手机购买栏 |
| `/wishlist`     | 收藏、取消和浏览器内恢复                                                         |
| `/cart`         | 购物袋增减、移除、清空和金额汇总，与全局抽屉同步                                 |
| `/checkout`     | 大陆手机号、省市区县、详细地址、订单摘要与模拟下单反馈                           |

Spotlight 可用 Ctrl/Cmd + K 打开，支持方向键选择、Enter 打开和 Esc 关闭。最近使用的最多五个搜索词保存在当前浏览器，可在面板中清除。商品相册支持拖动切换，全屏查看支持键盘、缩放和手势。开启系统的减少动态效果设置后，轮播按钮为即时切换，布局、飞入购物袋和数字动效跟随系统设置。

## 商品数据与检索

- 商品 ID、品牌、原始美元价格、评分、库存、折扣字段与图片均来自 DummyJSON。中文展示层按 ID 和原始标题校验映射，覆盖实测目录的 194 件商品及 24 个分类，另含标签、配送、保修、退货和 21 条不同的评价短语。遇到未收录的商品或文案，界面展示原文。
- 普通英文查询直接调用 `/products/search`。中文和可识别的分类别名发起 `/products/search` 请求，并使用 `/products?limit=0` 的真实目录在客户端匹配中文名、英文名、分类、标签及别名。默认优先显示标题直接命中的商品。商品目录和 Spotlight 调用同一套检索服务。分类筛选与相关推荐仍使用 `/products/category/:slug`，详情使用 `/products/:id`。 [DummyJSON 商品文档](https://dummyjson.com/docs/products)
- 搜索输入分别以 320 ms（目录）和 160 ms（Spotlight）防抖，中文输入法提交后开始计时。TanStack Vue Query 以参数作为缓存键并向 Axios 传入取消信号。目录通过 URL 保留关键字、分类、价格、评分、排序和页码。需要组合筛选时先取完整候选集，再在客户端筛选、排序和分页。
- 商品接口失败时可手动重试。分类接口失败时会提示并显示已知分类。商品图片加载失败时显示本地替代图，相册支持手动重试。专题图片和字体在站内提供。

## 人民币演示价格与本地记录

- 默认使用固定演示汇率 `1 USD = 7.2 CNY`。`VITE_DEMO_CNY_PER_USD` 接受大于 0 且不超过 100、最多四位小数的十进制数，无效时采用默认值。商品卡、筛选、详情、购物袋及结算使用同一套换算。原始 USD 单价转为美分后按比例四舍五入到人民币分，先舍入单价，再按数量计算小计与总计。
- 金额按 API 的 `price` 换算。商品卡和详情的折扣比例来自 `discountPercentage`，供演示展示。筛选价格以人民币元填写，支持两位小数。所有金额均为课程演示。
- 浏览器首次读取购物袋时，会把 `select.cart.v1` 中合法、去重并按库存校正的记录迁移到 `select.cart.v2`。新记录以 `usdCents` 保存原始美元美分，每次展示均从原始值换算。已有 v2 时直接读取，清空后继续保留空 v2，避免再次导入旧记录。收藏沿用 `select.wishlist.v1`。
- 地址选择使用本地中国大陆 31 个省级行政区划快照，支持省、市、区县联动。手机号接受 11 位大陆号码，可粘贴带 `+86`、空格、连字符或全角数字的号码。模拟提交生成当前页面内的摘要并清空购物袋，姓名、手机号和详细地址仅在本页内存处理。

## 视觉与交互

- 首页由统一边距的专题摄影、品类入口、精选滑轨和生活专题组成。Nuxt UI Carousel 通过 Embla 承载图文切换、拖动和箭头状态。生活专题使用官方 Registry 的 Inspira UI Blur Reveal。 [Carousel](https://ui.nuxt.com/docs/components/carousel) [Embla Fade](https://www.embla-carousel.com/docs/v8/plugins/fade) [Blur Reveal Registry](https://inspira-ui.com/r/blur-reveal.json)
- 桌面导航使用 Nuxt UI NavigationMenu，Spotlight 复用 Command Palette 和快捷键，结算地址分级选择使用可检索的 SelectMenu。商品详情用 PhotoSwipe 查看原图。Motion for Vue 驱动预览衔接、商品网格、购物袋行和加购反馈。NumberFlow 按位过渡人民币合计。 [NavigationMenu](https://ui.nuxt.com/docs/components/navigation-menu) [PhotoSwipe](https://photoswipe.com/) [Motion for Vue](https://motion.dev/docs/vue) [NumberFlow](https://number-flow.barvian.me/vue)
- 设计对照包括 Apple 中国的分类入口，Nike 的摄影构图，小米商城和网易严选的品类导航，宜家的场景导购，以及 Aesop 的暖色留白。 [Apple 中国](https://www.apple.com.cn/store) [Nike 中国](https://www.nike.com.cn/) [小米商城](https://www.mi.com/shop) [网易严选](https://you.163.com/) [宜家中国](https://www.ikea.cn/cn/zh/) [Aesop 中国](https://www.aesop.com.cn/) [Baymard 商品页](https://baymard.com/ecommerce-design-examples/41-product-page)

## 第三方组件与素材

- Inspira UI Blur Reveal 的源文件取自官方 Registry，适配了 Vue 插槽渲染、首次进入视口及减少动态效果设置。Nuxt UI、Embla、Motion for Vue、PhotoSwipe、NumberFlow 和前期保留署名的 HyperUI 使用 MIT 许可。Lucide 使用 ISC 许可，Feather 衍生图标保留原 MIT 署名。构建会在 `dist/bundle-licenses.md` 生成 JavaScript 依赖许可。 [Inspira UI 源码](https://github.com/unovue/inspira-ui) [PhotoSwipe 源码](https://github.com/dimsemenov/PhotoSwipe) [NumberFlow 源码](https://github.com/barvian/number-flow)
- Inter 和由 Noto Serif SC 派生的站内标题字形子集使用 SIL Open Font License 1.1。主要中文界面使用系统字体。地址源为 Administrative-divisions-of-China 的 2023 年 9 月快照，数据项目使用 WTFPL 2.0。许可文本随站点发布。 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) [行政区划数据](https://github.com/modood/Administrative-divisions-of-China/tree/dc3a1d7acd85ca1b0979543e9259604142c52e8e) [第三方许可](public/third-party-notices.txt)
- `src/assets/editorial/` 中的客厅、香氛与书桌场景由内置 ImageGen 生成并以 WebP 格式随站点提供，用于专题视觉。客厅封面另带窄屏版本。商品图和首页分类中的商品图来自 DummyJSON CDN，图片及商标适用各自权利人的条款。 [DummyJSON 代码许可](https://github.com/Ovi/DummyJSON/blob/master/LICENSE)

## 静态部署

运行 `pnpm build` 后发布 `dist/`。Vue Router 使用 History 模式。主机应先提供存在的静态文件，再将前端路由请求回退到 `index.html`。`public/_redirects` 提供 Netlify 的回退配置。 [Vite 静态部署文档](https://vite.dev/guide/static-deploy.html)

```nginx
location /assets/ {
    try_files $uri =404;
}

location / {
    try_files $uri $uri/ /index.html;
}
```

## 演示流程

1. 切换首页三个专题，拖动编辑精选滑轨，并打开任一品类。
2. 用 Ctrl/Cmd + K 分别搜索「香水」和 `iPhone`，进入全部结果，在目录中调整价格和评分。
3. 在商品卡片快速预览、收藏，并进入详情切换相册。加入购物袋，观察图标和金额联动。
4. 打开购物袋抽屉，调整数量或移除商品。进入完整购物袋并刷新，核对金额与数量。
5. 提交一次空表单观察提示，再填写演示收货信息并下单。核对确认金额与购物袋清空。
