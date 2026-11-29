<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { useShopping, bagOpen } from '@/composables/useShopping'
import FavoriteButton from '@/components/products/FavoriteButton.vue'
import { categoryName } from '@/utils/collections'
import { useQuery } from '@tanstack/vue-query'
import { isAxiosError } from 'axios'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { getProduct } from '@/api/products'
import ProductGallery from '@/components/products/ProductGallery.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import QuantitySelector from '@/components/products/QuantitySelector.vue'
import { useProducts } from '@/composables/useCatalog'
import { useCartStore } from '@/stores/cart'
import { formatPrice } from '@/utils/currency'

const props = defineProps<{ id: string }>()
const cart = useCartStore()
const { add } = useShopping()
const quantity = ref(1)
const picture = useTemplateRef<HTMLElement>('picture')
const dateFormat = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeZone: 'UTC' })
const validId = computed(() => Number.isSafeInteger(Number(props.id)))

const {
  data: product,
  error,
  isPending,
  refetch,
} = useQuery({
  queryKey: computed(() => ['product', props.id] as const),
  queryFn: ({ queryKey: [, id], signal }) => getProduct(id, signal),
  enabled: validId,
})

const notFound = computed(() => isAxiosError(error.value) && error.value.response?.status === 404)
const inCart = computed(() => cart.items.find(({ id }) => id === product.value?.id)?.quantity ?? 0)
const available = computed(() => Math.max(0, (product.value?.stock ?? 0) - inCart.value))
watch(
  () => props.id,
  () => {
    quantity.value = 1
  },
)
watch(
  product,
  (value) => {
    if (value) cart.syncProduct(value)
  },
  { immediate: true },
)
watch(available, (value) => {
  quantity.value = Math.max(1, Math.min(quantity.value, value))
})

function addToCart() {
  if (product.value && add(product.value, quantity.value, picture.value)) quantity.value = 1
}

const {
  data: relatedPage,
  isPending: relatedPending,
  isError: relatedError,
  refetch: retryRelated,
} = useProducts(
  () => ({ category: product.value?.category, limit: 5, sortBy: 'rating', order: 'desc' }),
  () => Boolean(product.value),
)
const related = computed(
  () => relatedPage.value?.products.filter(({ id }) => id !== product.value?.id).slice(0, 4) ?? [],
)
</script>

