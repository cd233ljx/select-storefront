<script setup lang="ts">
import UModal from '@nuxt/ui/components/Modal.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { useQueryClient } from '@tanstack/vue-query'
import { motion, useReducedMotion } from 'motion-v'
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue'
import type { NavigationFailure } from 'vue-router'
import { getProduct } from '@/api/products'
import { useDialogFocus } from '@/composables/useDialogFocus'
import { detailPhoto, preview, useShopping } from '@/composables/useShopping'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import { productName, stockLabel } from '@/utils/productLocale'
import QuantitySelector from './QuantitySelector.vue'
import FavoriteButton from './FavoriteButton.vue'
import ProductImage from './ProductImage.vue'

const { remaining, add } = useShopping()
const queryClient = useQueryClient()
const reduced = useReducedMotion()
const qty = ref(1)
const picture = useTemplateRef('picture')
const shown = shallowRef<typeof preview.value>(null)
const product = computed(() => shown.value?.product)
const left = computed(() => (product.value ? remaining(product.value) : 0))

watch(
  preview,
  (item) => {
    if (!item) return
    shown.value = item
    qty.value = 1
    const id = String(item.product.id)
    void queryClient.prefetchQuery({
      queryKey: ['product', id],
      queryFn: ({ signal }) => getProduct(id, signal),
    })
  },
  { flush: 'sync' },
)
watch(left, (n) => (qty.value = Math.max(1, Math.min(qty.value, n))))
const focusEvents = useDialogFocus(() => !!preview.value)

function finishClose() {
  if (!preview.value) shown.value = null
}

async function viewDetails(
  event: MouseEvent,
  navigate: (event?: MouseEvent) => Promise<void | NavigationFailure>,
) {
  const item = preview.value
  if (
    !item ||
    reduced.value ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    await navigate(event)
    return
  }
  const handoff = { product: item.product, photoKey: item.photoKey }
  detailPhoto.value = handoff
  try {
    if (await navigate(event)) {
      if (detailPhoto.value === handoff) detailPhoto.value = null
    }
  } catch (error) {
    if (detailPhoto.value === handoff) detailPhoto.value = null
    throw error
  }
}
</script>

<template>
  <UModal
    :content="focusEvents"
    :open="!!preview"
    title="快速预览"
    :ui="{ content: 'quick-dialog sm:max-w-[51rem] sm:rounded-none', body: 'p-5 sm:p-6' }"
    @after:leave="finishClose"
    @update:open="
      (value) => {
        if (!value) preview = null
      }
    "
  >
    <template #body>
      <div v-if="product" class="quick-grid">
        <div ref="picture">
          <motion.div
            class="product-stage quick-photo"
            :layout-id="shown?.photoKey"
            :transition="{ layout: { duration: 0.43, ease: [0.22, 1, 0.36, 1] } }"
          >
            <ProductImage
              :src="product.thumbnail"
              :alt="productName(product)"
              width="350"
              height="350"
            />
          </motion.div>
        </div>
        <div class="quick-info">
          <p class="caption">{{ product.brand || categoryName(product.category) }}</p>
          <h2>{{ productName(product) }}</h2>
          <div class="quick-price">
            <strong class="money">{{ formatPrice(product.price) }}</strong>
            <span class="rating-mark caption" aria-label="商品评分">
              <UIcon name="i-lucide-star" />{{ product.rating.toFixed(1) }} / 5
            </span>
          </div>
          <p class="caption" role="status">
            {{ stockLabel(product.stock, product.availabilityStatus)
            }}<template v-if="product.stock"> · 可加购 {{ left }} 件 </template>
          </p>
          <div class="quick-actions">
            <QuantitySelector :quantity="qty" :max="left" label="购买数量" @change="qty = $event" />
            <UButton
              class="button-action"
              :disabled="!left"
              icon="i-lucide-shopping-bag"
              @click="add(product, qty, picture)"
              >加入购物袋</UButton
            >
            <FavoriteButton :product="product" />
          </div>
          <RouterLink
            v-slot="{ href, navigate }"
            :to="{ name: 'product', params: { id: product.id } }"
            custom
          >
            <a :href="href" class="text-link" @click="viewDetails($event, navigate)">
              查看完整详情 <UIcon name="i-lucide-arrow-up-right" />
            </a>
          </RouterLink>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style>
.quick-dialog[data-state='open'] {
  animation: quick-dialog-in 185ms ease-out both;
}
.quick-dialog[data-state='closed'] {
  animation: quick-dialog-out 260ms ease-out both;
  pointer-events: none;
}
@keyframes quick-dialog-in {
  from {
    opacity: 0;
  }
}
@keyframes quick-dialog-out {
  to {
    opacity: 0;
  }
}
</style>

<style scoped>
.quick-grid {
  display: grid;
  grid-template-columns: 1.04fr 0.96fr;
  gap: clamp(1rem, 2.9vw, 2rem);
  align-items: center;
}
.quick-photo {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
}
.quick-photo img {
  object-fit: contain;
  width: 87%;
  height: 87%;
  mix-blend-mode: multiply;
}
.quick-info {
  min-width: 0;
  display: grid;
  gap: 0.75rem;
  align-content: center;
}
.quick-info h2 {
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  line-height: 1.09;
  letter-spacing: -0.047em;
  font-weight: 750;
  overflow-wrap: anywhere;
  text-wrap: balance;
}
.quick-price {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.quick-price strong {
  font-size: 1.85rem;
  font-weight: 760;
  letter-spacing: -0.03em;
}
.quick-actions {
  display: flex;
  align-items: center;
  gap: 7px;
}
.quick-actions .button-action {
  flex: 1;
}
.quick-info > .text-link {
  justify-self: start;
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
