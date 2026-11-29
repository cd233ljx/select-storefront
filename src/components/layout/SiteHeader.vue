<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UNavigationMenu from '@nuxt/ui/components/NavigationMenu.vue'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import type { NavigationMenuItem } from '@nuxt/ui'
import { motion, useReducedMotion } from 'motion-v'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import {
  bagFlight,
  bagOpen,
  bagPulse,
  bagTarget,
  finishBagFlight,
  flightSize,
  searchOpen,
} from '@/composables/useShopping'
import { useCartStore } from '@/stores/cart'
import { categoryName, categoryRoute } from '@/utils/collections'
import ShoppingMenu from './ShoppingMenu.vue'

const cart = useCartStore()
const route = useRoute()
const desktop = useMediaQuery('(min-width: 900px)')
const mobileMenu = ref(false)
const catalogMenu = ref('')
const reduced = useReducedMotion()
const bag = useTemplateRef('bag')
const countTiming = { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
const categories = [
  'furniture',
  'home-decoration',
  'fragrances',
  'smartphones',
  'mobile-accessories',
  'mens-watches',
]

watch(bag, (element) => (bagTarget.value = element))
const items = computed<NavigationMenuItem[]>(() => [
  {
    label: '全部商品',
    value: 'catalog',
    icon: 'i-lucide-layout-grid',
    slot: 'catalog',
    class: 'catalog-trigger',
  },
  ...categories.map((slug) => ({
    label: categoryName(slug),
    to: categoryRoute(slug),
    active: route.name === 'products' && route.query.category === slug,
  })),
])
watch([() => route.fullPath, desktop], () => {
  catalogMenu.value = ''
  mobileMenu.value = false
})
</script>

<template>
  <header class="masthead">
    <div class="site-container mast">
      <RouterLink to="/" class="wordmark" aria-label="SELECT. 精选生活首页">SELECT</RouterLink>
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-search"
        data-search
        aria-label="搜索商品"
        aria-keyshortcuts="Control+K Meta+K"
        class="search-trigger"
        @click="searchOpen = true"
      >
        <span class="min-w-0 truncate">搜索香水、台灯、耳机…</span>
        <strong>搜索</strong>
      </UButton>
      <div class="nav-tools">
        <UButton
          to="/wishlist"
          color="neutral"
          variant="ghost"
          icon="i-lucide-heart"
          aria-label="收藏夹"
          :active="route.name === 'wishlist'"
          class="mast-tool"
        >
          <span class="tool-label">收藏</span>
        </UButton>
        <span ref="bag" class="inline-flex">
          <UButton
            data-bag
            :aria-label="'购物袋，' + cart.totalQuantity + ' 件商品'"
            color="neutral"
            variant="ghost"
            class="mast-tool"
            @click="bagOpen = true"
          >
            <motion.span
              :animate="String(bagPulse)"
              :variants="{
                [bagPulse]: {
                  scale: reduced || !bagPulse ? 1 : [1, 1.15, 1],
                  rotate: reduced || !bagPulse ? 0 : [0, -8, 0],
                },
              }"
              :transition="{ duration: 0.3, ease: 'easeOut' }"
              class="inline-flex"
            >
              <UIcon name="i-lucide-shopping-bag" class="size-4" />
            </motion.span>
            <span class="tool-label">购物袋</span>
            <span class="bag-count money" aria-hidden="true">
              <NumberFlow :value="cart.totalQuantity" :transform-timing="countTiming" />
            </span>
          </UButton>
        </span>
      </div>
    </div>

    <div class="nav-row">
      <div class="site-container nav-inner">
        <UNavigationMenu
          v-if="desktop"
          v-model="catalogMenu"
          :items="items"
          :delay-duration="110"
          :skip-delay-duration="320"
          :viewport="{ align: 'start' }"
          content-orientation="vertical"
          class="min-w-0 flex-1"
          aria-label="商品分类"
          :ui="{
            list: 'nav-categories',
            link: 'nav-link',
            item: 'py-0',
            viewportWrapper: 'pt-0',
            content: 'mega-content',
            viewport: 'rounded-none bg-elevated shadow-lg',
          }"
        >
          <template #catalog-content>
            <ShoppingMenu @navigate="catalogMenu = ''" />
          </template>
        </UNavigationMenu>
        <USlideover v-else v-model:open="mobileMenu" side="left" title="全部商品">
          <UButton icon="i-lucide-menu" color="neutral" variant="ghost" label="全部商品" />
          <template #body>
            <ShoppingMenu compact @navigate="mobileMenu = false" />
          </template>
        </USlideover>
        <RouterLink to="/#edits" class="text-link nav-edit">
          桌面搭配 <UIcon name="i-lucide-arrow-up-right" />
        </RouterLink>
      </div>
    </div>

    <Teleport to="body">
      <motion.img
        v-for="flight in bagFlight ? [bagFlight] : []"
        :key="flight.id"
        :src="flight.src"
        alt=""
        aria-hidden="true"
        data-bag-flight
        class="pointer-events-none fixed z-[100] bg-paper p-1 object-contain shadow-lg ring-1 ring-rule"
        :style="{
          left: flight.left + 'px',
          top: flight.top + 'px',
          width: flightSize + 'px',
          height: flightSize + 'px',
        }"
        :initial="{ x: 0, y: 0, scale: 1, opacity: 1 }"
        :animate="{
          x: [0, flight.x * 0.46, flight.x],
          y: [0, flight.y * 0.63 - 24, flight.y],
          scale: [1, 0.78, 0.22],
          opacity: [1, 0.98, 0.14],
        }"
        :transition="{ duration: 0.5, ease: [0.22, 0.72, 0.33, 1] }"
        @animation-complete="finishBagFlight(flight.id)"
      />
    </Teleport>
  </header>
