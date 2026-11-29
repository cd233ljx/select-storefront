<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UPagination from '@nuxt/ui/components/Pagination.vue'
import USelect from '@nuxt/ui/components/Select.vue'
import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import type { ProductListRequest } from '@/api/products'
import { createReusableTemplate, useMediaQuery } from '@vueuse/core'
import { categoryName } from '@/utils/collections'
import ProductSkeleton from '@/components/products/ProductSkeleton.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import { useProductCategories, useProducts } from '@/composables/useCatalog'
import { filterProducts } from '@/utils/catalog'
import { toCents } from '@/utils/currency'

const pageSize = 12
const mobile = useMediaQuery('(max-width: 799px)')
const drawer = ref(false)
const [DefineFilters, Filters] = createReusableTemplate()
const noFilter = '__all'
const sorts = {
  'price-asc': { sortBy: 'price', order: 'asc' },
  'price-desc': { sortBy: 'price', order: 'desc' },
  'rating-desc': { sortBy: 'rating', order: 'desc' },
  'rating-asc': { sortBy: 'rating', order: 'asc' },
} as const
const sortOptions = [
  { label: '默认排序', value: noFilter },
  { label: '价格从低到高', value: 'price-asc' },
  { label: '价格从高到低', value: 'price-desc' },
  { label: '评分从高到低', value: 'rating-desc' },
  { label: '评分从低到高', value: 'rating-asc' },
]
const ratingOptions = [
  { label: '不限评分', value: noFilter },
  { label: '4.5 及以上', value: '4.5' },
  { label: '4 及以上', value: '4' },
  { label: '3 及以上', value: '3' },
]

const route = useRoute()
const router = useRouter()
const queryText = (key: string) => {
  const value = route.query[key]
  return typeof value === 'string' ? value.trim() : ''
}
const priceText = (value: string) =>
  /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value) && Number.isSafeInteger(toCents(Number(value)))
    ? String(Number(value))
    : ''
const page = computed(() => {
  const value = Number(queryText('page'))
  return Number.isSafeInteger(value * pageSize) && Number.isInteger(value) && value > 0 ? value : 1
})
const filters = computed(() => ({
  q: queryText('q'),
  category: /^[a-z0-9-]+$/.test(queryText('category')) ? queryText('category') : '',
  sort: Object.hasOwn(sorts, queryText('sort')) ? queryText('sort') : '',
  min: priceText(queryText('min')),
  max: priceText(queryText('max')),
  rating: ratingOptions.some(({ value }) => value !== noFilter && value === queryText('rating'))
    ? queryText('rating')
    : '',
}))
const search = ref(filters.value.q)
const minPrice = ref(filters.value.min)
const maxPrice = ref(filters.value.max)
const priceError = ref('')
let searchTimer: ReturnType<typeof setTimeout> | undefined
let composingSearch = false

watch(mobile, () => {
  drawer.value = false
  composingSearch = false
})
watch(drawer, (open) => {
  if (!open) composingSearch = false
})

watch(
  () => route.fullPath,
  () => {
    clearTimeout(searchTimer)
    composingSearch = false
    search.value = filters.value.q
  },
)
watch([() => filters.value.min, () => filters.value.max], ([min, max]) => {
  minPrice.value = min
  maxPrice.value = max
  priceError.value = ''
})
onScopeDispose(() => clearTimeout(searchTimer))

function changeFilters(changes: Partial<typeof filters.value>) {
  clearTimeout(searchTimer)
  const next = { ...filters.value, q: search.value.trim(), ...changes }
  if (
    Object.entries(next).every(([key, value]) => value === filters.value[key as keyof typeof next])
  )
    return

  const query: LocationQueryRaw = Object.fromEntries(
    Object.entries(next).filter(([, value]) => value),
  )
  void router.push({ name: 'products', query })
}

function submitSearch() {
  if (composingSearch) return
  search.value = search.value.trim()
  changeFilters({ q: search.value })
}

function updateSearch(value: string) {
  search.value = value
  clearTimeout(searchTimer)
  if (!composingSearch) searchTimer = setTimeout(submitSearch, 320)
}

