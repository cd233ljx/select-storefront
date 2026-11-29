<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UCarousel from '@nuxt/ui/components/Carousel.vue'
import { useScrollLock } from '@vueuse/core'
import { useReducedMotion } from 'motion-v'
import PhotoSwipe from 'photoswipe'
import PhotoSwipeLightbox from 'photoswipe/lightbox'
import 'photoswipe/style.css'
import { computed, onBeforeUnmount, ref, shallowReactive, useTemplateRef } from 'vue'
import { useToast } from '@nuxt/ui/composables/useToast'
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
const carousel = useTemplateRef('carousel')
const stage = useTemplateRef('stage')
const photos = shallowReactive<Record<string, InstanceType<typeof ProductImage>>>({})
const loading = ref(false)
const reduced = useReducedMotion()
const toast = useToast()
const scrollLocked = useScrollLock(() => document.body)

const lightbox = new PhotoSwipeLightbox({
  pswpModule: PhotoSwipe,
  bgOpacity: 1,
  showHideAnimationType: 'fade',
  showAnimationDuration: 230,
  hideAnimationDuration: 180,
  closeTitle: '关闭图片查看',
  zoomTitle: '切换缩放',
  arrowPrevTitle: '上一张商品图片',
  arrowNextTitle: '下一张商品图片',
  errorMsg: '图片暂时无法加载。',
  padding: { top: 64, bottom: 36, left: 16, right: 16 },
})
lightbox.on('afterInit', () => {
  scrollLocked.value = true
  lightbox.pswp?.element?.setAttribute('aria-label', props.title)
  lightbox.pswp?.element?.setAttribute('aria-modal', 'true')
})
lightbox.on('change', () => {
  const index = lightbox.pswp?.currIndex
  if (index !== undefined) carousel.value?.emblaApi?.scrollTo(index, true)
})
lightbox.on('destroy', () => (scrollLocked.value = false))
lightbox.init()
onBeforeUnmount(() => lightbox.destroy())

function select(index: number) {
  carousel.value?.emblaApi?.scrollTo(index, reduced.value)
}

async function openGallery(event: MouseEvent) {
  const trigger = event.currentTarget as HTMLButtonElement
  const index = active.value
  const gallery = stage.value
  if (loading.value || !gallery) return
  loading.value = true

  const imageNodes = gallery.querySelectorAll<HTMLImageElement>('[data-gallery-photo] img')
  const slides = await Promise.all(
    pictures.value.map(async (src, slide) => {
      const image = imageNodes[slide]
      await image?.decode().catch(() => {})
      const hasSize = image?.getAttribute('src') === src && image.naturalWidth > 0
      return {
        src,
        alt: props.title,
        width: hasSize ? image.naturalWidth : 0,
        height: hasSize ? image.naturalHeight : 0,
      }
    }),
  )
  loading.value = false
  if (!gallery.isConnected) return

  if (!slides[index]?.width) {
    toast.add({ title: '图片暂时无法加载', description: '请重试商品图片。', color: 'error' })
    return
  }
  // Let PhotoSwipe return focus to the actual trigger, including on pointer-only clicks.
  trigger.focus({ preventScroll: true })
  lightbox.loadAndOpen(index, slides)
}
const arrow = (label: string) => ({
  'aria-label': label,
  size: 'lg' as const,
  class: 'size-10 rounded-full bg-white/90 justify-center',
})
</script>

<template>
  <div class="gallery">
    <div ref="stage" class="product-stage relative rounded-xl" :data-category="category">
      <UCarousel
        v-if="pictures.length"
        ref="carousel"
        v-slot="{ item, index }"
        :items="pictures"
        :arrows="pictures.length > 1"
        :prev="arrow('上一张商品图片')"
        :next="arrow('下一张商品图片')"
        :duration="reduced ? 0 : 24"
        aria-label="商品图片"
        :ui="{
          viewport: 'rounded-xl',
          container: 'ms-0',
          item: 'ps-0',
          prev: 'inset-s-3 sm:inset-s-4',
          next: 'inset-e-3 sm:inset-e-4',
        }"
        @select="active = $event"
      >
        <div
          class="gallery-photo"
          data-gallery-photo
          :data-gallery-active="index === active ? '' : undefined"
          :inert="index !== active"
        >
          <ProductImage
            :ref="
              (el) => {
                if (el) photos[item] = el as InstanceType<typeof ProductImage>
              }
            "
            :src="item"
            :alt="title"
          />
          <UButton
            v-if="photos[item]?.unavailable"
            size="md"
            color="neutral"
            variant="outline"
            icon="i-lucide-refresh-cw"
            class="absolute inset-s-3 bottom-3 rounded-full bg-white"
            @click="photos[item]?.retry()"
          >
            重试图片
          </UButton>
        </div>
      </UCarousel>
      <div v-else class="gallery-photo">
        <ProductImage :alt="title" />
      </div>
      <UButton
        v-if="pictures.length"
        type="button"
        size="md"
        color="neutral"
        variant="outline"
        icon="i-lucide-maximize-2"
        aria-label="放大商品图片"
        :aria-busy="loading"
        :disabled="photos[pictures[active] ?? '']?.unavailable"
        class="absolute inset-e-3 bottom-3 min-h-10 rounded-full bg-white/90 px-3.5"
        @click="openGallery"
      >
        放大图片
      </UButton>
    </div>
    <div v-if="pictures.length > 1" class="gallery-thumbs" aria-label="商品图片缩略图" role="group">
      <UButton
        v-for="(url, index) in pictures"
        :key="url"
        color="neutral"
        :variant="index === active ? 'outline' : 'ghost'"
        :aria-label="'查看第 ' + (index + 1) + ' 张图片'"
        :aria-pressed="index === active"
        class="gallery-thumb product-stage"
        :data-category="category"
        @click="select(index)"
      >
        <ProductImage :src="url" alt="" width="72" height="72" />
      </UButton>
    </div>
  </div>
</template>

<style scoped>
.gallery-photo {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1.27;
}

.gallery-photo img {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 85%;
  height: 85%;
  object-fit: contain;
  mix-blend-mode: multiply;
}

.gallery-thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 0.72rem;
}

.gallery-thumb {
  display: grid;
  place-items: center;
  width: clamp(3.5rem, 5.5vw, 4.6rem);
  aspect-ratio: 1;
  padding: 0.25rem;
}

.gallery-thumb[aria-pressed='true'] {
  --ui-border-accented: var(--ui-primary);
  outline: 1px solid var(--ui-primary);
  outline-offset: -1px;
}

.gallery-thumb img {
  aspect-ratio: 1;
  object-fit: contain;
  mix-blend-mode: multiply;
}
</style>

<style>
.pswp {
  --pswp-bg: #211816;
  --pswp-placeholder-bg: var(--pswp-bg);
}

.pswp__button:focus-visible {
  outline-color: white;
  outline-offset: -4px;
}
</style>
