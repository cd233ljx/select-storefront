<script setup lang="ts">
import { computed, ref } from 'vue'
import fallback from '@/assets/product-image-fallback.svg'

const props = defineProps<{ src?: string; alt: string }>()
const failed = ref<string>()
const unavailable = computed(() => !props.src || failed.value === props.src)

function handleError(event: Event) {
  if ((event.currentTarget as HTMLImageElement).getAttribute('src') === props.src) {
    failed.value = props.src
  }
}

function retry() {
  failed.value = undefined
}

defineExpose({ unavailable, retry })
</script>

<template>
  <img
    :src="unavailable ? fallback : src"
    :alt="unavailable && alt ? alt + '（图片暂不可用）' : alt"
    decoding="async"
    @error="handleError"
  />
</template>
