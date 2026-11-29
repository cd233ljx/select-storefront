<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { useQuery } from '@tanstack/vue-query'
import { isAxiosError } from 'axios'
import { computed } from 'vue'
import { getProduct } from '@/api/products'
import { formatPrice } from '@/utils/currency'

const props = defineProps<{ id: string }>()

const {
  data: product,
  error,
  isPending,
  refetch,
} = useQuery({
  queryKey: computed(() => ['product', props.id] as const),
  queryFn: ({ queryKey: [, id], signal }) => getProduct(id, signal),
})

const notFound = computed(() => isAxiosError(error.value) && error.value.response?.status === 404)
</script>

<template>
  <section class="site-container py-section">
    <UButton
      :to="{ name: 'products' }"
      variant="link"
      icon="i-lucide-arrow-left"
      class="mb-6 px-0 sm:mb-8"
    >
      返回选物
    </UButton>

    <p v-if="isPending" role="status" class="text-muted">正在加载商品详情…</p>
    <UEmpty
      v-else-if="!product"
      :as="{ title: 'h1' }"
      :title="notFound ? '商品未找到' : '商品详情暂时无法加载'"
      icon="i-lucide-circle-alert"
      :actions="notFound ? [] : [{ label: '重试', onClick: () => refetch() }]"
    />
    <div v-else class="grid items-center gap-8 md:grid-cols-2 lg:gap-16">
      <img
        :src="product.images[0] ?? product.thumbnail"
        :alt="product.title"
        width="600"
        height="600"
        class="aspect-square w-full rounded-md border border-default bg-elevated object-contain p-6 sm:p-10"
      />
      <div lang="en">
        <h1 class="page-title">{{ product.title }}</h1>
        <p class="mt-5 text-lg font-semibold">{{ formatPrice(product.price) }}</p>
        <p class="mt-5 max-w-prose leading-relaxed text-muted">{{ product.description }}</p>
      </div>
    </div>
  </section>
</template>
