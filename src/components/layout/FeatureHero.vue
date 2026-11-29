<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UCarousel from '@nuxt/ui/components/Carousel.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { AnimatePresence, motion, useReducedMotion } from 'motion-v'
import { computed, ref, useTemplateRef } from 'vue'
import type { ProductSummary } from '@/api/products'
import chair from '@/assets/retail/saarinen-chair.webp'
import phone from '@/assets/retail/iphone-13-pro.webp'
import scent from '@/assets/retail/coco-noir.webp'
import ProductImage from '@/components/products/ProductImage.vue'
import { categoryRoute } from '@/utils/collections'
import { cnyFormat, currencyLocale, formatPrice, priceToFen } from '@/utils/currency'
import { productName } from '@/utils/productLocale'

const props = defineProps<{ inventory: ReadonlyMap<number, ProductSummary> }>()

const features = [
  {
    key: 'living',
    productId: 14,
    coverId: 13,
    photo: chair,
    title: 'Knoll Saarinen Executive Conference Chair',
    category: 'furniture',
    label: '家居家具',
    lines: ['家居', '陈列'],
    note: '座椅、边桌与照明',
    action: '选购家具',
  },
  {
    key: 'digital',
    productId: 123,
    coverId: 106,
    photo: phone,
    title: 'iPhone 13 Pro',
    category: 'smartphones',
    label: '数码设备',
    lines: ['日常', '数码'],
    note: '手机、耳机与配件',
    action: '选购手机',
  },
  {
    key: 'fragrance',
    productId: 7,
    coverId: 8,
    photo: scent,
    title: 'Chanel Coco Noir Eau De',
    category: 'fragrances',
    label: '美妆香氛',
    lines: ['日常', '香氛'],
    note: '花香、果香与木质香',
    action: '选购香水',
  },
]
const active = ref(0)
const carousel = useTemplateRef('carousel')
const reduced = useReducedMotion()
const feature = computed(() => features[active.value]!)
const product = computed(() => props.inventory.get(feature.value.productId))
const heroPrice = computed(() => (product.value ? priceToFen(product.value.price) / 100 : 0))
const revealEase: [number, number, number, number] = [0.22, 1, 0.36, 1]
const priceTiming = { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

function goTo(index: number) {
  carousel.value?.emblaApi?.scrollTo(index, reduced.value)
}

function step(offset: number) {
  goTo((active.value + offset + features.length) % features.length)
}

function onSelect(index: number) {
  if (!features[index] || index === active.value) return
  active.value = index
}

function featurePhoto(item: (typeof features)[number]) {
  const current = props.inventory.get(item.productId)
  if (current && current.title !== item.title) return current.thumbnail
  return item.photo
}
</script>

<template>
  <section class="retail-stage" :data-stage-theme="feature.key" aria-label="本周陈列">
    <div class="hero-copy">
      <p class="hero-kicker">本周陈列</p>
      <h1 class="hero-title">
        <span class="sr-only">{{ feature.lines.join('') }}</span>
        <span
          v-for="(line, index) in feature.lines"
          :key="index"
          class="title-window"
          aria-hidden="true"
        >
          <AnimatePresence :initial="false">
            <motion.span
              :key="line"
              class="hero-title-layer"
              :initial="reduced ? false : { y: '108%' }"
              :animate="{ y: '0%' }"
              :exit="{ y: '-108%' }"
              :transition="{ duration: 0.5, delay: index * 0.055, ease: revealEase }"
              >{{ line }}</motion.span
            >
          </AnimatePresence>
        </span>
      </h1>
      <p class="hero-note">{{ feature.note }}</p>
      <UButton
        :to="categoryRoute(feature.category)"
        trailing-icon="i-lucide-arrow-up-right"
        class="button-action hero-action"
        >{{ feature.action }}</UButton
      >
    </div>

    <div class="hero-media">
      <div class="hero-window">
        <UCarousel
          ref="carousel"
          v-slot="{ item, index }"
          :items="features"
          loop
          :watch-focus="false"
          :duration="reduced ? 0 : 31"
          class="h-full"
          aria-label="拖动或使用方向键切换商品陈列"
          :ui="{ viewport: 'h-full', container: 'ms-0 h-full', item: 'ps-0 h-full' }"
          @select="onSelect"
        >
          <div class="hero-slide" :data-slide="item.key" :aria-hidden="index !== active">
            <motion.div
              class="hero-object"
              :initial="false"
              :animate="reduced || index === active ? { scale: 1, y: 0 } : { scale: 0.925, y: 15 }"
              :transition="{ duration: 0.56, ease: revealEase }"
            >
              <ProductImage
                :src="featurePhoto(item)"
                :alt="
                  inventory.get(item.productId) ? productName(inventory.get(item.productId)!) : ''
                "
                :fetchpriority="index === 0 ? 'high' : 'auto'"
                width="1000"
                height="1000"
                draggable="false"
              />
            </motion.div>
          </div>
        </UCarousel>
      </div>
      <RouterLink
        v-if="product"
        class="hero-caption"
        :to="{ name: 'product', params: { id: product.id } }"
      >
        <span class="hero-caption-name">
          <span class="sr-only">{{ productName(product) }}</span>
          <span class="hero-name-window" aria-hidden="true">
            <AnimatePresence :initial="false">
              <motion.span
                :key="product.id"
                class="hero-name-layer truncate"
                :initial="reduced ? false : { y: '100%' }"
                :animate="{ y: '0%' }"
                :exit="{ y: '-100%' }"
                :transition="{ duration: 0.29, ease: revealEase }"
                >{{ productName(product) }}</motion.span
              >
            </AnimatePresence>
          </span>
          <UIcon name="i-lucide-arrow-up-right" />
        </span>
        <strong class="money hero-price" aria-hidden="true">
          <NumberFlow
            :value="heroPrice"
            :locales="currencyLocale"
            :format="cnyFormat"
            :animated="!reduced"
            :transform-timing="priceTiming"
            :opacity-timing="{ duration: 170 }"
          />
        </strong>
        <span class="sr-only">{{ formatPrice(product.price) }}</span>
      </RouterLink>
      <div v-else class="hero-caption">
        <span>{{ feature.label }}</span>
      </div>
    </div>

    <div class="hero-rail" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
      <p class="hero-index">切换陈列</p>
      <button
        v-for="(item, index) in features"
        :key="item.key"
        type="button"
        class="hero-option"
        :aria-pressed="active === index"
        @click="goTo(index)"
      >
        <ProductImage
          v-if="inventory.has(item.coverId)"
          :src="inventory.get(item.coverId)?.thumbnail"
          alt=""
          width="52"
          height="52"
        />
        <span v-else class="hero-option-placeholder" aria-hidden="true"></span>
        <span>{{ item.label }}</span>
        <UIcon name="i-lucide-chevron-right" />
      </button>
      <div class="hero-nav">
        <span class="money" aria-live="polite">{{ String(active + 1).padStart(2, '0') }} / 03</span>
        <div class="flex">
          <UButton
            color="neutral"
            variant="outline"
            class="hero-arrow"
            icon="i-lucide-arrow-left"
            aria-label="上一个陈列"
            @click="step(-1)"
          />
          <UButton
            color="neutral"
            variant="outline"
            class="hero-arrow"
            icon="i-lucide-arrow-right"
            aria-label="下一个陈列"
            @click="step(1)"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.retail-stage {
  --hero-surface: #e9ece6;
  --hero-floor: #dfe4db;
  margin-top: 22px;
  display: grid;
  grid-template-columns: 30% minmax(0, 1fr) 19%;
  border-block: 1px solid var(--color-rule);
  min-height: clamp(386px, 30.8vw, 500px);
}
.retail-stage[data-stage-theme='digital'] {
  --hero-surface: #e2eaf0;
  --hero-floor: #d6e2ed;
}
.retail-stage[data-stage-theme='fragrance'] {
  --hero-surface: #eee9ed;
  --hero-floor: #e3dae2;
}
.hero-copy {
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: center;
  padding: 20px clamp(16px, 2.5vw, 37px) 22px 0;
}
.hero-kicker {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13px;
  font-weight: 750;
}
.hero-kicker::before {
  content: '';
  width: 9px;
  height: 9px;
  background: var(--color-accent);
}
.hero-title {
  display: grid;
  margin-top: 19px;
  font-size: clamp(58px, 6.35vw, 108px);
  font-weight: 750;
  letter-spacing: -0.084em;
  line-height: 0.99;
}
.title-window {
  display: grid;
  overflow: hidden;
  padding: 0 0.1em 0.08em 0;
}
.hero-title-layer {
  grid-area: 1 / 1;
  pointer-events: none;
}
.hero-note {
  margin: 16px 0 22px;
  color: var(--ui-text-muted);
  font-size: 15px;
}
.hero-action {
  gap: 24px;
  padding-inline: 15px;
  font-size: 14px;
}
.hero-media {
  display: grid;
  grid-template-rows: minmax(0, 1fr) 48px;
  min-width: 0;
}
.hero-window {
  position: relative;
  isolation: isolate;
  min-height: 0;
  background-color: var(--hero-surface);
  transition: background-color 420ms var(--ease-out);
}
.hero-window::before {
  content: '';
  position: absolute;
  inset: 77.5% 0 0;
  z-index: -1;
  background-color: var(--hero-floor);
  transition: background-color 420ms var(--ease-out);
}
.hero-slide {
  position: relative;
  height: 100%;
  min-height: 12rem;
}
.hero-object {
  position: absolute;
  inset: 8px 0 0;
  height: calc(100% + 12px);
  pointer-events: none;
}
.hero-object img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.hero-slide[data-slide='digital'] img {
  transform: translateY(-7%) scale(1.12);
}
.hero-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 0 19px;
  background: var(--color-paper);
  border-top: 1px solid var(--color-rule);
  font-size: 14px;
  font-weight: 650;
}
.hero-caption-name {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
.hero-name-window {
  display: grid;
  min-width: 0;
  overflow: hidden;
  color: var(--color-ink);
}
.hero-name-layer {
  grid-area: 1 / 1;
}
.hero-caption-name > :last-child {
  flex: none;
  color: var(--ui-text-muted);
}
a.hero-caption:hover .hero-caption-name {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.hero-price {
  font-size: clamp(1rem, 1.4vw, 1.31rem);
  font-weight: 760;
  letter-spacing: -0.034em;
  white-space: nowrap;
}
.hero-rail {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--color-rule);
}
.hero-index {
  padding: 20px 16px 13px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ui-text-muted);
}
.hero-option {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) auto;
  align-items: center;
  gap: 11px;
  text-align: left;
  min-height: 79px;
  border-top: 1px solid var(--color-rule);
  padding: 8px 15px;
  font-size: 14px;
  font-weight: 660;
  transition: background-color 180ms;
}
.hero-option:last-of-type {
  border-bottom: 1px solid var(--color-rule);
}
.hero-option[aria-pressed='true'] {
  box-shadow: inset 3px 0 var(--color-ink);
  background: var(--color-accent);
}
.hero-option:not([aria-pressed='true']):hover {
  background: var(--ui-bg-muted);
}
.hero-option img {
  width: 100%;
  height: 52px;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.hero-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding: 11px 13px;
  font-size: 12px;
  font-weight: 620;
}
.hero-arrow {
  min-height: 36px;
  width: 36px;
  justify-content: center;
  padding: 0;
  border-radius: 0;
  background: transparent;
}
@media (max-width: 1150px) {
  .retail-stage {
    grid-template-columns: 28% minmax(0, 1fr) 21%;
  }
  .hero-option {
    grid-template-columns: 41px minmax(0, 1fr) auto;
    padding-inline: 9px;
    gap: 7px;
  }
  .hero-option img {
    height: 42px;
  }
  .hero-caption {
    padding-inline: 12px;
  }
}
@media (max-width: 767px) {
  .retail-stage {
    grid-template-columns: minmax(0, 1fr);
  }
  .hero-copy {
    padding-block: 1rem;
  }
  .hero-title {
    display: flex;
    font-size: 2.5rem;
  }
  .hero-media {
    min-height: 18rem;
  }
  .hero-rail {
    border-left: 1px solid var(--color-rule);
  }
}
</style>
