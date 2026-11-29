<script setup lang="ts">
import { AnimatePresence, motion, useReducedMotion } from 'motion-v'
import { computed } from 'vue'
import type { ProductSummary } from '@/api/products'
import ProductCard from './ProductCard.vue'

const props = defineProps<{ products: ProductSummary[] }>()
const reduced = useReducedMotion()
const displayed = computed(() => new Set(props.products.map(({ id }) => id)))
</script>

<template>
  <ul class="product-grid">
    <AnimatePresence :initial="false" mode="popLayout">
      <motion.li
        v-for="product in products"
        :key="product.id"
        :inert="!displayed.has(product.id)"
        :layout="reduced ? false : 'position'"
        :initial="{ opacity: 0, y: 6 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="{ opacity: 0, y: 6 }"
        :transition="{ layout: { type: 'spring', stiffness: 480, damping: 44 }, duration: 0.18 }"
      >
        <ProductCard :product="product" />
      </motion.li>
    </AnimatePresence>
  </ul>
</template>
