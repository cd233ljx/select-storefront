<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UBadge from '@nuxt/ui/components/Badge.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue'
import UAccordion from '@nuxt/ui/components/Accordion.vue'
import USkeleton from '@nuxt/ui/components/Skeleton.vue'
import { useShopping, bagOpen } from '@/composables/useShopping'
import FavoriteButton from '@/components/products/FavoriteButton.vue'
import { categoryName, categoryRoute } from '@/utils/collections'
import { useQuery } from '@tanstack/vue-query'
import { isAxiosError } from 'axios'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { getProduct } from '@/api/products'
import ProductGallery from '@/components/products/ProductGallery.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import ProductSkeleton from '@/components/products/ProductSkeleton.vue'
import QuantitySelector from '@/components/products/QuantitySelector.vue'
import { useProducts } from '@/composables/useCatalog'
import { useCartStore } from '@/stores/cart'
import { formatPrice } from '@/utils/currency'
import {
  productDescription,
  productName,
  reviewLabel,
  serviceLabel,
  stockLabel,
  tagLabel,
} from '@/utils/productLocale'

const props = defineProps<{ id: string }>()
const cart = useCartStore()
const { add } = useShopping()
const quantity = ref(1)
const picture = useTemplateRef('picture')
const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeZone: 'Asia/Shanghai',
})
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
const name = computed(() => (product.value ? productName(product.value) : '商品详情'))
const crumbs = computed(() => [
  { label: '首页', to: '/' },
  { label: '全部选物', to: '/products' },
  ...(product.value
    ? [
        { label: categoryName(product.value.category), to: categoryRoute(product.value.category) },
        { label: name.value },
      ]
    : []),
])
const inCart = computed(() => cart.items.find(({ id }) => id === product.value?.id)?.quantity ?? 0)
const available = computed(() => Math.max(0, (product.value?.stock ?? 0) - inCart.value))
watch(
  () => props.id,
  () => (quantity.value = 1),
)
watch(
  product,
  (value) => {
    if (value) cart.syncProduct(value)
  },
  { immediate: true },
)
watch(available, (value) => (quantity.value = Math.max(1, Math.min(quantity.value, value))))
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
const panels = [
  { label: '商品规格', value: 'specs', slot: 'specs', icon: 'i-lucide-box' },
  { label: '配送与售后', value: 'service', slot: 'service', icon: 'i-lucide-truck' },
] as const
function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date)
}
</script>

