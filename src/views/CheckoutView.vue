<script setup lang="ts">
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import UForm from '@nuxt/ui/components/Form.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UTextarea from '@nuxt/ui/components/Textarea.vue'
import USelectMenu from '@nuxt/ui/components/SelectMenu.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import type { FormErrorEvent } from '@nuxt/ui'
import { motion, useReducedMotion } from 'motion-v'
import { computed, nextTick, reactive, ref, useTemplateRef } from 'vue'
import { useCartStore } from '@/stores/cart'
import { formatFen, usdCentsToFen } from '@/utils/currency'
import {
  mainlandCities,
  mainlandDistricts,
  mainlandProvinces,
  validateCheckout,
  type CheckoutAddress,
} from '@/utils/checkout'
import { productName } from '@/utils/productLocale'
import CartTotal from '@/components/cart/CartTotal.vue'
import ProductImage from '@/components/products/ProductImage.vue'

const cart = useCartStore()
const reduced = useReducedMotion()
const emptyAddress: CheckoutAddress = {
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  address: '',
}
const form = reactive({ ...emptyAddress })
const cities = computed(() => mainlandCities(form.province))
const districts = computed(() => mainlandDistricts(form.province, form.city))
const receipt = ref<{ quantity: number; total: number }>()
const triedSubmit = ref(false)
const heading = useTemplateRef('heading')

function pickProvince(value: string) {
  form.province = value
  pickCity(cities.value.length === 1 ? cities.value[0]! : '')
}

function pickCity(value: string) {
  form.city = value
  form.district = districts.value.length === 1 ? districts.value[0]! : ''
}

async function submit() {
  if (receipt.value || !cart.items.length) return
  receipt.value = { quantity: cart.totalQuantity, total: cart.totalFen }
  cart.clear()
  Object.assign(form, emptyAddress)
  await nextTick()
  heading.value?.focus()
}

async function focusError(event: FormErrorEvent) {
  triedSubmit.value = true
  const first = event.errors[0]?.id
  await nextTick()
  if (first) document.getElementById(first)?.focus()
}
</script>

