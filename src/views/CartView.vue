<script setup lang="ts">
import UEmpty from '@nuxt/ui/components/Empty.vue'
</script>

<template>
  <section class="site-container py-section" aria-labelledby="cart-heading">
    <h1 id="cart-heading" class="page-title mb-8 sm:mb-12">购物车</h1>
    <UEmpty
      icon="i-lucide-shopping-bag"
      title="购物车为空"
      :actions="[{ label: '浏览选物', to: { name: 'products' } }]"
      class="min-h-64 bg-elevated"
    />
  </section>
</template>
