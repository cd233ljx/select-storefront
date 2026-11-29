<script setup lang="ts">
import NumberFlow from '@number-flow/vue'
import { useCartStore } from '@/stores/cart'
import { cnyFormat, currencyLocale, formatFen } from '@/utils/currency'

const cart = useCartStore()
const timing = { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
</script>

<template>
  <div
    class="cart-total flex items-center justify-between gap-4 border-t border-default py-3.5 text-sm font-semibold"
  >
    <span>合计</span>
    <strong
      class="money whitespace-nowrap text-[clamp(1.4rem,2.4vw,2rem)] leading-none text-primary"
      aria-hidden="true"
    >
      <NumberFlow
        :value="cart.totalFen / 100"
        :locales="currencyLocale"
        :format="cnyFormat"
        :transform-timing="timing"
        :opacity-timing="{ duration: 160 }"
      />
    </strong>
    <span class="sr-only" aria-live="polite" aria-atomic="true">{{
      formatFen(cart.totalFen)
    }}</span>
  </div>
</template>
