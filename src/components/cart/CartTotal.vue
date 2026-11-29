<script setup lang="ts">
import { computed } from 'vue'
import { useTransition, usePreferredReducedMotion } from '@vueuse/core'
import { useCartStore } from '@/stores/cart'
import { formatCents } from '@/utils/currency'
const cart = useCartStore()
const motion = usePreferredReducedMotion()
const amount = useTransition(() => cart.totalCents, {
  duration: 230,
  disabled: computed(() => motion.value === 'reduce'),
})
</script>
<template>
  <div class="cart-total">
    <span>
      合计
      <small>USD</small>
    </span>
    <strong aria-hidden="true">{{ formatCents(Math.round(amount)) }}</strong>
    <span class="sr-only">{{ formatCents(cart.totalCents) }}</span>
  </div>
</template>