<template>
  <section class="site-container detail-page">
    <UButton
      :to="{ name: 'products' }"
      variant="link"
      icon="i-lucide-arrow-left"
      class="mb-6 px-0 sm:mb-8"
    >
      返回选物
    </UButton>

    <UEmpty
      v-if="!validId"
      :as="{ title: 'h1' }"
      title="商品编号无效"
      icon="i-lucide-circle-alert"
    />
    <p v-else-if="isPending" role="status" class="text-muted">正在加载商品详情…</p>
    <UEmpty
      v-else-if="!product"
      :as="{ title: 'h1' }"
      :title="notFound ? '商品未找到' : '商品详情暂时无法加载'"
      icon="i-lucide-circle-alert"
      :actions="notFound ? [] : [{ label: '重试', onClick: () => refetch() }]"
    />
    <template v-else>
      <div class="grid items-start gap-8 md:grid-cols-2 lg:gap-16">
        <div ref="picture">
          <ProductGallery
            :key="product.id"
            :title="product.title"
            :images="product.images"
            :thumbnail="product.thumbnail"
          />
        </div>
        <div class="buy-panel">
          <p class="mb-2 text-sm font-medium text-muted">
            {{ categoryName(product.category) }}
            <span v-if="product.brand" lang="en">/ {{ product.brand }}</span>
          </p>
          <h1 lang="en" class="text-4xl font-semibold tracking-tight lg:text-5xl">
            {{ product.title }}
          </h1>
          <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p class="text-2xl font-semibold">{{ formatPrice(product.price) }}</p>
            <p class="inline-flex items-center gap-1 text-sm text-muted">
              <UIcon name="i-lucide-star" aria-hidden="true" />
              <span class="sr-only">评分</span>
              {{ product.rating.toFixed(2) }} / 5
            </p>
          </div>
          <p lang="en" class="mt-5 max-w-prose leading-relaxed text-muted">
            {{ product.description }}
          </p>
          <div class="mt-6 border-t border-default pt-6">
            <p class="mb-3 text-sm" role="status">
              {{ product.stock ? `库存 ${product.stock} 件` : '商品缺货' }}
              <span v-if="inCart" class="text-muted">· 购物车已有 {{ inCart }} 件</span>
              <span v-if="product.stock && !available" class="text-muted">· 已达库存上限</span>
            </p>
            <div class="flex flex-wrap items-center gap-3">
              <QuantitySelector
                :quantity="quantity"
                :max="available"
                label="购买数量"
                @change="quantity = $event"
              />
              <UButton
                size="xl"
                class="flex-1 justify-center"
                icon="i-lucide-shopping-bag"
                :disabled="!available"
                @click="addToCart"
              >
                加入购物袋
              </UButton>
              <FavoriteButton :product="product" />
              <UButton v-if="inCart" class="basis-full" variant="link" @click="bagOpen = true">
                查看购物袋
              </UButton>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-12 grid gap-8 border-t border-default pt-8 md:grid-cols-2 lg:gap-16">
        <section aria-labelledby="specification-heading">
          <h2 id="specification-heading" class="mb-4 text-2xl font-semibold tracking-tight">
            商品规格
          </h2>
          <dl
            class="divide-y divide-default rounded-md border border-default bg-elevated px-4 text-sm"
          >
            <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-3">
              <dt>SKU</dt>
              <dd>{{ product.sku }}</dd>
            </div>
            <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-3">
              <dt>宽 × 高 × 深</dt>
              <dd>
                {{ product.dimensions.width }} × {{ product.dimensions.height }} ×
                {{ product.dimensions.depth }}
              </dd>
            </div>
            <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-3">
              <dt>重量</dt>
              <dd>{{ product.weight }}</dd>
            </div>
            <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-3">
              <dt>保修</dt>
              <dd lang="en">{{ product.warrantyInformation }}</dd>
            </div>
            <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-3">
              <dt>配送</dt>
              <dd lang="en">{{ product.shippingInformation }}</dd>
            </div>
            <div class="grid grid-cols-[5.5rem_1fr] gap-2 py-3">
              <dt>退货政策</dt>
              <dd lang="en">{{ product.returnPolicy }}</dd>
            </div>
          </dl>
        </section>
        <section aria-labelledby="review-heading">
          <h2 id="review-heading" class="mb-4 text-2xl font-semibold tracking-tight">商品评价</h2>
          <ul
            v-if="product.reviews.length"
            class="divide-y divide-default rounded-md border border-default bg-elevated px-4"
          >
            <li v-for="(review, index) in product.reviews" :key="index" class="py-3 text-sm">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span lang="en" class="font-medium">{{ review.reviewerName }}</span>
                <span class="inline-flex items-center gap-1 text-muted">
                  <UIcon name="i-lucide-star" aria-hidden="true" />
                  {{ review.rating }} / 5
                </span>
                <time :datetime="review.date" class="text-muted">
                  {{ dateFormat.format(new Date(review.date)) }}
                </time>
              </div>
              <p lang="en" class="mt-2 text-muted">{{ review.comment }}</p>
            </li>
          </ul>
          <p v-else class="text-sm text-muted">暂无评价。</p>
        </section>
      </div>

      <section class="mt-12 border-t border-default pt-8" aria-labelledby="related-heading">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="related-heading" class="text-2xl font-semibold tracking-tight">同类商品</h2>
          <UButton
            :to="{ name: 'products', query: { category: product.category } }"
            variant="link"
            trailing-icon="i-lucide-arrow-right"
          >
            浏览此分类
          </UButton>
        </div>
        <p v-if="relatedPending" role="status" class="text-muted">正在加载同类商品…</p>
        <p v-else-if="relatedError && !relatedPage" role="status" class="text-muted">
          同类商品暂时无法加载。
          <UButton variant="link" @click="retryRelated()">重试</UButton>
        </p>
        <ProductGrid v-else-if="related.length" :products="related" />
        <p v-else class="text-sm text-muted">暂无同类商品。</p>
      </section>
    </template>
  </section>
</template>
