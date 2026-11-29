<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { RouterLink } from 'vue-router'
import type { ProductSummary } from '@/api/products'
import { formatPrice } from '@/utils/currency'

defineProps<{ product: ProductSummary }>()
</script>

<template>
  <RouterLink :to="{ name: 'product', params: { id: product.id } }" class="group block rounded-md">
    <img
      :src="product.thumbnail"
      alt=""
      loading="lazy"
      decoding="async"
      width="300"
      height="300"
      class="aspect-[4/3] w-full rounded-md border border-default bg-elevated object-contain p-3 sm:p-5"
    />
    <p lang="en" class="mt-3 font-semibold underline-offset-4 group-hover:underline">
      {{ product.title }}
    </p>
    <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
      <span>{{ formatPrice(product.price) }}</span>
      <span class="inline-flex items-center gap-1">
        <UIcon name="i-lucide-star" aria-hidden="true" />
        <span class="sr-only">评分</span>{{ product.rating.toFixed(2) }}
      </span>
    </div>
  </RouterLink>
</template>
