<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { animate, useReducedMotion } from 'motion-v'
import type { ProductSummary } from '@/api/products'
import { useWishlistStore } from '@/stores/wishlist'
import { productName } from '@/utils/productLocale'

const props = defineProps<{ product: ProductSummary }>()
const saved = useWishlistStore()
const reduced = useReducedMotion()

function toggle(event: MouseEvent) {
  saved.toggle(props.product)
  const button = event.currentTarget
  if (button instanceof HTMLButtonElement && saved.contains(props.product.id) && !reduced.value) {
    animate(button, { scale: [0.9, 1.17, 1] }, { duration: 0.32, ease: 'easeOut' })
  }
}
</script>

<template>
  <button
    type="button"
    class="icon-button favorite"
    :class="{ 'is-saved': saved.contains(product.id) }"
    :aria-label="(saved.contains(product.id) ? '取消收藏 ' : '收藏 ') + productName(product)"
    :aria-pressed="saved.contains(product.id)"
    @click="toggle"
  >
    <UIcon name="i-lucide-heart" />
  </button>
</template>

<style scoped>
.favorite {
  background: #fffdf7;
  border: 1px solid #e3d8d3;
  color: #5d3c3a;
}
.favorite.is-saved {
  color: #822f42;
  background: #f7dfe7;
  border-color: #f7dfe7;
}
.favorite.is-saved :deep(svg) {
  fill: currentColor;
}
</style>
