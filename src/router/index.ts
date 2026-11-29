import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/products',
      children: [
        {
          path: '',
          name: 'products',
          component: () => import('@/views/ProductListView.vue'),
          meta: { title: '全部商品' },
        },
        {
          path: ':id([1-9]\\d*)',
          name: 'product',
          component: () => import('@/views/ProductDetailView.vue'),
          meta: { title: '商品详情' },
          props: true,
        },
      ],
    },
    {
      path: '/wishlist',
      name: 'wishlist',
      component: () => import('@/views/WishlistView.vue'),
      meta: { title: '收藏夹' },
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('@/views/CheckoutView.vue'),
      meta: { title: '模拟结算' },
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/CartView.vue'),
      meta: { title: '购物袋' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: '页面未找到' },
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    const anchor = to.hash && document.getElementById(to.hash.slice(1))
    if (anchor) {
      const { scrollPaddingTop } = getComputedStyle(document.documentElement)
      return { el: anchor, top: Number.parseFloat(scrollPaddingTop) || 0 }
    }
    if (to.name === 'products' && from.name === to.name && to.query.page === from.query.page) {
      return false
    }
    return { top: 0 }
  },
})

router.afterEach((route, _from, failure) => {
  if (!failure) document.title = route.meta.title ? `${route.meta.title} · SELECT.` : 'SELECT.'
})
