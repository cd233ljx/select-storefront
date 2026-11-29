<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { motion } from 'motion-v'
import { computed, useId, useTemplateRef } from 'vue'
import type { ProductSummary } from '@/api/products'
import { preview, useShopping } from '@/composables/useShopping'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import { productName, stockLabel } from '@/utils/productLocale'
import FavoriteButton from './FavoriteButton.vue'
import ProductImage from './ProductImage.vue'

const props = defineProps<{ product: ProductSummary; featured?: boolean }>()
const picture = useTemplateRef('picture')
const photoKey = useId()
const { remaining, add } = useShopping()
const available = computed(() => remaining(props.product))
const name = computed(() => productName(props.product))
const productLink = computed(() => ({ name: 'product', params: { id: props.product.id } }))
const addLabel = computed(() =>
  available.value ? '加入购物袋' : props.product.stock ? '已达库存上限' : '已售罄',
)
</script>

<template>
  <article class="product-card min-w-0" :class="{ 'is-featured': featured }">
    <div ref="picture" class="card-stage product-stage">
      <RouterLink :to="productLink" :aria-label="name" tabindex="-1" class="absolute inset-0">
        <motion.div
          class="card-photo product-stage"
          :layout-id="photoKey"
          :transition="{ layout: { duration: 0.36, ease: [0.22, 1, 0.36, 1] } }"
        >
          <ProductImage :src="product.thumbnail" alt="" width="320" height="320" loading="lazy" />
        </motion.div>
      </RouterLink>
      <span
        v-if="(product.discountPercentage ?? 0) >= 10"
        class="card-discount"
        title="目录标注的折扣比例"
        >目录折扣 {{ product.discountPercentage }}%</span
      >
      <FavoriteButton :product="product" class="card-favorite" />
      <div class="card-actions">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-shopping-bag"
          :disabled="!available"
          :aria-label="addLabel + ' ' + name"
          :title="addLabel"
          class="card-action card-add"
          @click="add(product, 1, picture)"
        />
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-scan-line"
          :aria-label="'快速预览 ' + name"
          title="快速预览"
          class="card-action"
          @click="preview = { product, photoKey }"
        />
      </div>
    </div>
    <div class="card-copy">
      <div class="card-meta">
        <span class="truncate">{{ product.brand || categoryName(product.category) }}</span>
        <span class="rating-mark money" :aria-label="'评分 ' + product.rating + '，满分 5 分'">
          <UIcon name="i-lucide-star" /> {{ product.rating.toFixed(1) }}
        </span>
      </div>
      <h3>
        <RouterLink class="line-clamp-2" :to="productLink">{{ name }}</RouterLink>
      </h3>
      <div class="card-price">
        <strong class="money">{{ formatPrice(product.price) }}</strong>
        <span
          v-if="!product.stock || product.availabilityStatus === 'Low Stock'"
          class="stock-mark"
          :class="product.stock ? 'is-low' : 'is-out'"
          >{{ stockLabel(product.stock, product.availabilityStatus) }}</span
        >
      </div>
    </div>
  </article>
</template>

<style scoped>
.card-stage {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  aspect-ratio: 1.12;
}
.card-photo {
  position: relative;
  height: 100%;
}
.card-photo img {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 88%;
  height: 88%;
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: scale 340ms var(--ease-out);
}
.card-stage:hover img {
  scale: 1.04;
}
.card-discount {
  position: absolute;
  top: 12px;
  left: 12px;
  font-size: 12px;
  font-weight: 650;
  color: var(--ui-text-muted);
  pointer-events: none;
}
.card-favorite,
.card-actions {
  position: absolute;
  right: 9px;
}
.card-favorite {
  top: 9px;
  width: 36px;
  height: 36px;
}
.card-actions {
  bottom: 9px;
  display: flex;
  gap: 5px;
}
.card-action {
  width: 36px;
  height: 36px;
  padding: 0;
  justify-content: center;
  background: var(--color-paper);
  border-radius: 0;
}
.card-add:not(:disabled):hover {
  background: var(--color-accent);
}
@media (hover: hover) {
  .card-add {
    opacity: 0;
    translate: 4px 0;
    pointer-events: none;
    transition:
      opacity 150ms,
      translate 180ms var(--ease-out);
  }
  .product-card:is(:hover, :focus-within) .card-add {
    opacity: 1;
    translate: 0;
    pointer-events: auto;
  }
}
.card-copy {
  display: grid;
  gap: 3px;
  padding-top: 10px;
}
.card-meta,
.card-price {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.4rem;
}
.card-meta,
.card-price .stock-mark {
  color: var(--ui-text-muted);
  font-size: 12px;
}
.card-meta .rating-mark {
  align-self: center;
}
.card-copy h3 {
  font-size: clamp(0.86rem, 1.11vw, 1rem);
  font-weight: 670;
  line-height: 1.38;
  overflow-wrap: anywhere;
}
.card-copy h3 a:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.card-price {
  flex-wrap: wrap;
}
.card-price strong {
  font-size: clamp(1rem, 1.25vw, 1.22rem);
  font-weight: 760;
  letter-spacing: -0.028em;
  white-space: nowrap;
}
.is-featured .card-stage {
  aspect-ratio: 1.86;
}
.is-featured .card-photo img {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 97%;
  height: 97%;
}
.is-featured .card-copy {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  column-gap: 7px;
}
.is-featured .card-meta {
  grid-column: 1 / -1;
}
.is-featured .card-copy h3 {
  font-size: 0.875rem;
}
.is-featured .card-price strong {
  font-size: 1rem;
}
@media (max-width: 767px) {
  .is-featured .card-copy {
    grid-template-columns: 1fr;
  }
}
</style>
