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
          meta: { title: '家居选物' },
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
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/CartView.vue'),
      meta: { title: '购物车' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: '页面未找到' },
    },
  ],
  scrollBehavior: (to, _from, savedPosition) =>
    savedPosition ?? (to.hash ? { el: to.hash } : { top: 0 }),
})

router.afterEach((route, _from, failure) => {
  if (!failure) document.title = route.meta.title ? `${route.meta.title} · SELECT.` : 'SELECT.'
})
