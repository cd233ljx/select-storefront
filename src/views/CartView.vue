<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UEmpty from '@nuxt/ui/components/Empty.vue'
import { RouterLink } from 'vue-router'
import QuantitySelector from '@/components/products/QuantitySelector.vue'
import { useCartStore } from '@/stores/cart'
import { formatCents } from '@/utils/currency'

const cart = useCartStore()
</script>

<template>
  <section class="site-container py-section" aria-labelledby="cart-heading">
    <h1 id="cart-heading" class="page-title mb-8 sm:mb-12">购物车</h1>
    <UEmpty
      v-if="!cart.items.length"
      icon="i-lucide-shopping-bag"
      title="购物车为空"
      :actions="[{ label: '浏览选物', to: { name: 'products' } }]"
      class="min-h-64 bg-elevated"
    />
    <div v-else class="grid items-start gap-6 lg:grid-cols-[1fr_18rem] xl:grid-cols-[1fr_21rem]">
      <ul class="divide-y divide-default rounded-md border border-default bg-elevated">
        <li
          v-for="item in cart.items"
          :key="item.id"
          class="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 p-4 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:p-5"
        >
          <RouterLink
            :to="{ name: 'product', params: { id: item.id } }"
            :aria-label="item.title"
            class="rounded-md border border-default bg-muted p-1"
          >
            <img
              :src="item.thumbnail"
              alt=""
              width="88"
              height="88"
              class="aspect-square object-contain"
            />
          </RouterLink>
          <div>
            <h2 class="font-semibold">
              <RouterLink
                :to="{ name: 'product', params: { id: item.id } }"
                lang="en"
                class="underline-offset-4 hover:underline"
              >
                {{ item.title }}
              </RouterLink>
            </h2>
            <p class="my-2 text-sm text-muted">
              单价 {{ formatCents(item.priceCents) }} · 库存 {{ item.stock }} 件
            </p>
            <QuantitySelector
              :quantity="item.quantity"
              :max="item.stock"
              :label="`${item.title} 的数量`"
              @change="cart.setQuantity(item.id, $event)"
            />
          </div>
          <div
            class="col-start-2 flex flex-wrap items-center justify-between gap-2 sm:col-start-auto sm:flex-col sm:items-end"
          >
            <p class="font-semibold tabular-nums">
              <span class="sr-only">小计</span>{{ formatCents(item.priceCents * item.quantity) }}
            </p>
            <UButton
              variant="ghost"
              color="neutral"
              size="sm"
              :aria-label="`删除 ${item.title}`"
              @click="cart.remove(item.id)"
            >
              删除
            </UButton>
          </div>
        </li>
      </ul>
      <section
        class="rounded-md border border-default bg-elevated p-5"
        aria-labelledby="summary-heading"
      >
        <h2 id="summary-heading" class="mb-4 text-xl font-semibold">商品合计</h2>
        <dl class="grid gap-3 tabular-nums" aria-live="polite">
          <div class="flex justify-between gap-2 text-sm text-muted">
            <dt>商品数量</dt>
            <dd>{{ cart.totalQuantity }} 件</dd>
          </div>
          <div class="flex justify-between gap-2 border-t border-default pt-3 font-semibold">
            <dt>总金额 (USD)</dt>
            <dd>{{ formatCents(cart.totalCents) }}</dd>
          </div>
        </dl>
        <div class="mt-5 flex flex-wrap items-center gap-2">
          <UButton :to="{ name: 'products' }" variant="outline">继续选物</UButton>
          <UButton variant="ghost" color="neutral" @click="cart.clear()">清空购物车</UButton>
        </div>
      </section>
    </div>
  </section>
</template>
