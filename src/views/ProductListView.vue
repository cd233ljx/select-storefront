<script setup lang="ts">
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getFurniture } from '@/api/products'
import { formatPrice } from '@/utils/currency'

const {
  data: products,
  isPending,
  isError,
  refetch,
} = useQuery({
  queryKey: ['products', 'furniture'],
  queryFn: ({ signal }) => getFurniture(signal),
})
</script>

<template>
  <section class="site-container py-section" aria-labelledby="products-heading">
    <h1 id="products-heading" class="page-title mb-8 sm:mb-12">家居选物</h1>

    <p v-if="isPending" role="status" class="text-muted">正在加载商品…</p>
    <UEmpty
      v-else-if="isError && !products"
      title="商品暂时无法加载"
      icon="i-lucide-circle-alert"
      :actions="[{ label: '重试', onClick: () => refetch() }]"
    />
    <UEmpty v-else-if="!products?.length" title="暂无商品" icon="i-lucide-package-open" />
    <ul v-else class="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="product in products" :key="product.id">
        <RouterLink
          :to="{ name: 'product', params: { id: product.id } }"
          class="group block rounded-md"
        >
          <img
            :src="product.thumbnail"
            alt=""
            loading="lazy"
            decoding="async"
            width="300"
            height="300"
            class="aspect-[4/3] w-full rounded-md border border-default bg-elevated object-contain p-5"
          />
          <h2 lang="en" class="mt-4 font-semibold underline-offset-4 group-hover:underline">
            {{ product.title }}
          </h2>
          <p class="mt-1 text-sm text-muted">{{ formatPrice(product.price) }}</p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
