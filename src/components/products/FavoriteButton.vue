<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { motion } from 'motion-v'
import { computed } from 'vue'
import type { ProductSummary } from '@/api/products'
import { useWishlistStore } from '@/stores/wishlist'
import { productName } from '@/utils/productLocale'

const props = defineProps<{ product: ProductSummary }>()
const wishlist = useWishlistStore()
const saved = computed(() => wishlist.contains(props.product.id))
</script>

<template>
  <UButton
    type="button"
    :color="saved ? 'primary' : 'neutral'"
    :variant="saved ? 'soft' : 'outline'"
    class="favorite size-11 justify-center rounded-full bg-elevated p-0"
    :aria-label="(saved ? '取消收藏 ' : '收藏 ') + productName(product)"
    :aria-pressed="saved"
    @click="wishlist.toggle(product)"
  >
    <motion.span
      class="inline-flex"
      :initial="false"
      :animate="saved ? { scale: [1, 1.22, 1] } : { scale: 1 }"
      :transition="{ duration: 0.28, ease: 'easeOut' }"
    >
      <UIcon name="i-lucide-heart" mode="svg" class="size-[1.1rem]" />
    </motion.span>
  </UButton>
</template>

<style scoped>
.favorite[aria-pressed='true'] {
  background: var(--soft-wine);
}
.favorite[aria-pressed='true'] :deep(svg) {
  fill: currentColor;
}
</style>
