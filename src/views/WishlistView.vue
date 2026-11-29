<script setup lang="ts">
import UEmpty from '@nuxt/ui/components/Empty.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import { useWishlistStore } from '@/stores/wishlist'
const saved = useWishlistStore()
</script>
<template>
  <section class="site-container shop-page">
    <h1 class="page-title">
      收藏夹
      <small>{{ saved.items.length }}</small>
    </h1>
    <ProductGrid v-if="saved.items.length" :products="saved.items" />
    <UEmpty
      v-else
      class="empty-state"
      icon="i-lucide-heart"
      title="把喜欢的选物留在这里"
      description="点击商品上的爱心，即可在这台设备上随时找回。"
      :actions="[{ label: '浏览选物', to: '/products' }]"
    />
  </section>
</template>
