<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import { motion } from 'motion-v'
import heroImage from '@/assets/hero-still-life.webp'
import ProductGrid from '@/components/products/ProductGrid.vue'
import { useProductCategories, useProducts } from '@/composables/useCatalog'

const preferredMotion = usePreferredReducedMotion()
const {
  data: categories,
  isPending: categoriesPending,
  refetch: retryCategories,
} = useProductCategories()
const {
  data: featured,
  isPending: featuredPending,
  refetch: retryFeatured,
} = useProducts({ limit: 4, sortBy: 'rating', order: 'desc' })
</script>

<template>
  <section
    aria-labelledby="home-heading"
    class="site-container grid flex-1 items-center gap-9 py-10 sm:py-14 md:grid-cols-[0.95fr_1.05fr] md:gap-8 lg:gap-12 lg:py-16"
  >
    <motion.div
      :initial="preferredMotion === 'reduce' ? false : { y: 10 }"
      :animate="{ y: 0 }"
      :transition="{ duration: 0.45, ease: 'easeOut' }"
    >
      <h1
        id="home-heading"
        lang="en"
        class="text-[clamp(2.75rem,6.33vw,6.25rem)] leading-[0.99] font-semibold tracking-[-0.075em]"
      >
        <span class="block">Good things,</span>
        <span class="block">thoughtfully</span>
        <span class="block text-secondary">selected.</span>
      </h1>
      <UButton
        :to="{ name: 'products' }"
        size="xl"
        trailing-icon="i-lucide-arrow-up-right"
        class="mt-8 min-h-12 gap-5 px-5 sm:mt-10"
      >
        浏览选物
      </UButton>
    </motion.div>

    <img
      :src="heroImage"
      alt="暖色日光下，石台上摆着橄榄绿陶瓶、浅色陶杯与亚麻布。"
      width="1200"
      height="1000"
      fetchpriority="high"
      class="aspect-[6/5] w-full bg-muted object-cover"
    />
  </section>

  <section
    class="site-container border-t border-default py-8 sm:py-12"
    aria-labelledby="category-heading"
  >
    <h2 id="category-heading" class="mb-5 text-2xl font-semibold tracking-tight">按分类浏览</h2>
    <p v-if="categoriesPending" role="status" class="text-muted">正在加载分类…</p>
    <UEmpty
      v-else-if="!categories"
      title="分类暂时无法加载"
      icon="i-lucide-circle-alert"
      :actions="[{ label: '重试', onClick: () => retryCategories() }]"
    />
    <p v-else-if="!categories.length" class="text-muted">暂无商品分类。</p>
    <ul v-else class="flex flex-wrap gap-2">
      <li v-for="category in categories" :key="category.slug">
        <UButton
          :to="{ name: 'products', query: { category: category.slug } }"
          variant="outline"
          color="neutral"
          lang="en"
        >
          {{ category.name }}
        </UButton>
      </li>
    </ul>
  </section>

  <section
    class="site-container border-t border-default py-section"
    aria-labelledby="featured-heading"
  >
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2 id="featured-heading" class="text-2xl font-semibold tracking-tight">高评分选物</h2>
      <UButton :to="{ name: 'products' }" variant="link" trailing-icon="i-lucide-arrow-right">
        查看全部商品
      </UButton>
    </div>
    <p v-if="featuredPending" role="status" class="text-muted">正在加载精选商品…</p>
    <UEmpty
      v-else-if="!featured"
      title="精选商品暂时无法加载"
      icon="i-lucide-circle-alert"
      :actions="[{ label: '重试', onClick: () => retryFeatured() }]"
    />
    <ProductGrid v-else-if="featured.products.length" :products="featured.products" />
    <p v-else class="text-muted">暂无精选商品。</p>
  </section>
</template>
