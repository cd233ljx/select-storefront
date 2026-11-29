<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import USlideover from '@nuxt/ui/components/Slideover.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { useToast } from '@nuxt/ui/composables/useToast'
import { watch } from 'vue'
import { addToBagToastId, bagOpen } from '@/composables/useShopping'
import { useCartStore } from '@/stores/cart'
import CartLines from './CartLines.vue'
import CartTotal from './CartTotal.vue'

const cart = useCartStore()
const toast = useToast()
watch(bagOpen, (open) => {
  if (open && toast.toasts.value.some(({ id }) => id === addToBagToastId))
    toast.remove(addToBagToastId)
})
const focusEvents = useDialogFocus(() => bagOpen.value, '[data-bag]')
</script>

<template>
  <USlideover
    v-model:open="bagOpen"
    :content="focusEvents"
    :title="'购物袋 · ' + cart.totalQuantity + ' 件'"
    :ui="{
      content: 'sm:max-w-[30rem]',
      header: 'panel-header',
      title: 'panel-title',
      body: 'pt-0 sm:pt-0',
      footer: 'bg-muted',
    }"
  >
    <template #body>
      <CartLines />
      <Transition name="page">
        <UEmpty
          v-if="!cart.items.length"
          class="message-state"
          icon="i-lucide-shopping-bag"
          title="购物袋是空的"
          description="把喜欢的商品加入购物袋，随时回来挑选。"
          :actions="[{ label: '浏览选物', to: '/products', onClick: () => (bagOpen = false) }]"
        />
      </Transition>
    </template>
    <template #footer>
      <div class="drawer-summary">
        <CartTotal />
        <UButton
          v-if="cart.items.length"
          block
          size="xl"
          class="button-pill"
          to="/checkout"
          trailing-icon="i-lucide-arrow-right"
          @click="bagOpen = false"
        >
          前往模拟结算
        </UButton>
        <RouterLink to="/cart" class="text-link justify-center" @click="bagOpen = false">
          查看完整购物袋 <UIcon name="i-lucide-arrow-up-right" />
        </RouterLink>
      </div>
    </template>
  </USlideover>
</template>

<style scoped>
.drawer-summary {
  width: 100%;
  display: grid;
  gap: 0.8rem;
}
.drawer-summary :deep(.cart-total) {
  border-top: 0;
  padding-block: 0.1rem;
}
</style>
