<script setup lang="ts">
import { AnimatePresence } from 'motion-v'
import { nextTick, useTemplateRef } from 'vue'
import { useCartStore } from '@/stores/cart'
import CartLine from './CartLine.vue'

const cart = useCartStore()
const rows = useTemplateRef('rows')

async function remove(id: number, event: MouseEvent) {
  const index = cart.items.findIndex((item) => item.id === id)
  const button = event.currentTarget
  const dialog = rows.value?.closest('[role="dialog"]')
  cart.remove(id)
  if (document.activeElement !== button && event.detail !== 0) return

  await nextTick()
  const next = cart.items[Math.min(index, cart.items.length - 1)]
  const target = next
    ? rows.value?.querySelector<HTMLElement>('[data-line-id="' + next.id + '"] [data-line-remove]')
    : (dialog?.querySelector<HTMLElement>('[data-slot="close"]') ??
      document.querySelector<HTMLElement>('main h1'))
  target?.focus({ preventScroll: true })
}
</script>

<template>
  <ul ref="rows" class="cart-lines" aria-label="购物袋商品">
    <AnimatePresence :initial="false" mode="popLayout">
      <CartLine
        v-for="item in cart.items"
        :key="item.id"
        :item="item"
        @remove="remove(item.id, $event)"
      />
    </AnimatePresence>
  </ul>
</template>

<style scoped>
.cart-lines {
  position: relative;
}
</style>
