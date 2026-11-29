<script setup lang="ts">
import USkeleton from '@nuxt/ui/components/Skeleton.vue'
defineProps<{ rail?: boolean }>()
</script>
<template>
  <div :class="rail ? 'product-rail' : 'product-grid'" aria-label="正在加载商品" role="status">
    <div v-for="n in 4" :key="n">
      <USkeleton class="aspect-square w-full" />
      <USkeleton class="mt-4 h-3 w-2/3" />
      <USkeleton class="mt-2 h-3 w-1/3" />
    </div>
  </div>
</template>
