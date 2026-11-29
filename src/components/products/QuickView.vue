<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import UModal from '@nuxt/ui/components/Modal.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { animate, useReducedMotion } from 'motion-v'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { preview, useShopping } from '@/composables/useShopping'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import { productName, stockLabel } from '@/utils/productLocale'
import QuantitySelector from './QuantitySelector.vue'
import FavoriteButton from './FavoriteButton.vue'
import ProductImage from './ProductImage.vue'

const { remaining, add } = useShopping()
const qty = ref(1)
const picture = useTemplateRef('picture')
const reduced = useReducedMotion()
const product = computed(() => preview.value?.product)
const left = computed(() => (product.value ? remaining(product.value) : 0))

watch(preview, () => (qty.value = 1))
watch(left, (n) => (qty.value = Math.max(1, Math.min(qty.value, n))))
watch(
  picture,
  (element) => {
    const from = preview.value?.origin
    if (!element || !from || reduced.value) return
    const to = element.getBoundingClientRect()
    const x = (from.left + from.width / 2 - to.left - to.width / 2) * 0.2
    const y = (from.top + from.height / 2 - to.top - to.height / 2) * 0.2
    animate(
      element,
      {
        scale: [Math.max(0.68, Math.min(0.95, from.width / (to.width || 1))), 1],
        x: [Math.max(-96, Math.min(96, x)), 0],
        y: [Math.max(-72, Math.min(72, y)), 0],
        opacity: [0.48, 1],
      },
      { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
    )
  },
  { flush: 'post' },
)
const focusEvents = useDialogFocus(() => !!preview.value)
</script>

<template>
  <UModal
    :content="focusEvents"
    :open="!!preview"
    title="快速预览"
    :ui="{ content: 'sm:max-w-3xl', header: 'panel-header', title: 'panel-title' }"
    @update:open="
      (value) => {
        if (!value) preview = null
      }
    "
  >
    <template #body>
      <div v-if="product" class="quick-grid">
        <div ref="picture" class="product-stage quick-photo" :data-category="product.category">
          <ProductImage
            :src="product.thumbnail"
            :alt="productName(product)"
            width="350"
            height="350"
          />
        </div>
        <div class="quick-info">
          <p class="caption">
            {{ categoryName(product.category)
            }}<template v-if="product.brand"> · {{ product.brand }}</template>
          </p>
          <h2>{{ productName(product) }}</h2>
          <div class="quick-price">
            <strong class="money">{{ formatPrice(product.price) }}</strong>
            <span class="rating-mark caption" aria-label="商品评分"
              ><UIcon name="i-lucide-star" />{{ product.rating.toFixed(1) }} / 5</span
            >
          </div>
          <p class="caption" role="status">
            {{ stockLabel(product.stock, product.availabilityStatus)
            }}<template v-if="product.stock"> · 可加购 {{ left }} 件</template>
          </p>
          <div class="flex items-center gap-2">
            <QuantitySelector :quantity="qty" :max="left" label="购买数量" @change="qty = $event" />
            <FavoriteButton :product="product" />
          </div>
          <UButton
            size="lg"
            block
            class="button-pill"
            :disabled="!left"
            icon="i-lucide-shopping-bag"
            @click="add(product, qty, picture)"
            >加入购物袋</UButton
          >
          <RouterLink class="text-link" :to="{ name: 'product', params: { id: product.id } }">
            查看完整详情 <UIcon name="i-lucide-arrow-up-right" />
          </RouterLink>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.quick-grid {
  display: grid;
  grid-template-columns: 1.03fr 0.97fr;
  gap: clamp(1rem, 3vw, 2.1rem);
  align-items: center;
}
.quick-photo {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: 0.73rem;
}
.quick-photo img {
  object-fit: contain;
  width: 85%;
  height: 85%;
  mix-blend-mode: multiply;
}
.quick-info {
  min-width: 0;
  display: grid;
  gap: 0.7rem;
  align-content: center;
}
.quick-info h2 {
  font-size: clamp(1.35rem, 3vw, 2rem);
  line-height: 1.28;
  font-weight: 690;
  overflow-wrap: anywhere;
}
.quick-price {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.quick-price strong {
  color: var(--ui-primary);
  font-size: 1.55rem;
  font-weight: 750;
}
@media (max-width: 600px) {
  .quick-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .quick-photo {
    aspect-ratio: 1.55;
    max-height: 31dvh;
  }
}
</style>