<template>
  <section class="site-container shop-page detail-page">
    <UBreadcrumb :items="crumbs" class="detail-breadcrumb" />
    <UEmpty
      v-if="!validId || (!isPending && !product)"
      class="message-state"
      :as="{ title: 'h1' }"
      :title="!validId ? '商品编号无效' : notFound ? '商品未找到' : '商品详情暂时无法加载'"
      :description="validId && !notFound ? '请检查网络连接后重试。' : undefined"
      icon="i-lucide-circle-alert"
      :actions="
        validId && !notFound
          ? [{ label: '重试', onClick: () => refetch() }]
          : [{ label: '返回选物', to: '/products' }]
      "
    />
    <div v-else-if="isPending" class="detail-grid" role="status" aria-label="正在加载商品详情">
      <USkeleton class="aspect-square rounded-xl" />
      <div class="grid gap-4">
        <USkeleton class="h-10 w-5/6" /><USkeleton class="h-8 w-1/4" /><USkeleton
          class="h-24 w-full"
        />
      </div>
    </div>

    <template v-else-if="product">
      <div class="detail-grid">
        <div class="detail-main">
          <div ref="picture" class="detail-picture">
            <ProductGallery
              :key="product.id"
              :title="name"
              :category="product.category"
              :images="product.images"
              :thumbnail="product.thumbnail"
            />
          </div>

          <div class="detail-notes">
            <UAccordion
              type="multiple"
              :items="[...panels]"
              :default-value="['specs', 'service']"
              :ui="{ trigger: 'detail-accordion-trigger text-base font-semibold', body: 'pb-5' }"
            >
              <template #specs-body>
                <dl class="spec-list">
                  <div v-if="product.sku">
                    <dt>商品编号</dt>
                    <dd>{{ product.sku }}</dd>
                  </div>
                  <div>
                    <dt>宽 × 高 × 深</dt>
                    <dd>
                      {{ product.dimensions.width }} × {{ product.dimensions.height }} ×
                      {{ product.dimensions.depth }}
                    </dd>
                  </div>
                  <div>
                    <dt>重量</dt>
                    <dd>{{ product.weight }}</dd>
                  </div>
                </dl>
                <ul v-if="product.tags?.length" class="detail-tags" aria-label="商品标签">
                  <li v-for="tag in product.tags" :key="tag">{{ tagLabel(tag) }}</li>
                </ul>
              </template>
              <template #service-body>
                <dl class="spec-list">
                  <div>
                    <dt>发货信息</dt>
                    <dd>{{ serviceLabel(product.shippingInformation) }}</dd>
                  </div>
                  <div>
                    <dt>保修</dt>
                    <dd>{{ serviceLabel(product.warrantyInformation) }}</dd>
                  </div>
                  <div>
                    <dt>退货政策</dt>
                    <dd>{{ serviceLabel(product.returnPolicy) }}</dd>
                  </div>
                </dl>
                <p class="store-note mt-3">以上为演示目录中的服务信息。</p>
              </template>
            </UAccordion>

            <section id="reviews" class="reviews" aria-labelledby="review-heading">
              <h2 id="review-heading" class="section-title">商品评价</h2>
              <ul v-if="product.reviews.length" class="review-list">
                <li v-for="(review, i) in product.reviews" :key="i" class="review">
                  <div class="review-top">
                    <strong>{{ review.reviewerName }}</strong>
                    <span class="rating-mark" :aria-label="'评分 ' + review.rating + '，满分 5 分'">
                      <UIcon name="i-lucide-star" /> {{ review.rating }} / 5
                    </span>
                    <time v-if="formatDate(review.date)" :datetime="review.date" class="caption">{{
                      formatDate(review.date)
                    }}</time>
                  </div>
                  <p>{{ reviewLabel(review.comment) }}</p>
                </li>
              </ul>
              <p v-else class="caption mt-3">暂无评价。</p>
            </section>
          </div>
        </div>

        <aside class="buy-panel" aria-labelledby="product-heading">
          <p class="buy-category">{{ product.brand || categoryName(product.category) }}</p>
          <h1 id="product-heading">{{ name }}</h1>
          <div class="buy-review">
            <span class="rating-mark"
              ><UIcon name="i-lucide-star" /><span class="sr-only">评分</span
              >{{ product.rating.toFixed(2) }} / 5</span
            >
            <RouterLink v-if="product.reviews.length" :to="{ hash: '#reviews' }"
              >{{ product.reviews.length }} 条评价</RouterLink
            >
          </div>
          <div class="buy-price">
            <strong class="money">{{ formatPrice(product.price) }}</strong>
            <UBadge
              v-if="product.discountPercentage && product.discountPercentage > 0"
              color="neutral"
              variant="soft"
              class="text-toned"
              title="目录标注的折扣比例。演示结算按商品标价换算。"
              >目录折扣 {{ product.discountPercentage }}%</UBadge
            >
          </div>
          <p class="store-note">人民币演示价格</p>
          <p class="product-description">{{ productDescription(product) }}</p>
          <div class="buy-actions">
            <p class="buy-stock caption" role="status">
              <span
                class="stock-mark"
                :class="{
                  'is-out': !product.stock,
                  'is-low': product.availabilityStatus === 'Low Stock',
                }"
                >{{ stockLabel(product.stock, product.availabilityStatus) }}</span
              >
              <span v-if="product.stock"> · 库存 {{ product.stock }} 件</span>
              <span v-if="inCart"> · 已加购 {{ inCart }} 件</span>
              <span v-if="product.stock && !available"> · 已达库存上限</span>
            </p>
            <div class="buy-controls">
              <QuantitySelector
                :quantity="quantity"
                :max="available"
                label="购买数量"
                @change="quantity = $event"
              />
              <UButton
                size="xl"
                class="button-pill inline-add"
                icon="i-lucide-shopping-bag"
                :disabled="!available"
                @click="addToCart"
                >加入购物袋</UButton
              >
              <FavoriteButton :product="product" />
            </div>
            <button v-if="inCart" type="button" class="text-link" @click="bagOpen = true">
              查看购物袋 <UIcon name="i-lucide-arrow-right" />
            </button>
          </div>
          <p class="buy-shipping">
            <UIcon name="i-lucide-truck" /> {{ serviceLabel(product.shippingInformation) }}
          </p>
        </aside>
      </div>

      <section class="related-section" aria-labelledby="related-heading">
        <div class="related-head">
          <h2 id="related-heading" class="section-title">同类选物</h2>
          <RouterLink class="text-link" :to="categoryRoute(product.category)"
            >浏览此分类 <UIcon name="i-lucide-arrow-up-right"
          /></RouterLink>
        </div>
        <ProductSkeleton v-if="relatedPending" rail />
        <UEmpty
          v-else-if="relatedError && !relatedPage"
          title="同类商品暂时无法加载"
          :actions="[{ label: '重试', onClick: () => retryRelated() }]"
        />
        <ProductGrid v-else-if="related.length" :products="related" />
        <p v-else class="caption">暂无同类商品。</p>
      </section>

      <div class="mobile-buy">
        <div>
          <span class="caption">演示单价</span
          ><strong class="money">{{ formatPrice(product.price) }}</strong>
        </div>
        <UButton
          size="lg"
          class="button-pill"
          icon="i-lucide-shopping-bag"
          :disabled="!available"
          @click="addToCart"
          >加入购物袋</UButton
        >
      </div>
    </template>
  </section>
