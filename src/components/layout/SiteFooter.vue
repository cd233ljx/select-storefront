<template>
  <footer class="brand-footer">
    <div class="site-container">
      <div class="footer-grid">
        <div>
          <RouterLink to="/" class="wordmark">SELECT.</RouterLink>
          <p class="footer-tag">Good things, thoughtfully selected.</p>
        </div>
        <div>
          <h2>浏览选物</h2>
          <RouterLink to="/products">全部商品</RouterLink>
          <RouterLink to="/products?sort=rating-desc">高评分选物</RouterLink>
          <RouterLink to="/#edits">生活专题</RouterLink>
        </div>
        <div>
          <h2>我的选物</h2>
          <RouterLink to="/wishlist">收藏夹</RouterLink>
          <RouterLink to="/cart">购物袋</RouterLink>
        </div>
      </div>
      <div class="footer-base">
        <span>© SELECT.</span>
        <span>简体中文 &nbsp; / &nbsp; USD $</span>
      </div>
    </div>
  </footer>
</template>
