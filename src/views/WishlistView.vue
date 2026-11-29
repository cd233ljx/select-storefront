<script setup lang="ts">
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import { useWishlistStore } from '@/stores/wishlist'
const saved = useWishlistStore()
</script>

<template>
  <section class="site-container shop-page">
    <div class="shop-heading">
      <UBreadcrumb :items="[{ label: '首页', to: '/' }, { label: '收藏夹' }]" />
      <h1 class="page-title">收藏夹</h1>
      <p v-if="saved.items.length" class="caption">{{ saved.items.length }} 件收藏</p>
    </div>
    <ProductGrid v-if="saved.items.length" :products="saved.items" />
    <UEmpty
      v-else
      class="message-state"
      icon="i-lucide-heart"
      title="收藏夹是空的"
      description="点亮商品上的爱心，即可在这台设备上找回它。"
      :actions="[{ label: '浏览选物', to: '/products' }]"
    />
  </section>
</template>
