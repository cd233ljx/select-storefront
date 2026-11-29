<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UBadge from '@nuxt/ui/components/Badge.vue'
import UKbd from '@nuxt/ui/components/Kbd.vue'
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
import ShoppingMenu from './ShoppingMenu.vue'

const cart = useCartStore()
const route = useRoute()
const desktop = useMediaQuery('(min-width: 900px)')
const mobileMenu = ref(false)
const catalogMenu = ref<string>('')
const reduced = useReducedMotion()
const bag = useTemplateRef('bag')
watch(bag, (element) => (bagTarget.value = element))
const items = computed<NavigationMenuItem[]>(() => [
  { label: '首页', to: '/', exact: true },
  { label: '选物目录', value: 'catalog', slot: 'catalog', active: route.name === 'products' },
  { label: '生活专题', to: '/#edits', exact: true, exactHash: true },
])
const toolClass = 'size-11 justify-center rounded-full text-toned hover:bg-muted hover:text-primary'
watch([() => route.fullPath, desktop], () => {
  catalogMenu.value = ''
  mobileMenu.value = false
})
</script>

<template>
  <header class="masthead">
    <div class="site-container nav-inner">
      <USlideover v-if="!desktop" v-model:open="mobileMenu" side="left" title="选物目录">
        <UButton
          icon="i-lucide-menu"
          color="neutral"
          variant="ghost"
          :class="toolClass"
          aria-label="打开导航菜单"
        />
        <template #body>
          <UButton to="/#edits" variant="link" class="mb-3 px-0" @click="mobileMenu = false">
            生活专题
          </UButton>
          <ShoppingMenu compact @navigate="mobileMenu = false" />
        </template>
      </USlideover>

      <RouterLink
        to="/"
        class="brand flex w-fit items-center gap-3"
        aria-label="SELECT. 精选生活首页"
      >
        <span class="wordmark">SELECT<span>.</span></span>
        <span class="brand-zh">精选生活</span>
      </RouterLink>

      <UNavigationMenu
        v-if="desktop"
        v-model="catalogMenu"
        :items="items"
        :delay-duration="110"
        :skip-delay-duration="350"
        :viewport="{ align: 'center' }"
        content-orientation="vertical"
        aria-label="主导航"
        :ui="{
          root: 'items-center',
          list: 'gap-2 xl:gap-5',
          link: 'min-h-11 px-3 text-sm font-semibold',
          viewportWrapper: 'pt-2.5',
          content: 'w-[min(56rem,91vw)]',
          viewport: 'shrink-0 rounded-xl bg-elevated shadow-lg',
        }"
      >
        <template #catalog-content>
          <ShoppingMenu @navigate="catalogMenu = ''" />
        </template>
      </UNavigationMenu>

      <div class="nav-tools flex items-center justify-end gap-1">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-search"
          data-search
          aria-label="搜索商品"
          aria-keyshortcuts="Control+K Meta+K"
          class="search-trigger min-h-10 rounded-full bg-muted whitespace-nowrap hover:bg-elevated"
          @click="searchOpen = true"
        >
          <span class="hidden min-[621px]:inline">搜索商品</span>
          <span class="ml-auto hidden gap-0.5 xl:inline-flex" aria-hidden="true"
            ><UKbd value="meta" /><UKbd value="K"
          /></span>
        </UButton>
        <UButton
          to="/wishlist"
          color="neutral"
          variant="ghost"
          icon="i-lucide-heart"
          aria-label="收藏夹"
          :active="route.name === 'wishlist'"
          active-color="primary"
          active-variant="soft"
          :class="toolClass"
        />
        <span ref="bag" class="relative inline-flex">
          <UButton
            data-bag
            :aria-label="'购物袋，' + cart.totalQuantity + ' 件商品'"
            color="neutral"
            variant="ghost"
            :class="toolClass"
            @click="bagOpen = true"
          >
            <motion.span
              :animate="String(bagPulse)"
              :variants="{
                [bagPulse]: {
                  scale: reduced || !bagPulse ? 1 : [1, 1.2, 1],
                  rotate: reduced || !bagPulse ? 0 : [0, -8, 0],
                },
              }"
              :transition="{ duration: 0.32, ease: 'easeOut' }"
              class="inline-flex"
            >
              <UIcon name="i-lucide-shopping-bag" class="size-5" />
            </motion.span>
          </UButton>
          <UBadge
            v-if="cart.totalQuantity"
            class="pointer-events-none absolute -end-0.5 -top-0.5 min-w-5 justify-center rounded-full px-1 ring-2 ring-paper"
            size="sm"
            aria-hidden="true"
          >
            {{ cart.totalQuantity }}
          </UBadge>
        </span>
      </div>
    </div>
    <Teleport to="body">
      <motion.img
        v-for="flight in bagFlight ? [bagFlight] : []"
        :key="flight.id"
        :src="flight.src"
        alt=""
        aria-hidden="true"
        class="pointer-events-none fixed z-[100] rounded-xl bg-white p-1.5 object-contain shadow-xl"
        :style="{
          left: flight.left + 'px',
          top: flight.top + 'px',
          width: flightSize + 'px',
          height: flightSize + 'px',
        }"
        :initial="{ x: 0, y: 0, scale: 1, opacity: 1 }"
        :animate="{
          x: [0, flight.x * 0.43, flight.x],
          y: [0, flight.y * 0.62 - 28, flight.y],
          scale: [1, 0.82, 0.2],
          opacity: [1, 0.94, 0.18],
        }"
        :transition="{ duration: 0.46, ease: [0.22, 0.72, 0.33, 1] }"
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

.nav-inner {
  height: var(--header-height);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 1rem;
}

.wordmark > span {
  color: var(--ui-primary);
}

.brand-zh {
  border-left: 1px solid var(--ui-border);
  padding-left: 0.75rem;
  color: var(--ui-text-muted);
  font-size: 0.75rem;
  font-weight: 630;
  white-space: nowrap;
}

.search-trigger {
  width: clamp(8rem, 14vw, 12.5rem);
}

@media (max-width: 899px) {
  .nav-inner {
    grid-template-columns: auto 1fr auto;
    gap: 0.45rem;
  }
}

@media (max-width: 620px) {
  .brand-zh {
    display: none;
  }
  .wordmark {
    font-size: 1.55rem;
  }
  .search-trigger {
    width: 2.5rem;
    justify-content: center;
    padding: 0;
    background: transparent;
    box-shadow: none;
  }
}
</style>