function startComposition() {
  composingSearch = true
  clearTimeout(searchTimer)
}

function finishComposition(event: CompositionEvent) {
  composingSearch = false
  updateSearch((event.target as HTMLInputElement).value)
}

function applyPrices() {
  const minimum = minPrice.value.trim()
  const maximum = maxPrice.value.trim()
  const min = priceText(minimum)
  const max = priceText(maximum)
  if ((minimum && !min) || (maximum && !max) || (min && max && Number(min) > Number(max))) {
    priceError.value = '请输入有效的价格区间，最低价应小于或等于最高价。'
    return
  }
  priceError.value = ''
  changeFilters({ min, max })
}

function clearFilters() {
  clearTimeout(searchTimer)
  search.value = ''
  minPrice.value = ''
  maxPrice.value = ''
  priceError.value = ''
  void router.push({ name: 'products' })
}

const {
  data: categories,
  isPending: categoriesPending,
  isError: categoriesError,
  refetch: retryCategories,
} = useProductCategories()
const categoryOptions = computed(() => {
  const options = [{ label: '全部分类', value: noFilter }]
  for (const category of categories.value ?? []) {
    options.push({ label: categoryName(category.slug, category.name), value: category.slug })
  }
  const selected = filters.value.category
  if (selected && !options.some(({ value }) => value === selected)) {
    options.push({ label: selected, value: selected })
  }
  return options
})

const needsLocalFiltering = computed(() => {
  const { q, category, min, max, rating } = filters.value
  return Boolean(min || max || rating || (q && category))
})
const sort = computed(() => sorts[filters.value.sort as keyof typeof sorts])
const request = computed<ProductListRequest>(() => ({
  keyword: filters.value.q || undefined,
  category: filters.value.q ? undefined : filters.value.category || undefined,
  ...(needsLocalFiltering.value
    ? { limit: 0 }
    : { limit: pageSize, skip: (page.value - 1) * pageSize, ...sort.value }),
}))
const { data, isPending, isError, refetch, isPlaceholderData } = useProducts(request, true, true)

const localMatches = computed(() =>
  needsLocalFiltering.value
    ? filterProducts(data.value?.products ?? [], filters.value, sort.value)
    : [],
)
const total = computed(() =>
  needsLocalFiltering.value ? localMatches.value.length : (data.value?.total ?? 0),
)
const lastPage = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const results = computed(() => {
  const start = (page.value - 1) * pageSize
  return needsLocalFiltering.value
    ? localMatches.value.slice(start, start + pageSize)
    : (data.value?.products ?? [])
})
const isCorrectingPage = computed(
  () => Boolean(data.value) && !isPlaceholderData.value && page.value > lastPage.value,
)
const failed = computed(() => isError.value && !data.value)
const updating = computed(
  () => isPending.value || isPlaceholderData.value || isCorrectingPage.value,
)

function pageLocation(next: number) {
  return { name: 'products', query: { ...route.query, page: next > 1 ? String(next) : undefined } }
}

watch(
  isCorrectingPage,
  (correct) => {
    if (correct) void router.replace(pageLocation(lastPage.value))
  },
  { immediate: true },
)

