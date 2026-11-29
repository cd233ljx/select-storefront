<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import UPopover from '@nuxt/ui/components/Popover.vue'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { bagOpen, searchOpen } from '@/composables/useShopping'
import { useCartStore } from '@/stores/cart'
import ShoppingMenu from './ShoppingMenu.vue'
const cart = useCartStore()
const menu = ref(false)
const desktop = useMediaQuery('(min-width: 800px)')
const route = useRoute()
watch([() => route.fullPath, desktop], () => (menu.value = false))
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
</script>
<template>
  <RouterLink class="announcement" to="/products?sort=rating-desc">
    本期选物已上线
    <span>·</span>
    探索高评分好物
    <UIcon name="i-lucide-arrow-right" />
  </RouterLink>
  <header class="masthead">
    <nav class="site-container nav-inner" aria-label="主导航">
      <USlideover v-if="!desktop" v-model:open="menu" side="left" title="选物目录">
        <button class="icon-button" aria-label="打开导航菜单">
          <UIcon name="i-lucide-menu" />
        </button>
        <template #body>
          <ShoppingMenu @navigate="menu = false" />
          <RouterLink class="text-link mt-6" to="/#edits" @click="menu = false">
            生活专题
            <UIcon name="i-lucide-arrow-right" />
          </RouterLink>
        </template>
      </USlideover>
      <RouterLink to="/" class="wordmark" aria-label="SELECT. 首页">
        SELECT<span>.</span>
      </RouterLink>
      <div v-if="desktop" class="nav-links">
        <RouterLink to="/" exact-active-class="current">首页</RouterLink>
        <UPopover v-model:open="menu" :content="{ align: 'center', sideOffset: 20 }">
          <button :aria-expanded="menu">
            选物目录
            <UIcon name="i-lucide-chevron-down" />
          </button>
          <template #content><ShoppingMenu @navigate="menu = false" /></template>
        </UPopover>
        <RouterLink to="/#edits">生活专题</RouterLink>
      </div>
      <div class="nav-tools">
        <button
          class="search-trigger"
          data-search
          aria-label="搜索商品"
          aria-keyshortcuts="Control+K Meta+K"
          @click="searchOpen = true"
        >
          <UIcon name="i-lucide-search" />
          <span>搜索选物</span>
          <kbd>{{ shortcut }}</kbd>
        </button>
        <RouterLink class="icon-button" to="/wishlist" aria-label="收藏夹">
          <UIcon name="i-lucide-heart" />
        </RouterLink>
        <button
          class="bag-trigger"
          data-bag
          :aria-label="'购物袋，' + cart.totalQuantity + ' 件商品'"
          @click="bagOpen = true"
        >
          <UIcon name="i-lucide-shopping-bag" />
          <span>{{ cart.totalQuantity }}</span>
        </button>
      </div>
    </nav>
  </header>
</template>
