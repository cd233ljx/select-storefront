<script setup lang="ts">
import UAccordion from '@nuxt/ui/components/Accordion.vue'
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UPagination from '@nuxt/ui/components/Pagination.vue'
import USelect from '@nuxt/ui/components/Select.vue'
import USlider from '@nuxt/ui/components/Slider.vue'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import type { ProductListRequest } from '@/api/products'
import { createReusableTemplate, useMediaQuery } from '@vueuse/core'
import { categories as localCategories, categoryName } from '@/utils/collections'
import ProductSkeleton from '@/components/products/ProductSkeleton.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import { useProductCategories, useProducts } from '@/composables/useCatalog'
import { filterProducts } from '@/utils/catalog'
import { formatYuan, toMinorUnits } from '@/utils/currency'

const pageSize = 12
const mobile = useMediaQuery('(max-width: 899px)')
const drawer = ref(false)
const [DefineFilters, Filters] = createReusableTemplate()
const noFilter = '__all'
const shortcuts = [
  '',
  'furniture',
  'home-decoration',
  'fragrances',
  'smartphones',
  'laptops',
  'womens-bags',
]
const sections = [
  { label: '商品分类', value: 'category', slot: 'category' },
  { label: '演示价格', value: 'price', slot: 'price' },
  { label: '用户评分', value: 'rating', slot: 'rating' },
]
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
  { label: '4.5 分及以上', value: '4.5' },
  { label: '4 分及以上', value: '4' },
  { label: '3 分及以上', value: '3' },
]

const route = useRoute()
const router = useRouter()
const queryText = (key: string) =>
  typeof route.query[key] === 'string' ? route.query[key].trim() : ''
const priceText = (value: string) =>
  /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value) &&
  Number.isSafeInteger(toMinorUnits(Number(value)))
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
const composing = ref(false)
let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(mobile, () => (drawer.value = false))
watch(
  () => route.fullPath,
  () => {
    clearTimeout(searchTimer)
    composing.value = false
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
  const next = {
    ...filters.value,
    q: composing.value ? filters.value.q : search.value.trim(),
    ...changes,
  }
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
  if (composing.value) return
  search.value = search.value.trim()
  changeFilters({ q: search.value })
}
function updateSearch(value: string) {
  search.value = value
  clearTimeout(searchTimer)
  if (!composing.value) searchTimer = setTimeout(submitSearch, 320)
}
function startComposition() {
  composing.value = true
  clearTimeout(searchTimer)
}
function finishComposition(event: CompositionEvent) {
  composing.value = false
  updateSearch((event.target as HTMLInputElement).value)
}
function applyPrices() {
  const minimum = minPrice.value.trim()
  const maximum = maxPrice.value.trim()
  const min = priceText(minimum)
  const max = priceText(maximum)
  if ((minimum && !min) || (maximum && !max) || (min && max && Number(min) > Number(max))) {
    priceError.value = '请填写有效价格，且最低价不高于最高价。'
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
  data: categoryData,
  isPending: categoriesPending,
  isError: categoriesError,
  refetch: retryCategories,
} = useProductCategories()
const categoryOptions = computed(() => {
  const options = [{ label: '全部分类', value: noFilter }]
  for (const item of categoryData.value ?? localCategories) {
    options.push({
      label: categoryName(item.slug, 'name' in item ? item.name : item.label),
      value: item.slug,
    })
  }
  const selected = filters.value.category
  if (selected && !options.some(({ value }) => value === selected)) {
    options.push({ label: categoryName(selected), value: selected })
  }
  return options
})
const categoryTitle = computed(
  () =>
    categoryOptions.value.find(({ value }) => value === filters.value.category)?.label ??
    '全部选物',
)

const range = computed(() => {
  const vehicle = ['vehicle', 'motorcycle'].includes(filters.value.category)
  const required = Math.max(Number(filters.value.min), Number(filters.value.max))
  const step = vehicle || required >= 25_000 ? 500 : 25
  const ceiling = Math.ceil(Math.max(required + step, vehicle ? 500_000 : 5_000) / step) * step
  return { step, ceiling }
})
const priceSelection = computed(() => {
  const { ceiling, step } = range.value
  const lower = Math.min(ceiling, Math.round(Number(priceText(minPrice.value)) / step) * step)
  const upper =
    maxPrice.value && priceText(maxPrice.value)
      ? Math.min(ceiling, Math.round(Number(maxPrice.value) / step) * step)
      : ceiling
  return [Math.min(lower, upper), Math.max(lower, upper)]
})
function movePriceRange(selection: number | number[] | undefined) {
  if (!Array.isArray(selection)) return
  const [lower = 0, upper = range.value.ceiling] = selection
  minPrice.value = lower > 0 ? String(lower) : ''
  maxPrice.value = upper < range.value.ceiling ? String(upper) : ''
}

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
  return needsLocalFiltering.value && !isPlaceholderData.value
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
    { key: 'category', label: category ? categoryTitle.value : '' },
    { key: 'min', label: min ? '最低 ' + formatYuan(Number(min)) : '' },
    { key: 'max', label: max ? '最高 ' + formatYuan(Number(max)) : '' },
    { key: 'rating', label: rating ? rating + ' 分及以上' : '' },
  ].filter((chip) => chip.label)
})
</script>

