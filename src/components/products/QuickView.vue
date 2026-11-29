<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import UModal from '@nuxt/ui/components/Modal.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { computed, ref, watch } from 'vue'
import { preview, useShopping } from '@/composables/useShopping'
import { categoryName } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import QuantitySelector from './QuantitySelector.vue'
import FavoriteButton from './FavoriteButton.vue'
import ProductImage from './ProductImage.vue'
const { remaining, add } = useShopping()
const qty = ref(1)
const picture = ref<HTMLElement>()
const left = computed(() => (preview.value ? remaining(preview.value) : 0))
watch(preview, () => (qty.value = 1))
watch(left, (n) => (qty.value = Math.max(1, Math.min(qty.value, n))))
const focusEvents = useDialogFocus(() => !!preview.value)
</script>
<template>
  <UModal
    :content="focusEvents"
    :open="!!preview"
    title="快速预览"
    :ui="{ content: 'sm:max-w-3xl' }"
    @update:open="
      (value) => {
        if (!value) preview = null
      }
    "
  >
    <template #body>
      <div v-if="preview" class="quick-grid">
        <div ref="picture" class="quick-picture">
          <ProductImage :src="preview.thumbnail" :alt="preview.title" width="300" height="300" />
        </div>
        <div class="grid content-center gap-4">
          <p class="caption">{{ categoryName(preview.category) }} · ★ {{ preview.rating }}</p>
          <h2 class="text-3xl font-semibold tracking-tight">{{ preview.title }}</h2>
          <p class="text-xl">{{ formatPrice(preview.price) }}</p>
          <p class="text-sm text-muted">库存 {{ preview.stock }} 件 · 可加购 {{ left }} 件</p>
          <div class="flex items-center gap-2">
            <QuantitySelector :quantity="qty" :max="left" label="购买数量" @change="qty = $event" />
            <FavoriteButton :product="preview" />
          </div>
          <UButton
            size="lg"
            block
            :disabled="!left"
            icon="i-lucide-shopping-bag"
            @click="add(preview, qty, picture)"
          >
            加入购物袋
          </UButton>
          <RouterLink
            class="text-link"
            :to="{ name: 'product', params: { id: preview.id } }"
            @click="preview = null"
          >
            完整商品详情
            <UIcon name="i-lucide-arrow-up-right" />
          </RouterLink>
        </div>
      </div>
    </template>
  </UModal>
</template>
