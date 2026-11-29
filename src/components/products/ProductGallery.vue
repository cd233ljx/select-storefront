<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ title: string; images: string[]; thumbnail: string }>()
const pictures = computed(() => (props.images.length ? props.images : [props.thumbnail]))
const activeIndex = ref(0)
</script>

<template>
  <div>
    <img
      :src="pictures[activeIndex] ?? thumbnail"
      :alt="title"
      width="600"
      height="600"
      class="aspect-square w-full rounded-md border border-default bg-elevated object-contain p-6 sm:p-10"
    />
    <div v-if="pictures.length > 1" class="mt-3 flex flex-wrap gap-2" aria-label="商品图片">
      <button
        v-for="(image, index) in pictures"
        :key="index"
        type="button"
        :aria-label="`查看第 ${index + 1} 张图片`"
        :aria-pressed="activeIndex === index"
        class="size-16 rounded-md border bg-elevated p-1 sm:size-20"
        :class="activeIndex === index ? 'border-primary' : 'border-default'"
        @click="activeIndex = index"
      >
        <img :src="image" alt="" width="80" height="80" class="size-full object-contain" />
      </button>
    </div>
  </div>
</template>
