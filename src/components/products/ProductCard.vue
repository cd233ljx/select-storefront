<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { computed, useTemplateRef } from 'vue'
import type { ProductSummary } from '@/api/products'
import { preview, useShopping } from '@/composables/useShopping'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import { productName, stockLabel } from '@/utils/productLocale'
import FavoriteButton from './FavoriteButton.vue'
import ProductImage from './ProductImage.vue'

const props = defineProps<{ product: ProductSummary }>()
const picture = useTemplateRef('picture')
const { remaining, add } = useShopping()
const available = computed(() => remaining(props.product))
const name = computed(() => productName(props.product))
const productLink = computed(() => ({ name: 'product', params: { id: props.product.id } }))
</script>

<template>
  <article class="product-card">
    <div ref="picture" class="product-stage card-stage" :data-category="product.category">
      <RouterLink :to="productLink" :aria-label="name" tabindex="-1" class="stage-link">
        <ProductImage :src="product.thumbnail" alt="" width="320" height="320" loading="lazy" />
      </RouterLink>
      <span v-if="product.discountPercentage && product.discountPercentage > 0" class="discount">
        折扣 {{ product.discountPercentage }}%
      </span>
      <FavoriteButton :product="product" class="card-heart" />
      <div class="card-actions">
        <button
          type="button"
          class="quick-action"
          :aria-label="'快速预览 ' + name"
          title="快速预览"
          @click="preview = { product, origin: picture?.getBoundingClientRect() }"
        >
          <UIcon name="i-lucide-eye" /> <span>快速预览</span>
        </button>
        <button
          type="button"
          class="add-action"
          :disabled="!available"
          :aria-label="
            (available ? '加入购物袋 ' : product.stock ? '已达库存上限 ' : '已售罄 ') + name
          "
          :title="available ? '加入购物袋' : product.stock ? '已达库存上限' : '已售罄'"
          @click="add(product, 1, picture)"
        >
          <UIcon :name="available ? 'i-lucide-shopping-bag' : 'i-lucide-minus'" />
        </button>
      </div>
    </div>
    <div class="card-copy">
      <div class="card-meta">
        <span class="card-category"
          >{{ categoryName(product.category)
          }}<template v-if="product.brand"> · {{ product.brand }}</template></span
        >
        <span class="rating-mark" :aria-label="'评分 ' + product.rating + '，满分 5 分'">
          <UIcon name="i-lucide-star" /> {{ product.rating.toFixed(1) }}
        </span>
      </div>
      <h3>
        <RouterLink class="product-name" :to="productLink">{{ name }}</RouterLink>
      </h3>
      <div class="card-price">
        <strong class="money">{{ formatPrice(product.price) }}</strong>
        <span
          class="stock-mark"
          :class="{
            'is-out': !product.stock,
            'is-low': product.availabilityStatus === 'Low Stock',
          }"
        >
          {{ stockLabel(product.stock, product.availabilityStatus) }}
        </span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  min-width: 0;
  height: 100%;
}
.card-stage {
  position: relative;
  isolation: isolate;
  border-radius: 0.75rem;
  overflow: hidden;
  aspect-ratio: 1.13;
}
.stage-link {
  display: grid;
  position: absolute;
  inset: 0;
  place-items: center;
}
.stage-link img {
  width: 79%;
  height: 79%;
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: transform 540ms var(--ease-out);
}
.product-card:hover .stage-link img {
  transform: scale(1.075);
}
.card-heart {
  position: absolute;
  right: 0.62rem;
  top: 0.62rem;
}
.discount {
  position: absolute;
  top: 0.78rem;
  left: 0.68rem;
  padding: 0.28rem 0.56rem;
  background: #fff8f2;
  color: #822f42;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 680;
  line-height: 1.15;
}
.card-actions {
  position: absolute;
  inset: auto 0.68rem 0.68rem;
  display: flex;
  justify-content: end;
  gap: 0.4rem;
  transform: translateY(6px);
  opacity: 0;
  transition:
    opacity 230ms,
    transform 310ms var(--ease-out);
  pointer-events: none;
}
.card-actions button {
  pointer-events: none;
}
.product-card:hover .card-actions,
.product-card:focus-within .card-actions {
  transform: none;
  opacity: 1;
}
.product-card:hover .card-actions button,
.product-card:focus-within .card-actions button {
  pointer-events: auto;
}
.quick-action,
.add-action {
  border-radius: 999px;
  height: 2.45rem;
  background: #fffdf9;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  box-shadow: 0 3px 9px #37252b1a;
  transition:
    background 200ms,
    transform 180ms;
  font-size: 0.83rem;
}
.quick-action {
  padding-inline: 0.8rem;
  color: var(--color-ink);
}
.add-action {
  width: 2.45rem;
  background: var(--ui-primary);
  color: white;
  font-size: 1rem;
}
.quick-action:hover {
  background: var(--soft-wine);
}
.add-action:hover:not(:disabled) {
  background: #5c202d;
}
.add-action:disabled {
  background: #e1d9d2;
  color: #70635d;
}
.quick-action:active,
.add-action:active:not(:disabled) {
  transform: scale(0.92);
}
.card-copy {
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
  padding: 0.75rem 0.12rem 0.25rem;
}
.card-meta,
.card-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.card-meta,
.stock-mark {
  color: var(--ui-text-muted);
  font-size: 0.73rem;
}
.card-category {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rating-mark {
  font-variant-numeric: tabular-nums;
}
.product-name {
  font-weight: 650;
  font-size: clamp(0.87rem, 1.15vw, 1.07rem);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.product-name:hover {
  color: var(--ui-primary);
  text-decoration: underline;
  text-underline-offset: 0.23em;
}
.card-price {
  align-items: baseline;
  gap: 0.2rem;
  flex-wrap: wrap;
}
.card-price strong {
  color: var(--ui-primary);
  font-size: clamp(0.94rem, 1.28vw, 1.17rem);
  font-weight: 735;
}
@media (hover: none), (max-width: 767px) {
  .card-actions {
    transform: none;
    opacity: 1;
  }
  .card-actions button {
    pointer-events: auto;
  }
}
@media (max-width: 540px) {
  .card-stage {
    aspect-ratio: 0.99;
  }
  .card-stage img {
    width: 75%;
    height: 76%;
  }
  .card-heart {
    top: 0.43rem;
    right: 0.43rem;
    width: 2.25rem;
    height: 2.25rem;
  }
  .discount {
    left: 0.37rem;
    top: 0.55rem;
    font-size: 0.62rem;
    padding-inline: 0.34rem;
  }
  .card-actions {
    inset: auto 0.43rem 0.43rem;
  }
  .quick-action,
  .add-action {
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    font-size: 0.93rem;
  }
  .quick-action span:not([class*='iconify']) {
    display: none;
  }
  .card-copy {
    gap: 0.27rem;
  }
  .card-price .stock-mark {
    font-size: 0.66rem;
  }
}
</style>
