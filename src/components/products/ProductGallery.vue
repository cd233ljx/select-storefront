<script setup lang="ts">
import { useDialogFocus } from '@/composables/useDialogFocus'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UModal from '@nuxt/ui/components/Modal.vue'
import { AnimatePresence, motion, useReducedMotion } from 'motion-v'
import { computed, ref, useTemplateRef } from 'vue'
import { useSwipe } from '@vueuse/core'
import ProductImage from './ProductImage.vue'

const props = defineProps<{
  title: string
  category: string
  images: string[]
  thumbnail: string
}>()
const pictures = computed(() => {
  const images = props.images.filter(Boolean)
  return images.length ? [...new Set(images)] : [props.thumbnail].filter(Boolean)
})
const active = ref(0)
const zoom = ref(false)
const stage = useTemplateRef('stage')
const zoomStage = useTemplateRef('zoomStage')
const photo = useTemplateRef('photo')
const zoomPhoto = useTemplateRef('zoomPhoto')
const reduced = useReducedMotion()

function change(delta: number) {
  const length = pictures.value.length
  if (length > 1) active.value = (active.value + delta + length) % length
}
function swipe(_event: TouchEvent, direction: string) {
  if (direction === 'left') change(1)
  if (direction === 'right') change(-1)
}
useSwipe(stage, { onSwipeEnd: swipe })
useSwipe(zoomStage, { onSwipeEnd: swipe })
const focusEvents = useDialogFocus(() => zoom.value)
</script>

<template>
  <div class="gallery">
    <div
      ref="stage"
      class="product-stage gallery-stage"
      :data-category="category"
      @keydown.left.prevent="change(-1)"
      @keydown.right.prevent="change(1)"
    >
      <AnimatePresence :initial="false">
        <motion.div
          :key="active"
          class="gallery-photo"
          :initial="reduced ? false : { opacity: 0 }"
          :animate="{ opacity: 1 }"
          :exit="{ opacity: 0 }"
          :transition="{ duration: 0.23 }"
        >
          <ProductImage ref="photo" :src="pictures[active]" :alt="title" width="720" height="720" />
        </motion.div>
      </AnimatePresence>
      <button
        v-if="photo?.unavailable && pictures[active]"
        type="button"
        class="retry-photo"
        @click="photo?.retry()"
      >
        重试图片
      </button>
      <div v-if="pictures.length > 1" class="gallery-arrows">
        <button type="button" class="round-button" aria-label="上一张商品图片" @click="change(-1)">
          <UIcon name="i-lucide-chevron-left" />
        </button>
        <button type="button" class="round-button" aria-label="下一张商品图片" @click="change(1)">
          <UIcon name="i-lucide-chevron-right" />
        </button>
      </div>
      <button
        v-if="pictures.length"
        type="button"
        class="round-button zoom-button"
        aria-label="放大商品图片"
        @click="zoom = true"
      >
        <UIcon name="i-lucide-maximize-2" />
      </button>
    </div>
    <div v-if="pictures.length > 1" class="gallery-thumbs" aria-label="商品图片缩略图" role="group">
      <button
        v-for="(url, i) in pictures"
        :key="url"
        type="button"
        :aria-label="'查看第 ' + (i + 1) + ' 张图片'"
        :aria-pressed="i === active"
        @click="active = i"
      >
        <ProductImage :src="url" alt="" width="68" height="68" loading="lazy" />
      </button>
    </div>
    <UModal
      v-model:open="zoom"
      :content="focusEvents"
      :title="title"
      :ui="{ content: 'max-w-5xl', body: 'p-0 sm:p-0', header: 'panel-header' }"
    >
      <template #body>
        <div
          ref="zoomStage"
          class="zoom-stage"
          @keydown.left.prevent="change(-1)"
          @keydown.right.prevent="change(1)"
        >
          <ProductImage ref="zoomPhoto" :src="pictures[active]" :alt="title" />
          <button
            v-if="zoomPhoto?.unavailable"
            type="button"
            class="retry-photo"
            @click="zoomPhoto?.retry()"
          >
            重试图片
          </button>
          <div v-if="pictures.length > 1" class="zoom-controls">
            <button type="button" class="round-button" aria-label="上一张" @click="change(-1)">
              <UIcon name="i-lucide-arrow-left" />
            </button>
            <span class="caption money" aria-live="polite"
              >{{ active + 1 }} / {{ pictures.length }}</span
            >
            <button type="button" class="round-button" aria-label="下一张" @click="change(1)">
              <UIcon name="i-lucide-arrow-right" />
            </button>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.gallery {
  min-width: 0;
}
.gallery-stage {
  aspect-ratio: 1.12;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 1rem;
  touch-action: pan-y;
}
.gallery-photo {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
.gallery-photo img {
  width: 83%;
  height: 83%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.gallery-arrows {
  position: absolute;
  inset: 50% 1rem auto;
  translate: 0 -50%;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}
.gallery-arrows button {
  pointer-events: auto;
  background: #fffaf5e3;
}
.zoom-button {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
}
.gallery-thumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  padding-top: 0.8rem;
}
.gallery-thumbs button {
  background: var(--stage);
  border: 1px solid transparent;
  padding: 0.22rem;
  border-radius: 0.6rem;
  width: clamp(3.15rem, 5.5vw, 4.4rem);
  aspect-ratio: 1;
}
.gallery-thumbs img {
  object-fit: contain;
  width: 100%;
  height: 100%;
  mix-blend-mode: multiply;
}
.gallery-thumbs button:hover,
.gallery-thumbs button[aria-pressed='true'] {
  border-color: var(--ui-primary);
}
.zoom-stage {
  position: relative;
  background: var(--stage);
  padding: 1rem;
  text-align: center;
  touch-action: pan-y;
}
.zoom-stage img {
  width: 100%;
  height: min(68dvh, 44rem);
  object-fit: contain;
  mix-blend-mode: multiply;
}
.zoom-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
}
.retry-photo {
  position: absolute;
  inset: auto auto 1rem 1rem;
  color: var(--ui-primary);
  background: #fff;
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  font-size: 0.83rem;
  padding: 0.48rem 0.75rem;
}
@media (max-width: 767px) {
  .gallery-stage {
    aspect-ratio: 1.13;
    border-radius: 0.75rem;
  }
  .gallery-thumbs {
    padding-top: 0.5rem;
  }
  .gallery-arrows {
    inset-inline: 0.45rem;
  }
  .gallery-arrows button {
    width: 2rem;
    height: 2rem;
  }
  .zoom-button {
    right: 0.6rem;
    bottom: 0.6rem;
  }
}
</style>
