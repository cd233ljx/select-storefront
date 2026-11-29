<script setup lang="ts">
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { useCartStore } from '@/stores/cart'
import CartLines from '@/components/cart/CartLines.vue'
import CartTotal from '@/components/cart/CartTotal.vue'
const cart = useCartStore()
</script>

<template>
  <section class="site-container shop-page">
    <div class="shop-heading">
      <UBreadcrumb :items="[{ label: '首页', to: '/' }, { label: '购物袋' }]" />
      <h1 class="page-title" tabindex="-1">购物袋</h1>
      <p v-if="cart.totalQuantity" class="caption" role="status">{{ cart.totalQuantity }} 件商品</p>
    </div>
    <div :class="{ 'order-layout': cart.items.length }">
      <div>
        <CartLines />
        <UEmpty
          v-if="!cart.items.length"
          class="message-state"
          icon="i-lucide-shopping-bag"
          title="购物袋是空的"
          description="挑一件喜欢的好物，从这里开始结算。"
          :actions="[{ label: '浏览选物', to: '/products' }]"
        />
        <UButton v-else class="mt-4" variant="ghost" color="neutral" @click="cart.clear()"
          >清空购物袋</UButton
        >
      </div>
      <aside v-if="cart.items.length" class="order-summary" aria-labelledby="cart-summary">
        <h2 id="cart-summary">订单摘要</h2>
        <p class="summary-row">
          <span>商品数量</span><span>{{ cart.totalQuantity }} 件</span>
        </p>
        <CartTotal />
        <UButton
          block
          size="xl"
          class="button-action"
          to="/checkout"
          trailing-icon="i-lucide-arrow-right"
          >前往模拟结算</UButton
        >
        <p class="store-note">金额按固定汇率换算，仅作演示。</p>
        <RouterLink class="text-link justify-center" to="/products">继续选物</RouterLink>
      </aside>
    </div>
  </section>
</template>
