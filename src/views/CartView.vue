<script setup lang="ts">
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { useCartStore } from '@/stores/cart'
import CartLines from '@/components/cart/CartLines.vue'
import CartTotal from '@/components/cart/CartTotal.vue'
const cart = useCartStore()
</script>
<template>
  <section class="site-container shop-page">
    <h1 class="page-title">
      购物袋
      <small>{{ cart.totalQuantity }}</small>
    </h1>
    <UEmpty
      v-if="!cart.items.length"
      icon="i-lucide-shopping-bag"
      title="购物袋还是空的"
      description="从本期选物开始，挑一件喜欢的好物。"
      :actions="[{ label: '浏览选物', to: '/products' }]"
      class="empty-state"
    />
    <div v-else class="order-layout">
      <div>
        <CartLines />
        <UButton class="mt-4" variant="link" @click="cart.clear()">清空购物袋</UButton>
      </div>
      <aside class="order-summary">
        <h2>订单摘要</h2>
        <p class="summary-row">
          商品数量
          <span>{{ cart.totalQuantity }} 件</span>
        </p>
        <CartTotal />
        <UButton block size="xl" to="/checkout" trailing-icon="i-lucide-arrow-right">
          前往结算
        </UButton>
        <RouterLink class="text-link justify-center" to="/products">继续选物</RouterLink>
      </aside>
    </div>
  </section>
</template>
