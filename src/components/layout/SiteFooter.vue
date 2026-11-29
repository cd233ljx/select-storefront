<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { categoryRoute } from '@/utils/collections'
</script>

<template>
  <footer class="site-footer">
    <div class="site-container">
      <div class="footer-grid">
        <div>
          <RouterLink class="footer-brand wordmark" to="/" aria-label="SELECT. 首页"
            >SELECT<span>.</span></RouterLink
          >
          <p>精选生活</p>
        </div>
        <nav aria-label="页脚导航">
          <div>
            <h2>探索商城</h2>
            <RouterLink to="/products">全部选物</RouterLink>
            <RouterLink to="/products?sort=rating-desc">高评分选物</RouterLink>
            <RouterLink :to="categoryRoute('furniture')">家居家具</RouterLink>
            <RouterLink to="/#edits">生活专题</RouterLink>
          </div>
          <div>
            <h2>我的选物</h2>
            <RouterLink to="/wishlist">收藏夹</RouterLink>
            <RouterLink to="/cart">购物袋</RouterLink>
          </div>
        </nav>
        <div class="footer-info">
          <h2>关于价格</h2>
          <p>商品与服务信息来自 DummyJSON。人民币价格为固定汇率换算的演示金额，结算仅作模拟。</p>
        </div>
      </div>
      <div class="footer-base">
        <p>© SELECT. 精选生活</p>
        <span><UIcon name="i-lucide-globe" /> 中国大陆 · 简体中文 · CNY</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #372228;
  color: #fff5ec;
  padding-block: clamp(2.4rem, 5.5vw, 4.7rem) 1.5rem;
}
.footer-grid {
  display: grid;
  grid-template-columns: 1.05fr 1.05fr 0.85fr;
  gap: clamp(1.5rem, 5vw, 6rem);
}
.footer-grid > div:first-child p {
  margin-top: 0.6rem;
  font-size: 0.9rem;
}
.footer-brand {
  font-size: clamp(2.5rem, 5vw, 4.5rem);
}
.footer-brand span {
  color: #e4a7ac;
}
.footer-grid nav {
  display: grid;
  gap: 1.3rem;
  grid-template-columns: 1fr 1fr;
}
.footer-grid h2 {
  margin-bottom: 0.65rem;
  font-weight: 665;
  font-size: 0.875rem;
}
.footer-grid nav a,
.footer-info p {
  display: block;
  font-size: 0.8125rem;
  line-height: 1.75;
  color: #e8d5d0;
}
.footer-grid nav a {
  padding-block: 0.25rem;
}
.footer-grid nav a:hover {
  color: white;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.footer-base {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.8rem;
  border-top: 1px solid #6d5055;
  margin-top: 2.55rem;
  padding-top: 1.25rem;
  color: #e8d5d0;
  font-size: 0.73rem;
}
.footer-base span {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}
a:focus-visible {
  outline-color: #ffddd9;
}
@media (max-width: 767px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }
  .footer-grid nav a {
    padding-block: 0.46rem;
  }
}
</style>
