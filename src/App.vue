<script setup lang="ts">
import UApp from '@nuxt/ui/components/App.vue'
import { zh_cn } from '@nuxt/ui/locale'
import { useTemplateRef, watch } from 'vue'
import { RouterView, START_LOCATION, useRouter } from 'vue-router'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import BagDrawer from '@/components/cart/BagDrawer.vue'
import SpotlightSearch from '@/components/layout/SpotlightSearch.vue'
import QuickView from '@/components/products/QuickView.vue'
import { bagOpen, detailPhoto, searchOpen, preview } from '@/composables/useShopping'
import SiteHeader from '@/components/layout/SiteHeader.vue'
import { LayoutGroup, MotionConfig, useReducedMotion } from 'motion-v'

const { currentRoute } = useRouter()
const main = useTemplateRef<HTMLElement>('main')
const reduced = useReducedMotion()

watch(
  currentRoute,
  (route, previousRoute) => {
    bagOpen.value = false
    searchOpen.value = false
    preview.value = null
    if (route.name !== 'product' || Number(route.params.id) !== detailPhoto.value?.product.id) {
      detailPhoto.value = null
    }
    if (previousRoute !== START_LOCATION && route.path !== previousRoute.path) {
      main.value?.focus({ preventScroll: true })
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <UApp
    :locale="zh_cn"
    :toaster="{
      ui: {
        viewport:
          currentRoute.name === 'product'
            ? 'max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))]'
            : '',
      },
    }"
  >
    <MotionConfig reduced-motion="user" :skip-animations="reduced">
      <LayoutGroup>
        <div class="flex min-h-dvh flex-col">
          <a
            href="#main-content"
            class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-md focus:bg-inverted focus:px-4 focus:py-2 focus:text-inverted"
          >
            跳到主要内容
          </a>
          <SiteHeader />
          <main
            id="main-content"
            ref="main"
            tabindex="-1"
            class="flex flex-1 flex-col outline-none"
          >
            <RouterView />
          </main>
          <SiteFooter />
          <BagDrawer />
          <SpotlightSearch />
          <QuickView />
        </div>
      </LayoutGroup>
    </MotionConfig>
  </UApp>
</template>
