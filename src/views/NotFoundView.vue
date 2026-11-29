<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
</script>

<template>
  <section class="site-container py-section" aria-labelledby="not-found-heading">
    <h1 id="not-found-heading" class="page-title">页面未找到</h1>
    <UButton :to="{ name: 'home' }" icon="i-lucide-arrow-left" class="mt-8">返回首页</UButton>
  </section>
</template>
