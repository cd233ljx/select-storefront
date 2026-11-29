<script setup lang="ts">
import USkeleton from '@nuxt/ui/components/Skeleton.vue'

defineProps<{ rail?: boolean }>()
</script>

<template>
  <div
    class="product-grid"
    :class="{ 'skeleton-rail': rail }"
    aria-busy="true"
    aria-label="正在加载商品"
  >
    <div v-for="i in rail ? 4 : 8" :key="i" aria-hidden="true">
      <USkeleton class="skeleton-photo" />
      <USkeleton class="mt-3 h-3 w-2/5" />
      <USkeleton class="mt-2 h-4 w-4/5" />
      <USkeleton class="mt-3 h-3 w-1/3" />
    </div>
  </div>
</template>

<style scoped>
.skeleton-photo {
  aspect-ratio: 1.13;
  border-radius: 0;
  background: var(--stage);
}
.skeleton-rail .skeleton-photo {
  aspect-ratio: 1.86;
}
@media (max-width: 540px) {
  .skeleton-photo {
    aspect-ratio: 0.99;
  }
  .skeleton-rail > div:nth-child(n + 3) {
    display: none;
  }
}
</style>
