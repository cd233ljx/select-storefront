<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { bagOpen } from '@/composables/useShopping'
import { useCartStore } from '@/stores/cart'
import CartLines from './CartLines.vue'
import CartTotal from './CartTotal.vue'
const cart = useCartStore()
const focusEvents = useDialogFocus(() => bagOpen.value, '[data-bag]')
</script>
<template>
  <USlideover
    v-model:open="bagOpen"
    :content="focusEvents"
    :title="'购物袋 (' + cart.totalQuantity + ')'"
  >
    <template #body>
      <CartLines v-if="cart.items.length" />
      <UEmpty
        v-else
        class="empty-state"
        icon="i-lucide-shopping-bag"
        title="购物袋还是空的"
        :actions="[{ label: '浏览选物', to: '/products', onClick: () => (bagOpen = false) }]"
      />
    </template>
    <template #footer>
      <div class="w-full grid gap-3">
        <CartTotal />
        <UButton v-if="cart.items.length" block size="xl" to="/checkout" @click="bagOpen = false">
          前往结算
        </UButton>
        <RouterLink to="/cart" class="text-link justify-center" @click="bagOpen = false">
          查看完整购物袋
          <UIcon name="i-lucide-arrow-right" />
        </RouterLink>
      </div>
    </template>
  </USlideover>
</template>
