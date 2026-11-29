<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UBadge from '@nuxt/ui/components/Badge.vue'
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

const props = defineProps<{ product: ProductSummary }>()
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
  <article class="product-card group min-w-0">
    <div ref="picture" class="product-stage card-stage" :data-category="product.category">
      <RouterLink :to="productLink" :aria-label="name" tabindex="-1" class="absolute inset-0">
        <motion.div
          class="card-photo product-stage"
          :data-category="product.category"
          :layout-id="photoKey"
          :transition="{ layout: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }"
        >
          <ProductImage :src="product.thumbnail" alt="" width="320" height="320" loading="lazy" />
        </motion.div>
      </RouterLink>
      <UBadge
        v-if="product.discountPercentage && product.discountPercentage > 0"
        color="neutral"
        variant="soft"
        size="sm"
        class="absolute start-2.5 top-2.5 rounded-md bg-white/85 text-toned max-sm:start-1.5 max-sm:top-1.5 max-sm:text-[0.66rem]"
        title="目录标注的折扣比例"
      >
        折扣 {{ product.discountPercentage }}%
      </UBadge>
      <FavoriteButton
        :product="product"
        class="absolute end-2.5 top-2.5 max-sm:end-1.5 max-sm:top-1.5 max-sm:size-9"
      />
      <div class="card-actions absolute inset-x-2.5 bottom-2.5 flex justify-end gap-1.5">
        <UButton
          color="neutral"
          variant="solid"
          size="md"
          icon="i-lucide-eye"
          :aria-label="'快速预览 ' + name"
          title="快速预览"
          class="min-h-10 rounded-full bg-elevated text-highlighted shadow-sm hover:bg-muted max-sm:size-9 max-sm:min-h-0 max-sm:justify-center max-sm:p-0"
          @click="preview = { product, photoKey }"
        >
          <span class="max-sm:hidden">快速预览</span>
        </UButton>
        <UButton
          :icon="available ? 'i-lucide-shopping-bag' : 'i-lucide-minus'"
          size="md"
          class="size-10 justify-center rounded-full shadow-sm max-sm:size-9"
          :disabled="!available"
          :aria-label="addLabel + ' ' + name"
          :title="addLabel"
          @click="add(product, 1, picture)"
        />
      </div>
    </div>
    <div class="card-copy grid gap-1 px-0.5 pt-3">
      <div class="flex min-w-0 items-center justify-between gap-2 text-xs text-muted">
        <span class="truncate"
          >{{ categoryName(product.category)
          }}<template v-if="product.brand"> · {{ product.brand }}</template></span
        >
        <span class="rating-mark money" :aria-label="'评分 ' + product.rating + '，满分 5 分'">
          <UIcon name="i-lucide-star" /> {{ product.rating.toFixed(1) }}
        </span>
      </div>
      <h3>
        <RouterLink
          class="line-clamp-2 text-[clamp(0.91rem,1.15vw,1.08rem)] leading-snug font-semibold wrap-anywhere hover:text-primary hover:underline hover:underline-offset-4"
          :to="productLink"
        >
          {{ name }}
        </RouterLink>
      </h3>
      <div class="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <strong class="money text-[clamp(1rem,1.35vw,1.23rem)] font-bold text-primary">{{
          formatPrice(product.price)
        }}</strong>
        <span
          class="stock-mark text-xs text-muted"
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
.card-stage {
  position: relative;
  isolation: isolate;
  border-radius: 0.8rem;
  overflow: hidden;
  aspect-ratio: 1.13;
}

.card-photo {
  display: grid;
  place-items: center;
  height: 100%;
}

.card-photo img {
  width: 83%;
  height: 83%;
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: scale 420ms var(--ease-out);
}

.card-stage:hover img {
  scale: 1.045;
}

@media (hover: hover) and (min-width: 768px) {
  .card-actions {
    translate: 0 5px;
    opacity: 0;
    pointer-events: none;
    transition:
      opacity 160ms,
      translate 240ms var(--ease-out);
  }

  .product-card:is(:hover, :focus-within) .card-actions {
    translate: 0 0;
    opacity: 1;
    pointer-events: auto;
  }
}

@media (max-width: 540px) {
  .card-stage {
    aspect-ratio: 1;
  }
}
</style>
