<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { computed, ref } from 'vue'
import type { ProductSummary } from '@/api/products'
import { preview, useShopping } from '@/composables/useShopping'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import FavoriteButton from './FavoriteButton.vue'
import ProductImage from './ProductImage.vue'

const props = defineProps<{ product: ProductSummary }>()
const picture = ref<HTMLElement>()
const { remaining, add } = useShopping()
const available = computed(() => remaining(props.product))
</script>
<template>
  <article class="product-card group relative">
    <div ref="picture" class="product-image">
      <ProductImage
        :src="product.thumbnail"
        :alt="product.title"
        width="300"
        height="300"
        loading="lazy"
      />
    </div>
    <FavoriteButton :product="product" class="card-heart" />
    <div class="card-actions">
      <button type="button" :aria-label="'快速预览 ' + product.title" @click="preview = product">
        <UIcon name="i-lucide-eye" />
        <span>快速预览</span>
      </button>
      <button
        type="button"
        :disabled="!available"
        :aria-label="available ? '加购 ' + product.title : undefined"
        @click="add(product, 1, picture)"
      >
        <UIcon name="i-lucide-shopping-bag" />
        <span>{{ available ? '加购' : product.stock ? '已达上限' : '已售罄' }}</span>
      </button>
    </div>
    <div class="card-meta">
      <span>{{ categoryName(product.category) }}</span>
      <span>
        <UIcon name="i-lucide-star" />
        {{ product.rating.toFixed(1) }}
      </span>
    </div>
    <h3>
      <RouterLink
        class="after:absolute after:inset-0"
        :to="{ name: 'product', params: { id: product.id } }"
      >
        {{ product.title }}
      </RouterLink>
    </h3>
    <p class="card-price">{{ formatPrice(product.price) }}</p>
  </article>
</template>