<template>
  <section class="site-container shop-page">
    <div v-if="!receipt" class="shop-heading">
      <UBreadcrumb
        :items="[
          { label: '首页', to: '/' },
          { label: '购物袋', to: '/cart' },
          { label: '模拟结算' },
        ]"
      />
      <h1 class="page-title">模拟结算</h1>
    </div>

    <motion.div
      v-if="receipt"
      class="receipt"
      :initial="reduced ? false : { opacity: 0, y: 12 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.42 }"
    >
      <motion.div
        class="receipt-icon"
        :initial="reduced ? false : { scale: 0.6 }"
        :animate="{ scale: 1 }"
        :transition="{ type: 'spring', stiffness: 320, damping: 19 }"
        ><UIcon name="i-lucide-check"
      /></motion.div>
      <h1 ref="heading" tabindex="-1">模拟下单成功</h1>
      <p>本次模拟共提交 {{ receipt.quantity }} 件商品，未产生扣款。</p>
      <strong class="money">{{ formatFen(receipt.total) }}</strong>
      <UButton to="/products" size="lg" class="button-action" trailing-icon="i-lucide-arrow-right"
        >继续选物</UButton
      >
    </motion.div>

    <UEmpty
      v-else-if="!cart.items.length"
      class="message-state"
      icon="i-lucide-shopping-bag"
      title="请先将商品加入购物袋"
      :actions="[{ label: '浏览选物', to: '/products' }]"
    />

    <UForm
      v-else
      :state="form"
      :validate="validateCheckout"
      :validate-on="triedSubmit ? ['input'] : []"
      :validate-on-input-delay="0"
      class="order-layout"
      @submit="submit"
      @error="focusError"
    >
      <section class="checkout-fields" aria-labelledby="shipping-heading">
        <h2 id="shipping-heading">收货信息</h2>
        <div class="recipient-fields">
          <UFormField label="收货人姓名" name="name" required eager-validation>
            <UInput
              v-model="form.name"
              size="lg"
              class="w-full"
              autocomplete="shipping name"
              placeholder="请输入姓名"
              maxlength="80"
            />
          </UFormField>
          <UFormField label="手机号" name="phone" required eager-validation>
            <UInput
              v-model="form.phone"
              size="lg"
              class="w-full"
              type="tel"
              inputmode="tel"
              autocomplete="shipping tel"
              placeholder="中国大陆 11 位手机号"
              maxlength="24"
            />
          </UFormField>
        </div>
        <div class="region-fields" role="group" aria-label="收货地区">
          <UFormField label="省份" name="province" required eager-validation>
            <USelectMenu
              aria-label="省份"
              :model-value="form.province || undefined"
              :items="mainlandProvinces"
              size="lg"
              class="w-full"
              placeholder="选择省份"
              :search-input="{ placeholder: '搜索省份' }"
              @update:model-value="pickProvince"
            />
          </UFormField>
          <UFormField label="城市" name="city" required eager-validation>
            <USelectMenu
              aria-label="城市"
              :model-value="form.city || undefined"
              :items="cities"
              size="lg"
              class="w-full"
              :disabled="!form.province"
              placeholder="选择城市"
              :search-input="{ placeholder: '搜索城市' }"
              @update:model-value="pickCity"
            />
          </UFormField>
          <UFormField label="区县" name="district" required eager-validation>
            <USelectMenu
              aria-label="区县"
              :model-value="form.district || undefined"
              :items="districts"
              size="lg"
              class="w-full"
              :disabled="!form.city"
              placeholder="选择区县"
              :search-input="{ placeholder: '搜索区县' }"
              @update:model-value="form.district = $event"
            />
          </UFormField>
        </div>
        <UFormField label="详细收货地址" name="address" required eager-validation>
          <UTextarea
            v-model="form.address"
            size="lg"
            class="w-full"
            :rows="3"
            autocomplete="shipping street-address"
            placeholder="街道、门牌号、小区及楼栋"
            maxlength="240"
          />
        </UFormField>
      </section>
      <aside class="order-summary" aria-labelledby="order-heading">
        <h2 id="order-heading">订单摘要</h2>
        <ul class="checkout-lines">
          <li v-for="item in cart.items" :key="item.id">
            <ProductImage :src="item.thumbnail" alt="" width="54" height="54" loading="lazy" />
            <span
              >{{ productName(item) }}<span class="caption"> × {{ item.quantity }}</span></span
            >
            <strong class="money">{{
              formatFen(usdCentsToFen(item.usdCents) * item.quantity)
            }}</strong>
          </li>
        </ul>
        <CartTotal />
        <UButton
          block
          type="submit"
          size="xl"
          class="button-action"
          trailing-icon="i-lucide-arrow-right"
          >提交模拟订单</UButton
        >
        <p class="store-note">本次结算仅作演示，无需支付。</p>
      </aside>
    </UForm>
  </section>
</template>

<style scoped>
.checkout-fields {
  display: grid;
  gap: 1.15rem;
  padding: clamp(1rem, 3vw, 2.1rem);
  border: 1px solid var(--color-rule);
  border-radius: 0;
  background: var(--color-surface);
}
.checkout-fields h2 {
  font-size: 1.23rem;
  font-weight: 700;
  margin-bottom: 0.18rem;
}
.recipient-fields,
.region-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}
.region-fields {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.checkout-lines {
  display: grid;
  gap: 0.65rem;
}
.checkout-lines li {
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.84rem;
}
.checkout-lines img {
  border-radius: 0.45rem;
  background: var(--ui-bg-muted);
  width: 3rem;
  height: 3rem;
  object-fit: contain;
}
.checkout-lines strong {
  white-space: nowrap;
}
.receipt {
  max-width: 47rem;
  margin: clamp(1rem, 3vw, 3rem) auto 0;
  display: grid;
  justify-items: center;
  gap: 1rem;
  padding: clamp(2.2rem, 6vw, 5.7rem) 1.25rem;
  text-align: center;
  border: 1px solid var(--ui-border);
  border-radius: 1.1rem;
  background: var(--ui-bg-muted);
}
.receipt-icon {
  display: grid;
  place-items: center;
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 50%;
  background: var(--ui-primary);
  color: white;
  font-size: 2.3rem;
}
.receipt h1 {
  font-size: clamp(1.8rem, 4vw, 3rem);
  font-weight: 700;
}
.receipt h1:focus {
  outline: none;
}
.receipt p {
  color: var(--ui-text-muted);
  font-size: 0.9rem;
}
.receipt strong {
  color: var(--ui-primary);
  font-size: 1.8rem;
  font-weight: 740;
}
@media (max-width: 540px) {
  .recipient-fields {
    grid-template-columns: 1fr;
  }
  .region-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  .region-fields > :first-child {
    grid-column: 1 / -1;
  }
}
</style>
