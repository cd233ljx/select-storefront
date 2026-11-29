<script setup lang="ts">
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { nextTick, reactive, ref, useTemplateRef } from 'vue'
import { useCartStore } from '@/stores/cart'
import { formatCents } from '@/utils/currency'
import CartTotal from '@/components/cart/CartTotal.vue'
import ProductImage from '@/components/products/ProductImage.vue'
const cart = useCartStore()
const form = reactive({ name: '', phone: '', address: '' })
const receipt = ref<{ quantity: number; total: number } | null>(null)
const heading = useTemplateRef<HTMLElement>('heading')
async function submit() {
  if (receipt.value || !cart.items.length) return
  receipt.value = { quantity: cart.totalQuantity, total: cart.totalCents }
  cart.clear()
  Object.assign(form, { name: '', phone: '', address: '' })
  await nextTick()
  heading.value?.focus()
}
</script>
<template>
  <section class="site-container shop-page">
    <h1 ref="heading" class="page-title" tabindex="-1">
      {{ receipt ? '订单已提交' : '模拟结算' }}
    </h1>
    <UEmpty
      v-if="receipt"
      class="empty-state"
      icon="i-lucide-circle-check"
      title="模拟下单成功"
      :description="
        receipt.quantity + ' 件商品 · ' + formatCents(receipt.total) + '。本次模拟未产生扣款。'
      "
      :actions="[{ label: '继续选物', to: '/products' }]"
    />
    <UEmpty
      v-else-if="!cart.items.length"
      class="empty-state"
      icon="i-lucide-shopping-bag"
      title="请先将商品加入购物袋"
      :actions="[{ label: '浏览选物', to: '/products' }]"
    />
    <form v-else class="order-layout" @submit.prevent="submit">
      <fieldset class="checkout-fields">
        <legend>收货信息</legend>
        <UFormField label="收件人姓名" required>
          <UInput
            v-model="form.name"
            class="w-full"
            autocomplete="shipping name"
            name="name"
            required
            pattern=".*\S.*"
            maxlength="80"
          />
        </UFormField>
        <UFormField label="联系电话" required help="7–15 位数字，可使用区号、空格和连字符">
          <UInput
            v-model="form.phone"
            class="w-full"
            type="tel"
            name="phone"
            autocomplete="shipping tel"
            pattern="\+?(?:[0-9][ \-]?){6,14}[0-9]"
            maxlength="30"
            required
          />
        </UFormField>
        <UFormField label="完整收货地址" required>
          <UInput
            v-model="form.address"
            class="w-full"
            name="address"
            autocomplete="shipping street-address"
            placeholder="省市、街道及门牌号"
            pattern=".*\S.*"
            maxlength="240"
            required
          />
        </UFormField>
      </fieldset>
      <aside class="order-summary">
        <h2>订单摘要</h2>
        <div v-for="item in cart.items" :key="item.id" class="checkout-line">
          <ProductImage :src="item.thumbnail" alt="" width="48" height="48" loading="lazy" />
          <span>{{ item.title }} × {{ item.quantity }}</span>
          <b>{{ formatCents(item.priceCents * item.quantity) }}</b>
        </div>
        <CartTotal />
        <p class="caption">仅模拟下单，无需支付。</p>
        <UButton block type="submit" size="xl" trailing-icon="i-lucide-arrow-right">
          提交模拟订单
        </UButton>
      </aside>
    </form>
  </section>
</template>
