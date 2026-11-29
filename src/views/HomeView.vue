<script setup lang="ts">
import UCarousel from '@nuxt/ui/components/Carousel.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { computed } from 'vue'
import { useReducedMotion } from 'motion-v'
import FeatureHero from '@/components/layout/FeatureHero.vue'
import ShopLook from '@/components/layout/ShopLook.vue'
import ProductCard from '@/components/products/ProductCard.vue'
import ProductSkeleton from '@/components/products/ProductSkeleton.vue'
import { useProducts } from '@/composables/useCatalog'
import { picks } from '@/utils/collections'

const { data, isPending, refetch } = useProducts({ limit: 0 })
const inventory = computed(
  () => new Map(data.value?.products.map((product) => [product.id, product])),
)
const featured = computed(() => picks.flatMap((id) => inventory.value.get(id) ?? []))
const reduced = useReducedMotion()
const railArrow = (label: string) => ({
  'aria-label': label,
  class: 'size-9 rounded-none bg-paper p-0 justify-center',
})
</script>

<template>
  <div class="site-container home">
    <FeatureHero :inventory="inventory" />

    <section class="shelf" aria-labelledby="featured">
      <div class="shelf-heading" :class="{ 'shelf-heading-controls': featured.length > 4 }">
        <h2 id="featured" class="section-title">本周推荐</h2>
        <RouterLink class="text-link" to="/products">
          全部商品 <UIcon name="i-lucide-arrow-up-right" />
        </RouterLink>
      </div>
      <ProductSkeleton v-if="isPending" rail />
      <UEmpty
        v-else-if="!data"
        class="message-state"
        title="推荐商品暂时无法加载"
        description="请检查网络连接后重试。"
        :actions="[{ label: '重试', onClick: () => refetch() }]"
      />
      <UCarousel
        v-else-if="featured.length"
        v-slot="{ item }"
        :items="featured"
        align="start"
        slides-to-scroll="auto"
        :duration="reduced ? 0 : 26"
        :prev="railArrow('上一组推荐')"
        :next="railArrow('下一组推荐')"
        prev-icon="i-lucide-arrow-left"
        next-icon="i-lucide-arrow-right"
        aria-label="本周推荐商品"
        :arrows="featured.length > 4"
        :ui="{
          container: 'shelf-track',
          item: 'shelf-item',
          controls: 'absolute end-0 -top-[51px]',
          arrows: 'flex gap-3',
          prev: 'static translate-none',
          next: 'static translate-none',
        }"
      >
        <ProductCard :product="item" featured />
      </UCarousel>
      <p v-else class="store-note">当前没有可展示的推荐商品。</p>
    </section>

    <ShopLook :inventory="inventory" :loading="isPending" />
  </div>
</template>

<style scoped>
.home {
  padding-bottom: var(--spacing-section);
}
.shelf {
  --shelf-gap: clamp(0.65rem, 1.05vw, 1.125rem);
  margin-top: 34px;
}
.shelf-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  margin-bottom: 15px;
}
.shelf-heading-controls {
  padding-inline-end: 98px;
}
.shelf :deep([data-slot='prev']),
.shelf :deep([data-slot='next']) {
  border-radius: 0;
}
.shelf :deep(.shelf-track) {
  margin: 0;
  gap: var(--shelf-gap);
}
.shelf :deep(.shelf-item) {
  flex: 0 0 calc((100% - 3 * var(--shelf-gap)) / 4);
  padding: 0 0 4px;
}
@media (max-width: 767px) {
  .shelf :deep(.shelf-item) {
    flex-basis: calc((100% - var(--shelf-gap)) / 2);
  }
}
</style>
