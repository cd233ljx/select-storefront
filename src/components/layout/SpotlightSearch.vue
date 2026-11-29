<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import UModal from '@nuxt/ui/components/Modal.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { refDebounced, useEventListener } from '@vueuse/core'
import { useRouter } from 'vue-router'
import { searchOpen } from '@/composables/useShopping'
import { useProducts } from '@/composables/useCatalog'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import ProductImage from '@/components/products/ProductImage.vue'
const SearchPalette = defineAsyncComponent(() => import('@nuxt/ui/components/CommandPalette.vue'))
const router = useRouter()
const term = ref('')
const highlightId = ref<number | null>()
const keyword = computed(() => term.value.trim())
const delayed = refDebounced(keyword, 160)
const ready = computed(() => delayed.value === keyword.value)
const { data, isFetching, isError, refetch } = useProducts(
  () => ({
    keyword: delayed.value || undefined,
    limit: 5,
    ...(!delayed.value ? { sortBy: 'rating' as const, order: 'desc' as const } : {}),
  }),
  () => searchOpen.value && ready.value,
)
const waiting = computed(() => isFetching.value || !ready.value)
function fullResults() {
  searchOpen.value = false
  void router.push({ name: 'products', query: { q: keyword.value || undefined } })
}
const highlighted = computed(() =>
  waiting.value || highlightId.value === null
    ? undefined
    : (data.value?.products.find((p) => p.id === highlightId.value) ?? data.value?.products[0]),
)
const groups = computed(() => [
  {
    id: 'products',
    label: term.value ? '匹配商品' : '高评分选物',
    items: (waiting.value ? [] : (data.value?.products ?? [])).map((p) => ({
      productId: p.id,
      label: p.title,
      description: categoryName(p.category) + ' · ' + formatPrice(p.price),
      avatar: {
        src: p.thumbnail,
        alt: '',
        icon: 'i-lucide-image-off',
        ui: { image: 'object-contain' },
      },
      onSelect: () => {
        searchOpen.value = false
        void router.push({ name: 'product', params: { id: p.id } })
      },
    })),
  },
  {
    id: 'actions',
    items: [
      {
        productId: undefined,
        label: '查看全部搜索结果',
        icon: 'i-lucide-arrow-right',
        onSelect: fullResults,
      },
    ],
  },
])
watch(
  searchOpen,
  (open) => {
    if (open) {
      term.value = ''
      highlightId.value = undefined
    }
  },
  { flush: 'sync' },
)
useEventListener(window, 'keydown', (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    !e.altKey &&
    !e.shiftKey &&
    !e.isComposing &&
    e.key.toLowerCase() === 'k'
  ) {
    e.preventDefault()
    if (!e.repeat) searchOpen.value = !searchOpen.value
  }
})
const focusEvents = useDialogFocus(() => searchOpen.value, '[data-search]')
</script>
<template>
  <UModal
    v-model:open="searchOpen"
    :content="focusEvents"
    title="搜索选物"
    :ui="{ content: 'sm:max-w-3xl', body: 'p-0 sm:p-0' }"
  >
    <template #body>
      <div class="spotlight-body">
        <SearchPalette
          v-model:search-term="term"
          :groups="groups"
          :loading="waiting"
          ignore-filter
          loop
          placeholder="搜索商品名称，如 lamp"
          :input="{ 'aria-label': '搜索商品', enterkeyhint: 'search' }"
          class="min-w-0 min-h-52"
          :ui="{
            item: 'items-center',
            itemLeadingAvatar: 'rounded-none',
            itemLeadingAvatarSize: 'xl',
          }"
          @highlight="highlightId = $event ? ($event.value.productId ?? null) : undefined"
        />
        <div class="search-preview" aria-hidden="true">
          <template v-if="highlighted">
            <ProductImage :src="highlighted.thumbnail" alt="" width="155" height="155" />
            <span class="caption">{{ categoryName(highlighted.category) }}</span>
            <strong>{{ highlighted.title }}</strong>
            <span>{{ formatPrice(highlighted.price) }}</span>
          </template>
        </div>
      </div>
      <p v-if="!waiting && isError" class="px-4 pb-3 text-sm" role="status">
        搜索暂时无法加载。
        <UButton variant="link" @click="refetch()">重试</UButton>
      </p>
      <p v-else-if="!waiting && !data?.products.length" class="px-4 pb-3 text-sm" role="status">
        没有匹配的商品
      </p>
      <div class="palette-help">
        <span>↑ ↓ 选择</span>
        <span>↵ 打开</span>
        <span>Esc 关闭</span>
      </div>
    </template>
  </UModal>
</template>
