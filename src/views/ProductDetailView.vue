<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue'
import UAccordion from '@nuxt/ui/components/Accordion.vue'
import USkeleton from '@nuxt/ui/components/Skeleton.vue'
import { bagOpen, detailPhoto, useShopping } from '@/composables/useShopping'
import FavoriteButton from '@/components/products/FavoriteButton.vue'
import { categoryName, categoryRoute } from '@/utils/collections'
import { useQuery } from '@tanstack/vue-query'
import { motion } from 'motion-v'
import { isAxiosError } from 'axios'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { getProduct } from '@/api/products'
import ProductImage from '@/components/products/ProductImage.vue'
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
  { label: '全部商品', to: '/products' },
  ...(product.value
    ? [
        { label: categoryName(product.value.category), to: categoryRoute(product.value.category) },
        { label: name.value },
      ]
    : []),
])
const incoming = computed(() =>
  detailPhoto.value?.product.id === Number(props.id) ? detailPhoto.value : null,
)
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
  { label: '商品规格', value: 'specs', slot: 'specs' },
  { label: '配送与售后', value: 'service', slot: 'service' },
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
      <motion.div
        v-if="incoming"
        class="product-stage detail-placeholder"
        :layout-id="incoming.photoKey"
        :transition="{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }"
      >
        <ProductImage :src="incoming.product.thumbnail" alt="" width="480" height="480" />
      </motion.div>
      <USkeleton v-else class="aspect-[1.16] rounded-none" />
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
              :photo-key="incoming?.photoKey"
              :images="product.images"
              :thumbnail="product.thumbnail"
            />
          </div>

          <div class="detail-notes">
            <UAccordion
              type="multiple"
              :items="[...panels]"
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
            <span class="store-note">人民币演示价格</span>
            <span
              v-if="product.discountPercentage && product.discountPercentage > 0"
              class="buy-discount"
              title="目录标注的折扣比例。演示结算按商品标价换算。"
              >目录折扣 {{ product.discountPercentage }}%</span
            >
          </div>
          <div class="buy-actions">
            <p class="buy-stock caption" role="status">
              <span
                class="stock-mark"
                :class="{
                  'is-out': !product.stock,
                  'is-low': product.availabilityStatus === 'Low Stock',
                }"
                >{{
                  product.stock && product.availabilityStatus !== 'Low Stock'
                    ? '库存 ' + product.stock + ' 件'
                    : stockLabel(product.stock, product.availabilityStatus)
                }}</span
              >
              <span v-if="product.stock && product.availabilityStatus === 'Low Stock'">
                · 剩余 {{ product.stock }} 件
              </span>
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
                class="button-action inline-add"
                icon="i-lucide-shopping-bag"
                :disabled="!available"
                @click="addToCart"
                >加入购物袋</UButton
              >
              <FavoriteButton :product="product" class="buy-favorite" />
            </div>
            <button v-if="inCart" type="button" class="text-link" @click="bagOpen = true">
              查看购物袋 <UIcon name="i-lucide-arrow-right" />
            </button>
          </div>
          <p class="product-description">{{ productDescription(product) }}</p>
          <p class="buy-shipping">
            <UIcon name="i-lucide-truck" /> {{ serviceLabel(product.shippingInformation) }}
          </p>
        </aside>
      </div>

      <section class="related-section" aria-labelledby="related-heading">
        <div class="related-head">
          <h2 id="related-heading" class="section-title">同类推荐</h2>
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
          class="button-action"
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
  margin-bottom: 15px;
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
.detail-breadcrumb :deep(a),
.detail-breadcrumb :deep(li span) {
  font-size: 12px;
}
.detail-breadcrumb :deep(li:last-child span) {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  align-items: start;
  gap: clamp(28px, 4.6vw, 67px);
}
.detail-main {
  min-width: 0;
}
.detail-placeholder {
  aspect-ratio: 1.16;
  display: grid;
  place-items: center;
}
.detail-placeholder img {
  width: 94%;
  height: 94%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.buy-panel {
  position: sticky;
  top: calc(var(--header-height) + 1.25rem);
  padding-block: 9px 0;
  min-width: 0;
}
.buy-category {
  color: var(--ui-text-muted);
  font-weight: 670;
  font-size: 13px;
  line-height: 16px;
  margin-bottom: 9px;
}
h1 {
  font-size: clamp(2.05rem, 3.35vw, 3.25rem);
  line-height: 1.1;
  font-weight: 760;
  letter-spacing: -0.057em;
  overflow-wrap: anywhere;
  text-wrap: balance;
  max-width: 12em;
}
.buy-review,
.buy-price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.55rem 0.75rem;
}
.buy-review {
  font-size: 13px;
  color: var(--ui-text-muted);
  margin-top: 14px;
}
.buy-review a {
  text-underline-offset: 0.22rem;
  text-decoration: underline;
}
.buy-price {
  margin-top: 18px;
}
.buy-price strong {
  font-weight: 760;
  font-size: clamp(1.9rem, 2.99vw, 3.25rem);
  line-height: 1.15;
  letter-spacing: -0.042em;
}
.buy-price .store-note,
.buy-discount {
  font-size: 12px;
  color: var(--ui-text-muted);
}
.buy-actions {
  margin-block: 15px 0;
  display: grid;
  gap: 10px;
}
.buy-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}
.buy-controls :deep(input) {
  min-height: 49px;
  border-radius: 0;
}
.inline-add {
  flex: 1;
  min-height: 49px;
  gap: 7px;
  font-size: 14px;
  white-space: nowrap;
}
.inline-add :deep([data-slot='leadingIcon']) {
  width: 1rem;
  height: 1rem;
}
.buy-favorite {
  width: 49px;
  height: 49px;
}
.product-description {
  border-top: 1px solid var(--color-rule);
  color: var(--ui-text-muted);
  line-height: 1.65;
  font-size: 15px;
  margin-top: 23px;
  padding-block: 16px 9px;
}
.buy-shipping {
  color: var(--ui-text-muted);
  display: flex;
  gap: 8px;
  align-items: center;
  padding-top: 8px;
  font-size: 13px;
}
.detail-notes {
  margin-top: 28px;
  border-top: 1px solid var(--color-rule);
}
.detail-accordion-trigger {
  min-height: 49px;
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
  color: var(--ui-text-muted);
  font-size: 0.75rem;
  padding: 0.35rem 0.65rem;
}
.reviews {
  padding-block: 1.5rem 0;
  margin-top: 1.25rem;
}
.review-list {
  margin-top: 1rem;
  border-top: 1px solid var(--color-rule);
}
.review {
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--color-rule);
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
  color: var(--ui-text-muted);
}
.related-section {
  border-top: 1px solid var(--color-rule);
  margin-top: var(--spacing-section);
  padding-block: 1.6rem 1rem;
}
.related-head {
  display: flex;
  justify-content: space-between;
  align-items: end;
  margin-bottom: 1rem;
  gap: 0.6rem;
}
.mobile-buy {
  display: none;
}
@media (max-width: 767px) {
  .detail-page {
    padding-bottom: 0;
  }
  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }
  .detail-main {
    display: contents;
  }
  .buy-panel {
    position: static;
    order: 1;
  }
  .detail-notes {
    order: 2;
  }
  .detail-breadcrumb :deep(ol),
  .detail-breadcrumb :deep(li) {
    gap: 0.32rem;
  }
  .inline-add {
    display: none;
  }
  .mobile-buy {
    display: grid;
    grid-template-columns: auto minmax(9rem, 1fr);
    align-items: center;
    gap: 1.2rem;
    position: sticky;
    bottom: 0;
    z-index: 15;
    margin-inline: calc(-1 * var(--spacing-gutter));
    padding: 0.55rem var(--spacing-gutter) max(0.55rem, env(safe-area-inset-bottom));
    background: var(--color-paper);
    border-top: 1px solid var(--color-rule);
  }
  .mobile-buy span,
  .mobile-buy strong {
    display: block;
  }
  .mobile-buy strong {
    font-size: 1.15rem;
    font-weight: 740;
  }
}
</style>
