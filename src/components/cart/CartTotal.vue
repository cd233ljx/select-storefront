<script setup lang="ts">
import { computed } from 'vue'
import { useTransition, usePreferredReducedMotion, TransitionPresets } from '@vueuse/core'
import { useCartStore } from '@/stores/cart'
import { formatFen } from '@/utils/currency'
const cart = useCartStore()
const motion = usePreferredReducedMotion()
const amount = useTransition(() => cart.totalFen, {
  duration: 320,
  transition: TransitionPresets.easeOutCubic,
  disabled: computed(() => motion.value === 'reduce'),
})
</script>

<template>
  <div class="cart-total">
    <span>合计</span>
    <strong class="money" aria-hidden="true">{{ formatFen(Math.round(amount)) }}</strong>
    <span class="sr-only" aria-live="polite">{{ formatFen(cart.totalFen) }}</span>
  </div>
</template>

<style scoped>
.cart-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding-block: 0.85rem;
  border-top: 1px solid var(--ui-border);
  font-size: 0.93rem;
  font-weight: 640;
}
.cart-total strong {
  color: var(--ui-primary);
  font-weight: 750;
  font-size: clamp(1.4rem, 2.4vw, 2rem);
  white-space: nowrap;
}
</style>
