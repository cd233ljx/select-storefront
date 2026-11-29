<script setup lang="ts">
import { measureLeavingItem } from '@/utils/listMotion'
import type { ProductSummary } from '@/api/products'
import ProductCard from './ProductCard.vue'

defineProps<{ products: ProductSummary[] }>()
</script>

<template>
  <TransitionGroup tag="ul" name="reflow" class="product-grid" @before-leave="measureLeavingItem">
    <li v-for="product in products" :key="product.id"><ProductCard :product="product" /></li>
  </TransitionGroup>
</template>