<template>
  <section class="site-container shop-page catalog-page">
    <UBreadcrumb :items="[{ label: '首页', to: '/' }, { label: '选物目录' }]" />
    <header class="catalog-intro">
      <h1 id="products-heading" class="page-title">{{ categoryTitle }}</h1>
      <nav aria-label="常用商品分类" class="category-shortcuts">
        <button
          v-for="slug in shortcuts"
          :key="slug"
          type="button"
          :aria-pressed="filters.category === slug"
          @click="changeFilters({ category: slug })"
        >
          {{ slug ? categoryName(slug) : '全部' }}
        </button>
      </nav>
    </header>

    <DefineFilters>
      <UAccordion
        type="multiple"
        :items="sections"
        :default-value="['category', 'price', 'rating']"
        :ui="{ trigger: 'text-sm font-semibold', body: 'pb-4' }"
      >
        <template #category-body>
          <UFormField label="商品分类" :ui="{ label: 'sr-only' }">
            <USelect
              aria-label="商品分类"
              :model-value="filters.category || noFilter"
              :items="categoryOptions"
              :loading="categoriesPending"
              class="w-full"
              @update:model-value="changeFilters({ category: $event === noFilter ? '' : $event })"
            />
          </UFormField>
          <p v-if="categoriesError && !categoryData" role="status" class="caption mt-2">
            在线分类暂时不可用，已显示已知分类。
            <UButton variant="link" size="sm" @click="retryCategories()">重试分类</UButton>
          </p>
        </template>
        <template #price-body>
          <form class="price-fields" @submit.prevent="applyPrices">
            <USlider
              :model-value="priceSelection"
              :max="range.ceiling"
              :step="range.step"
              size="lg"
              aria-label="演示价格区间，人民币元。最大端表示不限上限。"
              class="px-1"
              @update:model-value="movePriceRange"
            />
            <div class="price-inputs">
              <UFormField label="最低价（元）">
                <UInput v-model="minPrice" inputmode="decimal" placeholder="不限" class="w-full" />
              </UFormField>
              <UFormField label="最高价（元）">
                <UInput v-model="maxPrice" inputmode="decimal" placeholder="不限" class="w-full" />
              </UFormField>
            </div>
            <p v-if="priceError" role="alert" class="text-sm text-error">{{ priceError }}</p>
            <UButton type="submit" class="button-pill" variant="outline" block>应用价格</UButton>
          </form>
        </template>
        <template #rating-body>
          <UFormField label="最低评分" :ui="{ label: 'sr-only' }">
            <USelect
              aria-label="最低评分"
              :model-value="filters.rating || noFilter"
              :items="ratingOptions"
              class="w-full"
              @update:model-value="changeFilters({ rating: $event === noFilter ? '' : $event })"
            />
          </UFormField>
        </template>
      </UAccordion>
    </DefineFilters>

    <div class="catalog-layout">
      <aside v-if="!mobile" class="filter-sidebar">
        <div class="filter-heading">
          <h2><UIcon name="i-lucide-sliders-horizontal" /> 筛选</h2>
          <button
            v-if="chips.length || filters.sort"
            type="button"
            class="text-link"
            @click="clearFilters"
          >
            清除
          </button>
        </div>
        <Filters />
      </aside>

      <div class="min-w-0">
        <div class="catalog-toolbar">
          <form role="search" class="catalog-search" @submit.prevent="submitSearch">
            <UInput
              :model-value="search"
              type="search"
              icon="i-lucide-search"
              placeholder="搜索商品"
              aria-label="搜索目录商品"
              class="w-full"
              enterkeyhint="search"
              maxlength="80"
              @update:model-value="updateSearch"
              @compositionstart="startComposition"
              @compositionend="finishComposition"
            />
          </form>
          <p class="result-total caption" role="status">
            {{ failed ? '商品加载失败' : updating ? '更新中…' : '共 ' + total + ' 件商品' }}
          </p>
          <div class="catalog-actions">
            <USlideover
              v-if="mobile"
              v-model:open="drawer"
              side="left"
              title="筛选商品"
              :ui="{ header: 'panel-header', title: 'panel-title' }"
            >
              <UButton variant="outline" icon="i-lucide-sliders-horizontal">筛选</UButton>
              <template #body>
                <div v-if="chips.length || filters.sort" class="mb-2 flex justify-end">
                  <button type="button" class="text-link" @click="clearFilters">清除全部</button>
                </div>
                <Filters />
              </template>
              <template #footer
                ><UButton block size="lg" class="button-pill" @click="drawer = false"
                  >查看结果</UButton
                ></template
              >
            </USlideover>
            <UFormField label="排序" :ui="{ label: 'sr-only' }">
              <USelect
                aria-label="排序"
                :model-value="filters.sort || noFilter"
                :items="sortOptions"
                class="w-full"
                @update:model-value="changeFilters({ sort: $event === noFilter ? '' : $event })"
              />
            </UFormField>
          </div>
        </div>

        <div v-if="chips.length" class="filter-chips">
          <button
            v-for="chip in chips"
            :key="chip.key"
            type="button"
            :aria-label="'清除 ' + chip.label"
            @click="changeFilters({ [chip.key]: '' })"
          >
            <span>{{ chip.label }}</span><UIcon name="i-lucide-x" />
          </button>
        </div>
        <ProductSkeleton v-if="updating && (!results.length || isCorrectingPage)" />
        <UEmpty
          v-else-if="failed"
          class="message-state"
          title="商品暂时无法加载"
          description="请检查网络连接后重试。"
          icon="i-lucide-circle-alert"
          :actions="[{ label: '重试', onClick: () => refetch() }]"
        />
        <UEmpty
          v-else-if="!results.length"
          class="message-state"
          title="没有符合条件的商品"
          description="可以试试其他关键词或调整筛选范围。"
          icon="i-lucide-search-x"
          :actions="[{ label: '清除筛选', onClick: clearFilters }]"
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
            class="mt-10 flex justify-center"
          />
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.catalog-page {
  --product-columns: 3;
}
.catalog-intro {
  margin-block: 1rem clamp(1.35rem, 2.75vw, 2.6rem);
  border-radius: 0.82rem;
  padding: clamp(1.15rem, 3.2vw, 2.9rem);
  background: linear-gradient(105deg, #f4e8e2, #f2e7e6 54%, #ecd7d6);
  overflow: hidden;
}
.category-shortcuts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.48rem;
  margin-top: 1.1rem;
}
.category-shortcuts button {
  padding: 0.52rem 0.91rem;
  border: 1px solid #dac6c0;
  border-radius: 999px;
  font-size: 0.81rem;
  font-weight: 580;
  background: #fffaf592;
  white-space: nowrap;
  transition:
    background 190ms,
    border-color 190ms;
}
.category-shortcuts button:hover {
  border-color: var(--ui-primary);
  color: var(--ui-primary);
}
.category-shortcuts button[aria-pressed='true'] {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}
.catalog-layout {
  display: grid;
  grid-template-columns: clamp(12rem, 17vw, 15.25rem) minmax(0, 1fr);
  gap: clamp(1.2rem, 3.3vw, 3.4rem);
  align-items: start;
}
.filter-sidebar {
  padding: 1.1rem 1rem 0.55rem;
  background: #fffdf9;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  position: sticky;
  top: calc(var(--header-height) + 1rem);
}
.filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  border-bottom: 1px solid var(--ui-border);
  padding-bottom: 0.9rem;
}
.filter-heading h2 {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-weight: 700;
}
.price-fields {
  display: grid;
  gap: 0.75rem;
  padding-top: 0.35rem;
}
.price-inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.45rem;
}
.price-inputs :deep(label) {
  font-size: 0.73rem;
}
.catalog-toolbar {
  display: grid;
  grid-template-columns: minmax(8.5rem, 17rem) 1fr auto;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 0.95rem;
}
.catalog-actions {
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 0.42rem;
}
.result-total {
  justify-self: end;
}
.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.46rem;
  margin-bottom: 0.9rem;
}
.filter-chips button {
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: 0.42rem;
  border-radius: 999px;
  padding: 0.38rem 0.64rem;
  background: var(--soft-wine);
  color: var(--ui-primary);
  font-size: 0.76rem;
}
.filter-chips button span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.filter-chips button:hover {
  background: #f1d7de;
}
@media (min-width: 1480px) {
  .catalog-page {
    --product-columns: 4;
  }
}
@media (max-width: 899px) {
  .catalog-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .category-shortcuts {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin: 0.75rem -0.4rem -0.4rem;
    padding: 0.25rem 0.4rem 0.5rem;
  }
  .catalog-toolbar {
    grid-template-columns: 1fr auto;
    gap: 0.6rem;
  }
  .catalog-search {
    grid-column: 1 / -1;
  }
  .result-total {
    justify-self: start;
    font-size: 0.76rem;
  }
  .catalog-actions :deep(button) {
    white-space: nowrap;
  }
}
</style>
