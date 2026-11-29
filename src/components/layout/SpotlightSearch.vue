<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import UModal from '@nuxt/ui/components/Modal.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { refDebounced, useEventListener, useLocalStorage } from '@vueuse/core'
import { useRouter } from 'vue-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion-v'
import { searchOpen } from '@/composables/useShopping'
import { useProducts } from '@/composables/useCatalog'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import { productName } from '@/utils/productLocale'
import ProductImage from '@/components/products/ProductImage.vue'
const SearchPalette = defineAsyncComponent(() => import('@nuxt/ui/components/CommandPalette.vue'))

const router = useRouter()
const term = ref('')
const committed = ref('')
const composing = ref(false)
const highlightId = ref<number>()
const delayed = refDebounced(committed, 160)
const ready = computed(() => !composing.value && delayed.value === committed.value)
const hasQuery = computed(() => Boolean(term.value.trim()))
const reduced = useReducedMotion()
const suggestions = ['香水', '手机', '沙发', '腕表', 'iPhone']
const history = useLocalStorage<string[]>('select.search.v1', [], {
  writeDefaults: false,
  serializer: {
    read(raw) {
      try {
        const values: unknown = JSON.parse(raw)
        return Array.isArray(values)
          ? values.filter((x) => typeof x === 'string' && x.trim()).slice(0, 5)
          : []
      } catch {
        return []
      }
    },
    write: JSON.stringify,
  },
})
const { data, isFetching, isError, refetch } = useProducts(
  () => ({ keyword: delayed.value, limit: 5 }),
  () => searchOpen.value && ready.value && Boolean(delayed.value),
)
const waiting = computed(() => hasQuery.value && (isFetching.value || !ready.value))
const products = computed(() =>
  hasQuery.value && ready.value && !waiting.value ? (data.value?.products ?? []) : [],
)
const highlighted = computed(
  () => products.value.find((p) => p.id === highlightId.value) ?? products.value[0],
)
const displayedQuery = computed(() => delayed.value)
function updateTerm(value: string) {
  term.value = value
  if (!composing.value) committed.value = value.trim()
}
function finishComposition(event: CompositionEvent) {
  composing.value = false
  updateTerm((event.target as HTMLInputElement).value)
}
function handleImeKey(event: KeyboardEvent) {
  if (
    (composing.value || event.isComposing || event.keyCode === 229) &&
    ['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(event.key)
  ) {
    event.stopPropagation()
  }
}
function remember(value: string) {
  if (!value) return
  history.value = [
    value,
    ...history.value.filter((item) => item.toLowerCase() !== value.toLowerCase()),
  ].slice(0, 5)
}
function fullResults() {
  if (composing.value || !committed.value) return
  remember(committed.value)
  searchOpen.value = false
  void router.push({ name: 'products', query: { q: committed.value } })
}
const groups = computed(() => [
  {
    id: 'products',
    label: '匹配商品',
    items: products.value.map((p) => ({
      productId: p.id,
      label: productName(p),
      description: categoryName(p.category) + ' · ' + formatPrice(p.price),
      avatar: {
        src: p.thumbnail,
        alt: '',
        icon: 'i-lucide-image-off',
        ui: { image: 'object-contain' },
      },
      onSelect: () => {
        if (composing.value) return
        remember(committed.value)
        searchOpen.value = false
        void router.push({ name: 'product', params: { id: p.id } })
      },
    })),
  },
  {
    id: 'actions',
    items:
      hasQuery.value && ready.value
        ? [
            {
              productId: undefined,
              label: '查看全部搜索结果' + (data.value?.total ? '（' + data.value.total + '）' : ''),
              icon: 'i-lucide-arrow-right',
              onSelect: fullResults,
            },
          ]
        : [],
  },
])
watch(
  searchOpen,
  (open) => {
    composing.value = false
    if (open) {
      updateTerm('')
      highlightId.value = undefined
    }
  },
  { flush: 'sync' },
)
watch(displayedQuery, () => (highlightId.value = undefined))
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
    :ui="{
      content: 'sm:max-w-[48rem]',
      header: 'panel-header',
      title: 'panel-title',
      body: 'p-0 sm:p-0',
    }"
  >
    <template #body>
      <div
        class="spotlight"
        @compositionstart.capture="composing = true"
        @compositionend.capture="finishComposition"
        @keydown.capture="handleImeKey"
      >
        <div class="spotlight-main" :aria-busy="waiting">
          <SearchPalette
            :search-term="term"
            :groups="groups"
            :loading="waiting"
            ignore-filter
            loop
            autofocus
            placeholder="搜索商品，如香水或 iPhone"
            :input="{ 'aria-label': '搜索商品', enterkeyhint: 'search', maxlength: 80 }"
            :ui="{
              input: 'h-14',
              content: hasQuery && !waiting ? 'px-3 pb-3' : 'hidden',
              item: 'gap-3 py-2',
              itemLeadingAvatar: 'rounded-md bg-[#f2ede7] size-10',
              itemLabel: 'font-semibold',
            }"
            @update:search-term="updateTerm"
            @highlight="highlightId = $event?.value.productId"
          />
          <div v-if="!hasQuery" class="suggestions">
            <div v-if="history.length" class="suggestion-group">
              <div class="suggestion-title">
                <h3>最近搜索</h3>
                <button type="button" class="text-link" @click="history = []">清除</button>
              </div>
              <div class="search-chips">
                <button v-for="key in history" :key="key" type="button" @click="updateTerm(key)">
                  <UIcon name="i-lucide-history" />{{ key }}
                </button>
              </div>
            </div>
            <div class="suggestion-group">
              <h3>试试搜索</h3>
              <div class="search-chips">
                <button
                  v-for="key in suggestions"
                  :key="key"
                  type="button"
                  @click="updateTerm(key)"
                >
                  {{ key }}<UIcon name="i-lucide-arrow-up-right" />
                </button>
              </div>
            </div>
          </div>
          <div v-else-if="!waiting && isError" class="spotlight-error" role="status">
            <span>搜索暂时无法加载，请检查网络连接。</span>
            <UButton variant="link" @click="refetch()">重试</UButton>
          </div>
          <p
            v-else-if="!waiting && data?.total === 0"
            class="spotlight-error caption"
            role="status"
          >
            没有匹配的商品。试试更短的关键词。
          </p>
        </div>
        <div v-if="hasQuery" class="spotlight-preview" aria-hidden="true">
          <AnimatePresence mode="wait">
            <motion.div
              v-if="highlighted"
              :key="highlighted.id"
              :initial="reduced ? false : { opacity: 0, y: 8 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0 }"
              :transition="{ duration: 0.19 }"
            >
              <div class="product-stage preview-stage" :data-category="highlighted.category">
                <ProductImage :src="highlighted.thumbnail" alt="" width="165" height="165" />
              </div>
              <p class="caption">{{ categoryName(highlighted.category) }}</p>
              <strong>{{ productName(highlighted) }}</strong>
              <span class="money">{{ formatPrice(highlighted.price) }}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div class="palette-help" aria-hidden="true">
        <span><kbd>↑ ↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span
        ><span><kbd>Esc</kbd> 关闭</span>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.spotlight {
  display: flex;
  min-width: 0;
}
.spotlight-main {
  flex: 1;
  min-width: 0;
}
.spotlight-preview {
  flex: 0 0 29%;
  min-width: 0;
  padding: 0.9rem;
  border-left: 1px solid var(--color-rule);
  background: #fcf8f4;
}
.spotlight-preview strong,
.spotlight-preview .money {
  display: block;
  overflow-wrap: anywhere;
}
.spotlight-preview strong {
  font-size: 0.91rem;
  margin: 0.2rem 0;
}
.spotlight-preview .money {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--ui-primary);
}
.preview-stage {
  display: grid;
  place-items: center;
  aspect-ratio: 1.12;
  border-radius: 0.6rem;
  margin-bottom: 0.7rem;
}
.preview-stage img {
  width: 80%;
  height: 80%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.suggestions {
  display: grid;
  gap: 1.2rem;
  padding: 1rem 1.3rem 1.4rem;
}
.suggestion-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.suggestion-group h3 {
  font-weight: 650;
  color: var(--ui-text-muted);
  font-size: 0.82rem;
  margin-bottom: 0.5rem;
}
.search-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.48rem;
}
.search-chips button {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  background: var(--ui-bg-muted);
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  padding: 0.46rem 0.7rem;
  font-size: 0.83rem;
}
.search-chips button:hover {
  background: var(--soft-wine);
  color: var(--ui-primary);
}
.palette-help {
  display: flex;
  gap: 0.8rem;
  padding: 0.7rem 1rem;
  background: var(--ui-bg-muted);
  border-top: 1px solid var(--ui-border);
  color: var(--ui-text-muted);
  font-size: 0.72rem;
}
.palette-help kbd {
  padding: 0.12rem 0.32rem;
  margin-right: 0.15rem;
  border: 1px solid var(--ui-border);
  border-radius: 0.23rem;
  background: white;
  font: inherit;
}
.spotlight-error {
  padding: 0 1rem 1rem;
  font-size: 0.82rem;
}
@media (max-width: 650px) {
  .spotlight-preview {
    display: none;
  }
}
@media (pointer: coarse) {
  .palette-help {
    display: none;
  }
}
</style>
