<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UModal from '@nuxt/ui/components/Modal.vue'
import { computed, ref } from 'vue'
import { useSwipe } from '@vueuse/core'
import ProductImage from './ProductImage.vue'
const props = defineProps<{ title: string; images: string[]; thumbnail: string }>()
const pictures = computed(() => (props.images.length ? props.images : [props.thumbnail]))
const active = ref(0)
const zoom = ref(false)
const stage = ref<HTMLElement>()
function change(delta: number) {
  active.value = (active.value + delta + pictures.value.length) % pictures.value.length
}
const { direction } = useSwipe(stage, {
  onSwipeEnd: () => {
    if (direction.value === 'left') change(1)
    if (direction.value === 'right') change(-1)
  },
})
const focusEvents = useDialogFocus(() => zoom.value)
</script>
<template>
  <div>
    <div ref="stage" class="gallery-stage">
      <ProductImage :src="pictures[active]" :alt="title" width="600" height="600" />
      <button class="round-button zoom-button" aria-label="放大商品图片" @click="zoom = true">
        <UIcon name="i-lucide-zoom-in" />
      </button>
    </div>
    <div v-if="pictures.length > 1" class="gallery-thumbs">
      <button
        v-for="(pic, i) in pictures"
        :key="pic"
        :aria-label="'查看第 ' + (i + 1) + ' 张图片'"
        :aria-pressed="i === active"
        @click="active = i"
      >
        <ProductImage :src="pic" alt="" width="82" height="82" loading="lazy" />
      </button>
    </div>
    <UModal
      v-model:open="zoom"
      :content="focusEvents"
      :title="title"
      :ui="{ content: 'max-w-5xl', body: 'p-0 sm:p-0' }"
    >
      <template #body>
        <div class="zoom-stage">
          <ProductImage :src="pictures[active]" :alt="title" />
          <div v-if="pictures.length > 1" class="zoom-controls">
            <button class="round-button" aria-label="上一张" @click="change(-1)">
              <UIcon name="i-lucide-arrow-left" />
            </button>
            <span>{{ active + 1 }} / {{ pictures.length }}</span>
            <button class="round-button" aria-label="下一张" @click="change(1)">
              <UIcon name="i-lucide-arrow-right" />
            </button>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
