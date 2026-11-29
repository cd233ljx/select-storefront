<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import type { ProductSummary } from '@/api/products'
import { useWishlistStore } from '@/stores/wishlist'
defineProps<{ product: ProductSummary }>()
const saved = useWishlistStore()
</script>
<template>
  <button
    type="button"
    class="icon-button favorite"
    :class="{ 'is-saved': saved.contains(product.id) }"
    :aria-label="(saved.contains(product.id) ? '取消收藏 ' : '收藏 ') + product.title"
    :aria-pressed="saved.contains(product.id)"
    @click="saved.toggle(product)"
  >
    <UIcon name="i-lucide-heart" />
  </button>
</template>