const chips = computed(() => {
  const { q, category, min, max, rating } = filters.value
  return [
    { key: 'q', label: q },
    { key: 'category', label: category ? categoryName(category) : '' },
    { key: 'min', label: min ? '最低 $' + min : '' },
    { key: 'max', label: max ? '最高 $' + max : '' },
    { key: 'rating', label: rating ? rating + ' 星以上' : '' },
  ].filter((chip) => chip.label)
})
</script>
<template>
  <section class="site-container shop-page catalog-page">
    <p class="eyebrow">THE CATALOGUE</p>
    <h1 id="products-heading" class="page-title">
      {{ filters.category ? categoryName(filters.category) : '全部选物' }}
    </h1>
    <DefineFilters>
      <div class="filter-fields">
        <form role="search" @submit.prevent="submitSearch">
          <UFormField label="搜索商品">
            <UInput
              :model-value="search"
              type="search"
              icon="i-lucide-search"
              placeholder="输入商品关键词"
              class="w-full"
              enterkeyhint="search"
              @update:model-value="updateSearch"
              @compositionstart="startComposition"
              @compositionend="finishComposition"
            />
          </UFormField>
        </form>
        <UFormField label="商品分类">
          <USelect
            :model-value="filters.category || noFilter"
            :items="categoryOptions"
            :loading="categoriesPending"
            class="w-full"
            @update:model-value="changeFilters({ category: $event === noFilter ? '' : $event })"
          />
        </UFormField>
        <UFormField label="最低评分">
          <USelect
            :model-value="filters.rating || noFilter"
            :items="ratingOptions"
            class="w-full"
            @update:model-value="changeFilters({ rating: $event === noFilter ? '' : $event })"
          />
        </UFormField>
        <p v-if="categoriesError && !categories" role="status" class="text-sm text-muted">
          分类暂时无法加载。
          <UButton variant="link" size="sm" @click="retryCategories()">重试分类</UButton>
        </p>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <form class="price-fields" @submit.prevent="applyPrices">
            <UFormField label="最低价 (USD)">
              <UInput v-model="minPrice" inputmode="decimal" placeholder="不限" class="w-full" />
            </UFormField>
            <UFormField label="最高价 (USD)">
              <UInput v-model="maxPrice" inputmode="decimal" placeholder="不限" class="w-full" />
            </UFormField>
            <UButton type="submit" variant="outline">应用价格</UButton>
          </form>
          <UButton variant="ghost" color="neutral" @click="clearFilters">清除筛选</UButton>
        </div>
        <p v-if="priceError" role="alert" class="text-sm text-error">{{ priceError }}</p>
      </div>
    </DefineFilters>
    <div class="catalog-layout">
      <aside v-if="!mobile" class="filter-sidebar">
        <h2>
          <UIcon name="i-lucide-sliders-horizontal" />
          筛选商品
        </h2>
        <Filters />
      </aside>
      <div class="min-w-0">
        <div class="catalog-toolbar">
          <p role="status">
            {{ failed ? '商品加载失败' : updating ? '更新中…' : '共 ' + total + ' 件商品' }}
          </p>
          <USlideover v-if="mobile" v-model:open="drawer" side="left" title="筛选商品">
            <UButton variant="outline" icon="i-lucide-sliders-horizontal">筛选</UButton>
            <template #body><Filters /></template>
            <template #footer>
              <UButton block size="xl" @click="drawer = false">查看结果</UButton>
            </template>
          </USlideover>
          <UFormField label="排序" :ui="{ label: 'sr-only' }">
            <USelect
              :model-value="filters.sort || noFilter"
              :items="sortOptions"
              class="w-full"
              @update:model-value="changeFilters({ sort: $event === noFilter ? '' : $event })"
            />
          </UFormField>
        </div>
        <div v-if="chips.length" class="filter-chips">
          <button
            v-for="chip in chips"
            :key="chip.key"
            :aria-label="'清除 ' + chip.label"
            @click="changeFilters({ [chip.key]: '' })"
          >
            <span>{{ chip.label }}</span>
            <UIcon name="i-lucide-x" />
          </button>
        </div>
        <ProductSkeleton v-if="updating && (!results.length || isCorrectingPage)" />
        <UEmpty
          v-else-if="failed"
          title="商品暂时无法加载"
          icon="i-lucide-circle-alert"
          :actions="[{ label: '重试', onClick: () => refetch() }]"
        />
        <UEmpty
          v-else-if="!results.length"
          class="empty-state"
          title="没有符合条件的商品"
          :actions="[{ label: '清除筛选', onClick: clearFilters }]"
          icon="i-lucide-search-x"
        />
        <template v-else>
          <ProductGrid
            :products="results"
            :aria-busy="isPlaceholderData"
            :inert="isPlaceholderData"
          />
          <UPagination
            v-if="lastPage > 1"
            :page="page"
            :total="total"
            :items-per-page="pageSize"
            :to="pageLocation"
            :sibling-count="mobile ? 0 : 1"
            aria-label="商品分页"
            :aria-busy="isPlaceholderData"
            :inert="isPlaceholderData"
            class="my-8 flex justify-center"
          />
        </template>
      </div>
    </div>
  </section>
</template>
