<script setup lang="ts">
import UCarousel from '@nuxt/ui/components/Carousel.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { computed, useTemplateRef, ref, watch } from 'vue'
import { useReducedMotion } from 'motion-v'
import FeatureHero from '@/components/layout/FeatureHero.vue'
import BlurReveal from '@/components/layout/BlurReveal.vue'
import ProductCard from '@/components/products/ProductCard.vue'
import ProductImage from '@/components/products/ProductImage.vue'
import ProductSkeleton from '@/components/products/ProductSkeleton.vue'
import { useProducts } from '@/composables/useCatalog'
import { categoryRoute, picks } from '@/utils/collections'
import fragrance from '@/assets/editorial/fragrance-edit.webp'
import desk from '@/assets/editorial/desk-edit.webp'
import living from '@/assets/editorial/living-edit.webp'

const departments = [
  { category: 'furniture', title: '家居家具', cover: 14, color: 'clay', icon: 'i-lucide-armchair' },
  { category: 'fragrances', title: '香水香氛', cover: 8, color: 'rose', icon: 'i-lucide-flower-2' },
  {
    category: 'smartphones',
    title: '手机数码',
    cover: 123,
    color: 'stone',
    icon: 'i-lucide-smartphone',
  },
  { category: 'mens-watches', title: '腕表配饰', cover: 94, color: 'sand', icon: 'i-lucide-watch' },
]
const { data, isPending, refetch } = useProducts({ limit: 0 })
const inventory = computed(
  () => new Map(data.value?.products.map((product) => [product.id, product])),
)
const featured = computed(() => picks.flatMap((id) => inventory.value.get(id) ?? []))
const rail = useTemplateRef('rail')
const railNavigation = ref({ prev: false, next: false })
const reduced = useReducedMotion()
function updateRail(): void {
  const api = rail.value?.emblaApi
  railNavigation.value = {
    prev: api?.canScrollPrev() ?? false,
    next: api?.canScrollNext() ?? false,
  }
}
function scrollRail(direction: 'prev' | 'next'): void {
  const api = rail.value?.emblaApi
  if (direction === 'prev') api?.scrollPrev(reduced.value)
  else api?.scrollNext(reduced.value)
}
watch(() => rail.value?.emblaApi, updateRail, { flush: 'post' })
const stories = [
  {
    category: 'fragrances',
    title: '香气留在身边',
    copy: '用一款香气，记住一个时刻。',
    photo: fragrance,
    class: 'story-scent',
  },
  {
    category: 'laptops',
    title: '整理一方桌面',
    copy: '从每天打开的那台电脑开始。',
    photo: desk,
    class: 'story-desk',
  },
  {
    category: 'home-decoration',
    title: '给客厅留一盏灯',
    copy: '挑一件小物，改写角落的光线。',
    photo: living,
    class: 'story-living',
  },
]
</script>

<template>
  <div class="home">
    <FeatureHero />

    <div class="site-container">
      <section class="department-section" aria-labelledby="departments">
        <div class="home-section-head">
          <h2 id="departments" class="section-title">按品类选购</h2>
          <RouterLink class="text-link" to="/products"
            >全部商品 <UIcon name="i-lucide-arrow-up-right"
          /></RouterLink>
        </div>
        <ul class="department-grid">
          <li v-for="item in departments" :key="item.category">
            <RouterLink
              class="department-card"
              :to="categoryRoute(item.category)"
              :data-tone="item.color"
            >
              <ProductImage
                v-if="inventory.get(item.cover)"
                :src="inventory.get(item.cover)?.thumbnail"
                alt=""
                width="176"
                height="176"
              />
              <UIcon v-else class="department-placeholder" :name="item.icon" />
              <div>
                <span>{{ item.title }}</span>
                <UIcon name="i-lucide-arrow-up-right" />
              </div>
            </RouterLink>
          </li>
        </ul>
      </section>

      <BlurReveal>
        <section class="featured-section" aria-labelledby="featured">
          <div class="home-section-head">
            <h2 id="featured" class="section-title">编辑精选</h2>
            <div
              v-if="featured.length"
              class="rail-controls"
              role="group"
              aria-label="浏览精选商品"
            >
              <button
                type="button"
                class="round-button"
                aria-label="上一组精选"
                :disabled="!railNavigation.prev"
                @click="scrollRail('prev')"
              >
                <UIcon name="i-lucide-arrow-left" />
              </button>
              <button
                type="button"
                class="round-button"
                aria-label="下一组精选"
                :disabled="!railNavigation.next"
                @click="scrollRail('next')"
              >
                <UIcon name="i-lucide-arrow-right" />
              </button>
            </div>
          </div>
          <ProductSkeleton v-if="isPending" rail />
          <UEmpty
            v-else-if="!data"
            class="message-state"
            title="精选商品暂时无法加载"
            description="请检查网络连接后重试。"
            :actions="[{ label: '重试', onClick: () => refetch() }]"
          />
          <UCarousel
            v-else-if="featured.length"
            ref="rail"
            v-slot="{ item }"
            :items="featured"
            :duration="reduced ? 0 : 26"
            :ui="{ container: '-ms-3 pb-3', item: 'basis-[64%] ps-3 sm:basis-[39%] lg:basis-1/4' }"
            @select="updateRail"
          >
            <ProductCard :product="item" />
          </UCarousel>
          <p v-else class="store-note">当前没有可展示的精选商品。</p>
        </section>
      </BlurReveal>

      <BlurReveal>
        <section id="edits" class="story-section" aria-labelledby="stories">
          <div class="home-section-head">
            <h2 id="stories" class="section-title">生活专题</h2>
          </div>
          <div class="story-grid">
            <RouterLink
              v-for="story in stories"
              :key="story.category"
              :to="categoryRoute(story.category)"
              class="story-tile"
              :class="story.class"
            >
              <img :src="story.photo" alt="" width="836" height="471" loading="lazy" />
              <div class="story-copy">
                <div>
                  <h3>{{ story.title }}</h3>
                  <p>{{ story.copy }}</p>
                </div>
                <span class="story-arrow"><UIcon name="i-lucide-arrow-up-right" /></span>
              </div>
            </RouterLink>
          </div>
        </section>
      </BlurReveal>
    </div>
  </div>
