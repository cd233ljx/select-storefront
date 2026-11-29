<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '@/stores/cart'

const cart = useCartStore()
</script>

<template>
  <header class="border-b border-default">
    <nav
      aria-label="主导航"
      class="site-container grid h-17 grid-cols-[1fr_auto_1fr] items-center gap-3 sm:h-20 sm:gap-8"
    >
      <RouterLink
        :to="{ name: 'home' }"
        aria-label="SELECT. 首页"
        class="wordmark justify-self-start"
      >
        SELECT<span class="text-secondary">.</span>
      </RouterLink>

      <div class="flex items-center gap-4 text-sm font-medium sm:gap-8">
        <RouterLink
          :to="{ name: 'home' }"
          class="py-3 text-muted underline-offset-8 hover:text-default"
          exact-active-class="text-highlighted underline decoration-secondary"
        >
          首页
        </RouterLink>
        <RouterLink
          :to="{ name: 'products' }"
          class="py-3 text-muted underline-offset-8 hover:text-default"
          active-class="text-highlighted underline decoration-secondary"
        >
          选物
        </RouterLink>
      </div>

      <RouterLink
        :to="{ name: 'cart' }"
        :aria-label="`购物车，${cart.totalQuantity} 件商品`"
        class="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 justify-self-end rounded-md text-sm font-medium hover:bg-elevated sm:px-3"
        exact-active-class="bg-elevated"
      >
        <UIcon name="i-lucide-shopping-bag" class="size-5" aria-hidden="true" />
        <span class="hidden sm:inline">购物车</span>
        <span
          v-if="cart.totalQuantity"
          class="rounded-full bg-inverted px-1.5 text-xs text-inverted tabular-nums"
          aria-hidden="true"
          >{{ cart.totalQuantity }}</span
        >
      </RouterLink>
    </nav>
  </header>
</template>
