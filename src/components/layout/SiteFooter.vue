<template>
  <footer class="site-footer">
    <div class="site-container footer-inner">
      <RouterLink class="wordmark" to="/" aria-label="SELECT. 首页">SELECT</RouterLink>
      <nav aria-label="页脚导航">
        <RouterLink to="/products">全部商品</RouterLink>
        <RouterLink to="/#edits">桌面搭配</RouterLink>
        <RouterLink to="/wishlist">收藏夹</RouterLink>
        <RouterLink to="/cart">购物袋</RouterLink>
      </nav>
      <p class="caption">商品与服务信息来自 DummyJSON，人民币金额与结算仅供演示。</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--color-rule);
  padding-block: 2rem;
  background: var(--color-paper);
}
.footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.3rem 2rem;
  flex-wrap: wrap;
}
.footer-inner nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem 1.5rem;
  font-size: 0.8125rem;
  font-weight: 620;
}
.footer-inner nav a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
