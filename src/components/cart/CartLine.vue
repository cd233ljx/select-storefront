<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { motion } from 'motion-v'
import { bagOpen } from '@/composables/useShopping'
import { useCartStore, type CartItem } from '@/stores/cart'
import { formatFen, usdCentsToFen } from '@/utils/currency'
import { productName } from '@/utils/productLocale'
import { computed } from 'vue'
import QuantitySelector from '@/components/products/QuantitySelector.vue'
import ProductImage from '@/components/products/ProductImage.vue'

const props = defineProps<{ item: CartItem }>()
const emit = defineEmits<{ remove: [event: MouseEvent] }>()
const cart = useCartStore()
const name = computed(() => productName(props.item))
const fen = computed(() => usdCentsToFen(props.item.usdCents))
const present = computed(() => cart.items.some(({ id }) => id === props.item.id))
</script>

<template>
  <motion.li
    class="bag-line"
    :data-line-id="item.id"
    :inert="!present"
    layout="position"
    :initial="{ opacity: 0, y: 6 }"
    :animate="{ opacity: 1, y: 0 }"
    :exit="{ opacity: 0, x: 16 }"
    :transition="{ layout: { type: 'spring', stiffness: 420, damping: 38 }, duration: 0.21 }"
  >
    <RouterLink
      :to="{ name: 'product', params: { id: item.id } }"
      :aria-label="name"
      class="line-photo"
      @click="bagOpen = false"
    >
      <ProductImage :src="item.thumbnail" alt="" width="96" height="96" loading="lazy" />
    </RouterLink>
    <div class="line-info">
      <RouterLink
        :to="{ name: 'product', params: { id: item.id } }"
        class="line-name"
        @click="bagOpen = false"
        >{{ name }}</RouterLink
      >
      <p class="caption money">{{ formatFen(fen) }} / 件</p>
      <QuantitySelector
        :quantity="item.quantity"
        :max="item.stock"
        :label="name + ' 的数量'"
        @change="cart.setQuantity(item.id, $event)"
      />
    </div>
    <div class="line-end">
      <strong class="money">{{ formatFen(fen * item.quantity) }}</strong>
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        icon="i-lucide-trash-2"
        class="size-10 justify-center rounded-full text-muted hover:text-primary"
        data-line-remove
        :aria-label="'移除 ' + name"
        @click="emit('remove', $event)"
      />
    </div>
  </motion.li>
</template>

<style scoped>
.bag-line {
  display: grid;
  grid-template-columns: clamp(4rem, 11vw, 6.5rem) minmax(0, 1fr) auto;
  gap: clamp(0.58rem, 1.7vw, 1.2rem);
  padding-block: 1rem;
  border-bottom: 1px solid var(--color-rule);
  align-items: center;
  width: 100%;
}
.line-photo {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  background: var(--stage);
  border-radius: 0.55rem;
}
.line-photo img {
  width: 84%;
  height: 84%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.line-info {
  display: grid;
  justify-items: start;
  align-content: center;
  gap: 0.44rem;
}
.line-name {
  font-size: 0.95rem;
  font-weight: 670;
  overflow-wrap: anywhere;
}
.line-name:hover {
  color: var(--ui-primary);
  text-decoration: underline;
  text-underline-offset: 0.22em;
}
.line-end {
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: end;
  gap: 0.3rem;
  color: var(--ui-primary);
}
.line-end strong {
  font-size: clamp(0.83rem, 1.4vw, 1.12rem);
  font-weight: 730;
  white-space: nowrap;
}
@media (max-width: 500px) {
  .bag-line {
    grid-template-columns: clamp(3.75rem, 17vw, 5rem) minmax(0, 1fr) auto;
  }
  .line-name {
    font-size: 0.83rem;
  }
  .line-info :deep(.quantity-selector) {
    width: 6.1rem;
  }
}
</style>