</template>

<style scoped>
.detail-breadcrumb {
  margin-bottom: clamp(1rem, 2.8vw, 2rem);
  overflow: hidden;
}
.detail-breadcrumb :deep(ol) {
  min-width: 0;
}
.detail-breadcrumb :deep(li:not(:last-child)) {
  flex-shrink: 0;
}
.detail-breadcrumb :deep(li:last-child) {
  min-width: 0;
}
.detail-breadcrumb :deep(li:last-child span) {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.detail-grid {
  display: grid;
  grid-template-columns: 1.17fr 0.83fr;
  align-items: start;
  gap: clamp(1.6rem, 3.75vw, 4.5rem);
}
.detail-main {
  min-width: 0;
}
.buy-panel {
  position: sticky;
  top: calc(var(--header-height) + 1.4rem);
  border: 1px solid var(--ui-border);
  background: var(--color-surface);
  border-radius: 0.85rem;
  padding: clamp(1.22rem, 2.65vw, 2.6rem);
  min-width: 0;
}
.buy-category {
  color: var(--ui-primary);
  font-weight: 690;
  font-size: 0.88rem;
  margin-bottom: 0.68rem;
}
h1 {
  font-size: clamp(2rem, 3.55vw, 3.56rem);
  line-height: 1.19;
  font-weight: 660;
  letter-spacing: -0.033em;
  overflow-wrap: anywhere;
}
.buy-review,
.buy-price {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.8rem;
}
.buy-review {
  font-size: 0.85rem;
  color: var(--ui-text-muted);
  margin-top: 0.9rem;
}
.buy-review a {
  text-underline-offset: 0.22rem;
  text-decoration: underline;
}
.buy-price {
  margin-top: 1.3rem;
}
.buy-price strong {
  color: var(--ui-primary);
  font-weight: 735;
  font-size: clamp(1.9rem, 3vw, 3rem);
  letter-spacing: -0.045em;
}
.product-description {
  color: #554641;
  line-height: 1.8;
  margin-block: 1.35rem 1.55rem;
}
.buy-actions {
  padding-block: 1rem;
  border-block: 1px solid var(--color-rule);
  display: grid;
  gap: 0.8rem;
}
.buy-controls {
  display: flex;
  align-items: center;
  gap: 0.68rem;
}
.inline-add {
  flex: 1;
}
.buy-shipping {
  color: var(--ui-text-muted);
  display: flex;
  gap: 0.6rem;
  align-items: center;
  padding-top: 1rem;
  font-size: 0.83rem;
}
.detail-notes {
  margin-top: 2.35rem;
  border-top: 1px solid var(--color-rule);
}
.spec-list {
  display: grid;
  gap: 0.64rem;
}
.spec-list > div {
  display: grid;
  grid-template-columns: minmax(6rem, 1fr) 2fr;
  gap: 0.7rem;
  font-size: 0.875rem;
}
.spec-list dt {
  color: var(--ui-text-muted);
}
.spec-list dd {
  font-weight: 550;
}
.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 1rem;
}
.detail-tags li {
  background: var(--ui-bg-muted);
  border-radius: 999px;
  color: var(--ui-text-muted);
  font-size: 0.75rem;
  padding: 0.35rem 0.65rem;
}
.reviews {
  padding-top: 1.5rem;
  margin-top: 1.2rem;
  border-top: 1px solid var(--color-rule);
}
.review-list {
  display: grid;
  gap: 0.6rem;
  margin-top: 1rem;
}
.review {
  background: var(--ui-bg-muted);
  padding: 0.85rem 1rem;
  border-radius: 0.6rem;
  font-size: 0.88rem;
}
.review-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem 0.85rem;
}
.review-top time {
  margin-left: auto;
}
.review p {
  margin-top: 0.45rem;
  color: #54433d;
}
.related-section {
  border-top: 1px solid var(--color-rule);
  margin-top: var(--spacing-section);
  padding-block: 2rem 1rem;
}
.related-head {
  display: flex;
  justify-content: space-between;
  align-items: end;
  margin-bottom: 1.15rem;
  gap: 0.6rem;
}
.mobile-buy {
  display: none;
}
@media (max-width: 767px) {
  .detail-page {
    padding-bottom: 0;
  }
  .detail-breadcrumb :deep(ol),
  .detail-breadcrumb :deep(li) {
    gap: 0.32rem;
  }
  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.9rem;
  }
  .detail-main {
    display: contents;
  }
  .detail-picture {
    order: 0;
  }
  .buy-panel {
    position: static;
    order: 1;
    padding: 0.2rem 0 0;
    background: transparent;
    border: 0;
  }
  .detail-notes {
    order: 2;
    margin-top: 0.75rem;
  }
  h1 {
    font-size: clamp(1.66rem, 7.3vw, 2.45rem);
  }
  .buy-review {
    margin-top: 0.65rem;
  }
  .buy-price {
    margin-top: 0.65rem;
  }
  .product-description {
    margin-block: 0.85rem 1rem;
    font-size: 0.9rem;
  }
  .inline-add {
    display: none;
  }
  .mobile-buy {
    display: grid;
    grid-template-columns: auto minmax(9rem, 1fr);
    align-items: center;
    justify-content: space-between;
    gap: 1.35rem;
    position: sticky;
    bottom: 0;
    z-index: 15;
    margin-inline: calc(-1 * var(--spacing-gutter));
    padding: 0.55rem var(--spacing-gutter) max(0.55rem, env(safe-area-inset-bottom));
    background: var(--color-paper);
    border-top: 1px solid var(--ui-border);
    box-shadow: 0 -7px 20px #3e251417;
  }
  .mobile-buy span,
  .mobile-buy strong {
    display: block;
  }
  .mobile-buy strong {
    color: var(--ui-primary);
    font-size: 1.15rem;
    font-weight: 740;
  }
}
</style>
