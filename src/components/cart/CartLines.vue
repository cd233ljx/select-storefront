<script setup lang="ts">
import { measureLeavingItem } from '@/utils/listMotion'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { useCartStore } from '@/stores/cart'
import { formatCents } from '@/utils/currency'
import QuantitySelector from '@/components/products/QuantitySelector.vue'
import ProductImage from '@/components/products/ProductImage.vue'
import { bagOpen } from '@/composables/useShopping'
const cart = useCartStore()
</script>
<template>
  <TransitionGroup name="reflow" tag="ul" class="cart-lines" @before-leave="measureLeavingItem">
    <li v-for="item in cart.items" :key="item.id" class="bag-line">
      <RouterLink
        :to="{ name: 'product', params: { id: item.id } }"
        :aria-label="item.title"
        @click="bagOpen = false"
      >
        <ProductImage :src="item.thumbnail" alt="" width="96" height="96" loading="lazy" />
      </RouterLink>
      <div>
        <RouterLink
          :to="{ name: 'product', params: { id: item.id } }"
          class="font-semibold"
          @click="bagOpen = false"
        >
          {{ item.title }}
        </RouterLink>
        <p class="caption my-2">{{ formatCents(item.priceCents) }} / 件 · 库存 {{ item.stock }}</p>
        <QuantitySelector
          :quantity="item.quantity"
          :max="item.stock"
          :label="item.title + ' 的数量'"
          @change="cart.setQuantity(item.id, $event)"
        />
      </div>
      <div class="line-end">
        <b>{{ formatCents(item.priceCents * item.quantity) }}</b>
        <button
          class="icon-button"
          :aria-label="'删除 ' + item.title"
          @click="cart.remove(item.id)"
        >
          <UIcon name="i-lucide-trash-2" />
        </button>
      </div>
    </li>
  </TransitionGroup>
</template>
