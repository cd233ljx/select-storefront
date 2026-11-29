<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import UPopover from '@nuxt/ui/components/Popover.vue'
import { animate, motion, useReducedMotion } from 'motion-v'
import { ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { bagOpen, bagPulse, searchOpen } from '@/composables/useShopping'
import { useCartStore } from '@/stores/cart'
import ShoppingMenu from './ShoppingMenu.vue'

const cart = useCartStore()
const menu = ref(false)
const desktop = useMediaQuery('(min-width: 900px)')
const route = useRoute()
const reduced = useReducedMotion()
const bagIcon = useTemplateRef<HTMLElement>('bagIcon')
watch([() => route.fullPath, desktop], () => (menu.value = false))
watch(bagPulse, () => {
  if (bagIcon.value && !reduced.value) {
    animate(bagIcon.value, { scale: [1, 1.24, 1], rotate: [0, -9, 0] }, { duration: 0.36 })
  }
})
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
</script>

<template>
  <header class="masthead">
    <nav class="site-container nav-inner" aria-label="主导航">
      <USlideover
        v-if="!desktop"
        v-model:open="menu"
        side="left"
        title="选物目录"
        :ui="{ header: 'panel-header', title: 'panel-title' }"
      >
        <button type="button" class="icon-button mobile-menu" aria-label="打开导航菜单">
          <UIcon name="i-lucide-menu" />
        </button>
        <template #body>
          <ShoppingMenu @navigate="menu = false" />
          <RouterLink class="text-link mt-5" to="/#edits" @click="menu = false">
            生活专题 <UIcon name="i-lucide-arrow-up-right" />
          </RouterLink>
        </template>
      </USlideover>

      <RouterLink to="/" class="brand" aria-label="SELECT. 精选生活首页">
        <span class="wordmark">SELECT<span>.</span></span>
        <span class="brand-zh">精选生活</span>
      </RouterLink>

      <div v-if="desktop" class="nav-links">
        <RouterLink to="/" exact-active-class="active">首页</RouterLink>
        <UPopover
          v-model:open="menu"
          :content="{ align: 'center', sideOffset: 17, collisionPadding: 20 }"
        >
          <button type="button" :class="{ active: route.name === 'products' }">
            选物目录 <UIcon name="i-lucide-chevron-down" />
          </button>
          <template #content><ShoppingMenu @navigate="menu = false" /></template>
        </UPopover>
        <RouterLink to="/#edits">生活专题</RouterLink>
      </div>

      <div class="nav-tools">
        <button
          type="button"
          class="search-trigger"
          data-search
          aria-label="搜索商品"
          aria-keyshortcuts="Control+K Meta+K"
          @click="searchOpen = true"
        >
          <UIcon name="i-lucide-search" />
          <span>搜索商品</span>
          <kbd aria-hidden="true">{{ shortcut }}</kbd>
        </button>
        <RouterLink class="icon-button saved-link" to="/wishlist" aria-label="收藏夹">
          <UIcon name="i-lucide-heart" />
        </RouterLink>
        <button
          type="button"
          class="icon-button bag-trigger"
          data-bag
          :aria-label="'购物袋，' + cart.totalQuantity + ' 件商品'"
          @click="bagOpen = true"
        >
          <span ref="bagIcon" class="bag-icon"><UIcon name="i-lucide-shopping-bag" /></span>
          <motion.span
            v-if="cart.totalQuantity"
            :key="cart.totalQuantity"
            class="bag-count money"
            aria-hidden="true"
            :initial="bagPulse && !reduced ? { scale: 0.64 } : false"
            :animate="{ scale: 1 }"
            :transition="{ type: 'spring', stiffness: 480, damping: 23 }"
            >{{ cart.totalQuantity }}</motion.span
          >
        </button>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.masthead {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--color-paper);
  border-bottom: 1px solid #e6dcd3;
}
.nav-inner {
  height: var(--header-height);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 1.25rem;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.82rem;
  width: fit-content;
}
.wordmark > span {
  color: var(--ui-primary);
}
.brand-zh {
  font-size: 0.73rem;
  font-weight: 620;
  padding-left: 0.82rem;
  border-left: 1px solid var(--ui-border);
  white-space: nowrap;
  color: var(--ui-text-muted);
}
.nav-links,
.nav-tools {
  display: flex;
  align-items: center;
}
.nav-links {
  gap: clamp(1.6rem, 3.1vw, 3.1rem);
  height: 100%;
  font-size: 0.875rem;
  font-weight: 620;
  white-space: nowrap;
}
.nav-links > * {
  height: 100%;
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  position: relative;
}
.nav-links > *:hover,
.nav-links .active {
  color: var(--ui-primary);
}
.nav-links .active::after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  height: 2px;
  background: currentColor;
}
.nav-tools {
  justify-content: flex-end;
  gap: 0.42rem;
}
.search-trigger {
  display: flex;
  height: 2.55rem;
  align-items: center;
  gap: 0.65rem;
  width: clamp(8rem, 14vw, 13rem);
  padding-inline: 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
  white-space: nowrap;
}
.search-trigger:hover {
  border-color: #a38481;
  color: var(--ui-primary);
}
.search-trigger > span:first-child {
  font-size: 1.02rem;
}
.search-trigger kbd {
  margin-left: auto;
  padding: 0.12rem 0.3rem;
  font: inherit;
  font-size: 0.66rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.25rem;
  line-height: 1.15;
}
.bag-trigger {
  position: relative;
  margin-right: 0.15rem;
}
.bag-icon {
  display: inline-flex;
}
.bag-count {
  position: absolute;
  inset: 0 0 auto auto;
  min-width: 1rem;
  height: 1rem;
  padding-inline: 0.17rem;
  display: grid;
  place-items: center;
  border-radius: 1rem;
  background: var(--ui-primary);
  color: white;
  font-size: 0.61rem;
  font-weight: 730;
  box-shadow: 0 0 0 2px var(--color-paper);
}
.saved-link.router-link-active {
  background: var(--soft-wine);
  color: var(--ui-primary);
}
@media (max-width: 899px) {
  .nav-inner {
    grid-template-columns: auto 1fr auto;
    gap: 0.46rem;
  }
  .mobile-menu {
    margin-left: -0.52rem;
  }
}
@media (max-width: 620px) {
  .wordmark {
    font-size: 1.55rem;
  }
  .brand-zh {
    display: none;
  }
  .nav-tools {
    gap: 0.13rem;
  }
  .search-trigger {
    width: 2.5rem;
    height: 2.5rem;
    justify-content: center;
    padding: 0;
    border: 0;
    background: transparent;
  }
  .search-trigger > span:not(:first-child),
  .search-trigger kbd {
    display: none;
  }
  .search-trigger :deep(.iconify) {
    font-size: 1.15rem;
  }
}
</style>