</template>

<style scoped>
.masthead {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--color-paper);
  border-bottom: 1px solid var(--color-rule);
}
.mast {
  height: 68px;
  display: grid;
  grid-template-columns: 1fr minmax(17rem, 31.5rem) 1fr;
  align-items: center;
  gap: clamp(1rem, 2.3vw, 2rem);
}
.search-trigger {
  min-height: 40px;
  gap: 0.75rem;
  padding: 0 0.875rem;
  border-radius: 0;
  background: var(--ui-bg-muted);
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
}
.search-trigger:hover {
  background: #e5e8e0;
  color: var(--color-ink);
}
.search-trigger strong {
  margin-inline-start: auto;
  color: var(--color-ink);
  font-weight: 700;
}
.nav-tools {
  display: flex;
  justify-content: end;
  align-items: center;
  white-space: nowrap;
  gap: 0.5rem;
}
.mast-tool {
  min-height: 40px;
  gap: 0.42rem;
  color: var(--color-ink);
  font-weight: 650;
}
.mast-tool :deep([data-slot='leadingIcon']) {
  width: 1rem;
  height: 1rem;
}
.bag-count {
  min-width: 20px;
  display: grid;
  place-items: center;
  padding-inline: 3px;
  height: 18px;
  background: var(--color-accent);
  color: var(--color-ink);
  font-weight: 750;
  font-size: 11px;
}
.nav-row {
  border-top: 1px solid var(--color-rule);
}
.nav-inner {
  --mega-width: min(56rem, calc(100vw - 2 * var(--spacing-gutter)));
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 45px;
  gap: 1.25rem;
}
.nav-inner :deep(.nav-categories) {
  gap: clamp(1.2rem, 3.15vw, 2.875rem);
}
.nav-inner :deep(.nav-link) {
  min-height: 45px;
  border-radius: 0;
  padding: 0;
  font-size: 0.8125rem;
  font-weight: 650;
  white-space: nowrap;
}
.nav-inner :deep(.nav-link::before) {
  content: none;
}
.nav-inner :deep(.nav-link:focus-visible) {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}
.nav-inner :deep(.nav-link[data-active]) {
  box-shadow: inset 0 -2px var(--color-ink);
}
.nav-inner :deep(.catalog-trigger) {
  border-right: 1px solid var(--color-rule);
  padding-inline-end: clamp(1.25rem, 3vw, 3rem);
}
.nav-inner :deep([data-slot='viewportWrapper']),
.nav-inner :deep([data-slot='viewport']),
.nav-inner :deep(.mega-content) {
  width: var(--mega-width);
}
.nav-inner :deep([data-slot='viewport']) {
  left: 0;
  flex: none;
}
.nav-edit {
  flex: none;
}
@media (max-width: 899px) {
  .mast {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .mast :deep(.wordmark) {
    font-size: 1.75rem;
  }
  .tool-label {
    display: none;
  }
}
@media (max-width: 560px) {
  .mast {
    gap: 0.35rem;
  }
  .search-trigger {
    padding-inline: 0.45rem;
  }
  .search-trigger strong {
    display: none;
  }
  .nav-tools {
    gap: 0;
  }
}
</style>
