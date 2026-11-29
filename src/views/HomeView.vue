<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { computed, ref } from 'vue'
import { useResizeObserver, useScroll } from '@vueuse/core'
import heroImage from '@/assets/hero-still-life.webp'
import ProductGrid from '@/components/products/ProductGrid.vue'
import ProductCard from '@/components/products/ProductCard.vue'
import ProductImage from '@/components/products/ProductImage.vue'
import ProductSkeleton from '@/components/products/ProductSkeleton.vue'
import { useProducts } from '@/composables/useCatalog'
import { categories, categoryRoute, picks } from '@/utils/collections'
const shortcuts = categories.filter((c) =>
  [
    'furniture',
    'home-decoration',
    'kitchen-accessories',
    'fragrances',
    'mens-watches',
    'womens-bags',
  ].includes(c.slug),
)
const { data, isPending, refetch } = useProducts({ limit: 0 })
const products = computed(() => data.value?.products ?? [])
const favorites = computed(() =>
  picks.flatMap((id) => products.value.find((p) => p.id === id) ?? []),
)
const best = computed(() => [...products.value].sort((a, b) => b.rating - a.rating).slice(0, 4))
const edits = computed(() =>
  [
    { id: 12, title: '留白的客厅', category: 'furniture', english: 'Room to breathe' },
    { id: 10, title: '随身的气味', category: 'fragrances', english: 'Scent notes' },
    { id: 173, title: '出门之前', category: 'womens-bags', english: 'On the go' },
  ].map((edit) => ({ ...edit, photo: products.value.find((p) => p.id === edit.id)?.thumbnail })),
)
const rail = ref<HTMLElement>()
const { arrivedState, measure } = useScroll(rail)
useResizeObserver(rail, measure)
function step(direction: number) {
  const list = rail.value
  if (list)
    list.scrollBy({
      left: direction * ((list.firstElementChild?.getBoundingClientRect().width ?? 220) + 20),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
}
</script>
<template>
  <div class="home site-container">
    <section class="hero" aria-labelledby="home-heading">
      <div class="hero-copy">
        <p class="hero-kicker">
          <span></span>
          家居特辑 &nbsp;/&nbsp; HOME COLLECTION
        </p>
        <h1 id="home-heading" lang="en">
          The Living
          <br />
          <em>Edit.</em>
        </h1>
        <p class="hero-deck">为日常，留一点余白。</p>
        <RouterLink class="hero-button" :to="categoryRoute('home-decoration')">
          探索家居选物
          <UIcon name="i-lucide-arrow-right" />
        </RouterLink>
      </div>
      <img
        :src="heroImage"
        width="1200"
        height="1000"
        fetchpriority="high"
        alt="暖阳下的橄榄绿陶瓶、石台与亚麻布"
      />
    </section>
    <nav class="shortcuts" aria-label="按分类选购">
      <RouterLink v-for="c in shortcuts" :key="c.slug" :to="categoryRoute(c.slug)">
        <UIcon :name="c.icon" />
        {{ c.label }}
      </RouterLink>
      <RouterLink to="/products">
        全部分类
        <UIcon name="i-lucide-arrow-up-right" />
      </RouterLink>
    </nav>
    <section class="home-section" aria-labelledby="picks">
      <div class="section-head">
        <div>
          <p class="eyebrow">EDITOR’S PICKS</p>
          <h2 id="picks">编辑精选</h2>
        </div>
        <div v-if="favorites.length" class="rail-controls">
          <button
            class="round-button"
            aria-label="向左浏览精选商品"
            :disabled="arrivedState.left"
            @click="step(-1)"
          >
            <UIcon name="i-lucide-arrow-left" />
          </button>
          <button
            class="round-button"
            aria-label="向右浏览精选商品"
            :disabled="arrivedState.right"
            @click="step(1)"
          >
            <UIcon name="i-lucide-arrow-right" />
          </button>
        </div>
      </div>
      <ProductSkeleton v-if="isPending" rail />
      <UEmpty
        v-else-if="!data"
        title="选物暂时无法加载"
        :actions="[{ label: '重试', onClick: () => refetch() }]"
      />
      <ul v-else-if="favorites.length" ref="rail" class="product-rail">
        <li v-for="p in favorites" :key="p.id"><ProductCard :product="p" /></li>
      </ul>
      <p v-else>暂无精选商品。</p>
    </section>
    <section id="edits" class="home-section">
      <div class="section-head">
        <div>
          <p class="eyebrow">LIFESTYLE EDITS</p>
          <h2>生活专题</h2>
        </div>
      </div>
      <div class="edit-grid">
        <RouterLink
          v-for="edit in edits"
          :key="edit.id"
          :to="categoryRoute(edit.category)"
          class="edit-tile"
        >
          <ProductImage v-if="edit.photo" :src="edit.photo" alt="" loading="lazy" />
          <div>
            <em>{{ edit.english }}</em>
            <h3>
              {{ edit.title }}
              <UIcon name="i-lucide-arrow-up-right" />
            </h3>
          </div>
        </RouterLink>
      </div>
    </section>
    <section v-if="isPending || best.length" class="home-section">
      <div class="section-head">
        <div>
          <p class="eyebrow">TOP RATED</p>
          <h2>高评分选物</h2>
        </div>
        <RouterLink to="/products?sort=rating-desc" class="text-link">
          查看全部
          <UIcon name="i-lucide-arrow-right" />
        </RouterLink>
      </div>
      <ProductSkeleton v-if="isPending" />
      <ProductGrid v-else :products="best" />
    </section>
  </div>
</template>