</template>

<style scoped>
.home {
  padding-bottom: var(--spacing-section);
}
.department-section {
  padding-block: clamp(2rem, 3.45vw, 3.4rem) 0;
}
.featured-section,
.story-section {
  padding-top: var(--spacing-section);
}
.home-section-head {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 1rem;
  margin-bottom: 1.2rem;
  min-height: 2.6rem;
}
.department-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.875rem;
}
.department-card {
  display: block;
  position: relative;
  overflow: hidden;
  min-height: clamp(8.5rem, 12vw, 11rem);
  border-radius: 0.72rem;
  background: #eee5df;
  isolation: isolate;
  transition:
    box-shadow 230ms,
    transform 310ms var(--ease-out);
}
.department-card[data-tone='rose'] {
  background: #f1e3e2;
}
.department-card[data-tone='stone'] {
  background: #e9e8e5;
}
.department-card[data-tone='sand'] {
  background: #f0e9dd;
}
.department-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 32px #543d251e;
}
.department-card img {
  position: absolute;
  right: -3%;
  bottom: -12%;
  width: 65%;
  height: 110%;
  object-fit: contain;
  mix-blend-mode: multiply;
  pointer-events: none;
  transition: scale 400ms var(--ease-out);
}
.department-card:hover img {
  scale: 1.06;
}
.department-card > div {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: start;
  gap: 0.75rem;
  padding: clamp(0.82rem, 1.65vw, 1.5rem);
  font-weight: 700;
  font-size: clamp(0.88rem, 1.45vw, 1.25rem);
}
.department-card > div [class*='iconify'] {
  color: var(--ui-primary);
  font-size: 1rem;
}
.department-placeholder {
  position: absolute;
  right: 13%;
  bottom: 16%;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  color: #9c837e;
  opacity: 0.72;
}
.rail-controls {
  display: flex;
  gap: 0.5rem;
}
.story-grid {
  display: grid;
  grid-template-columns: 1.48fr 1fr;
  grid-template-rows: repeat(2, minmax(13rem, 17rem));
  gap: 0.9rem;
}
.story-tile {
  display: block;
  position: relative;
  overflow: hidden;
  border-radius: 0.8rem;
  isolation: isolate;
  background: #3e2b25;
  color: #fff7ee;
}
.story-scent {
  grid-row: span 2;
}
.story-tile img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 64% center;
  transition: transform 600ms var(--ease-out);
}
.story-tile:hover img {
  transform: scale(1.055);
}
.story-tile::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, #1b100dd9, #1b100d22 62%);
}
.story-copy {
  position: absolute;
  z-index: 1;
  inset: auto 0 0;
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 0.7rem;
  padding: clamp(1rem, 2.5vw, 2rem);
}
.story-copy h3 {
  font-family: var(--display);
  font-weight: 600;
  font-size: clamp(1.2rem, 2.5vw, 2.45rem);
  line-height: 1.35;
}
.story-scent h3 {
  font-size: clamp(1.5rem, 3.2vw, 3.15rem);
}
.story-copy p {
  margin-top: 0.35rem;
  font-size: 0.82rem;
  color: #fff0e5;
}
.story-arrow {
  display: grid;
  flex: none;
  place-items: center;
  border-radius: 50%;
  width: 2.7rem;
  height: 2.7rem;
  border: 1px solid #fff3df9c;
  transition:
    background 240ms,
    color 240ms;
}
.story-tile:hover .story-arrow {
  color: #412820;
  background: #fff7ed;
}
@media (max-width: 767px) {
  .home-section-head {
    margin-bottom: 0.85rem;
  }
  .department-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  .department-card {
    min-height: 7.15rem;
  }
  .story-grid {
    grid-template-columns: 1fr;
    grid-template-rows: 15.5rem repeat(2, 12.5rem);
  }
  .story-scent {
    grid-row: auto;
  }
}
</style>
