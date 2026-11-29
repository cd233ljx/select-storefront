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
const SearchPalette = defineAsyncComponent(() => import('@nuxt/ui/components/CommandPalette.vue'))
const router = useRouter()
const term = ref('')
const highlightId = ref<number>()
const delayed = refDebounced(term, 160)
const { data, isFetching, isError, refetch } = useProducts(
  () => ({
    keyword: delayed.value.trim() || undefined,
    limit: 5,
    ...(!delayed.value.trim() ? { sortBy: 'rating' as const, order: 'desc' as const } : {}),
  }),
  searchOpen,
)
const waiting = computed(() => isFetching.value || delayed.value !== term.value)
function fullResults() {
  searchOpen.value = false
  void router.push({ name: 'products', query: { q: term.value.trim() || undefined } })
}
const highlighted = computed(() =>
  waiting.value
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
      avatar: { src: p.thumbnail, alt: '' },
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
watch(searchOpen, (open) => {
  if (open) term.value = ''
})
useEventListener(window, 'keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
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
          input
          class="min-w-0 min-h-52"
          :ui="{ itemLeadingAvatar: 'rounded-none', itemLeadingAvatarSize: 'size-10' }"
          @highlight="highlightId = $event?.value.productId"
        />
        <div class="search-preview" aria-hidden="true">
          <template v-if="highlighted">
            <img :src="highlighted.thumbnail" alt="" />
            <span class="caption">{{ categoryName(highlighted.category) }}</span>
            <strong>{{ highlighted.title }}</strong>
            <span>{{ formatPrice(highlighted.price) }}</span>
          </template>
        </div>
      </div>
      <p v-if="isError" class="px-4 pb-3 text-sm" role="status">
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
