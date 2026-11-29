<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import UCarousel from '@nuxt/ui/components/Carousel.vue'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion-v'
import { computed, ref, useTemplateRef } from 'vue'
import { categoryRoute } from '@/utils/collections'
import living from '@/assets/editorial/living-edit.webp'
import livingMobile from '@/assets/editorial/living-edit-mobile.webp'
import fragrance from '@/assets/editorial/fragrance-edit.webp'
import desk from '@/assets/editorial/desk-edit.webp'

const features = [
  {
    key: 'living',
    category: 'furniture',
    label: '家居特辑',
    photo: living,
    lines: ['把喜欢的', '带回生活。'],
    description: '从一把椅子到一盏灯，挑几件愿意每天相处的家居好物。',
    action: '探索家居选物',
  },
  {
    key: 'fragrance',
    category: 'fragrances',
    label: '气味特辑',
    photo: fragrance,
    lines: ['循着香气，', '找到自己。'],
    description: '从清爽的柑橘到馥郁的花香，挑一款想留在身边的气味。',
    action: '浏览香水',
  },
  {
    key: 'desk',
    category: 'laptops',
    label: '桌面特辑',
    photo: desk,
    lines: ['桌面有序，', '专注当下。'],
    description: '从移动办公到居家桌面，为常用设备留出刚好的位置。',
    action: '浏览笔记本电脑',
  },
]
const index = ref(0)
const hero = useTemplateRef('hero')
const carousel = useTemplateRef('carousel')
const current = computed(() => features[index.value] ?? features[0]!)
const reduced = useReducedMotion()
const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
const photoY = useTransform(scrollYProgress, [0, 1], [0, 55])
const transition = { duration: 0.68, ease: [0.22, 1, 0.36, 1] as const }

function select(next: number) {
  carousel.value?.emblaApi?.scrollTo((next + features.length) % features.length, reduced.value)
}
</script>

<template>
  <section ref="hero" class="feature-hero" aria-label="生活方式专题" :data-feature="current.key">
    <motion.div class="feature-photo" :style="{ y: reduced ? 0 : photoY }" aria-hidden="true">
      <UCarousel
        ref="carousel"
        v-slot="{ item, index: slide }"
        :items="features"
        :fade="!reduced"
        :watch-drag="!reduced"
        :duration="reduced ? 0 : 24"
        loop
        class="h-full"
        :ui="{ viewport: 'h-full', container: 'h-full ms-0', item: 'h-full ps-0' }"
        @select="index = $event"
      >
        <picture>
          <source v-if="item.key === 'living'" media="(max-width: 600px)" :srcset="livingMobile" />
          <img
            :src="item.photo"
            alt=""
            :loading="slide === 0 ? 'eager' : 'lazy'"
            :fetchpriority="slide === 0 ? 'high' : 'low'"
            :class="'photo-' + item.key"
            width="1672"
            height="941"
          />
        </picture>
      </UCarousel>
    </motion.div>
    <div class="feature-shade" aria-hidden="true" />
    <div class="site-container feature-interior">
      <div class="feature-copy" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div :key="current.key" :exit="{ opacity: 0 }" :transition="{ duration: 0.23 }">
            <motion.p
              class="feature-label"
              :initial="reduced ? false : { opacity: 0, y: 8 }"
              :animate="{ opacity: 1, y: 0 }"
              :transition="transition"
              ><span aria-hidden="true" />{{ current.label }}</motion.p
            >
            <h1 id="home-heading">
              <span v-for="(line, lineIndex) in current.lines" :key="line" class="headline-line">
                <motion.span
                  :initial="reduced ? false : { y: '108%' }"
                  :animate="{ y: '0%' }"
                  :transition="{ ...transition, delay: 0.06 + lineIndex * 0.075 }"
                  >{{ line }}</motion.span
                >
              </span>
            </h1>
            <motion.div
              :initial="reduced ? false : { opacity: 0, y: 12 }"
              :animate="{ opacity: 1, y: 0 }"
              :transition="{ ...transition, delay: 0.21 }"
            >
              <p class="feature-description">{{ current.description }}</p>
              <RouterLink class="feature-cta" :to="categoryRoute(current.category)">
                {{ current.action }} <UIcon name="i-lucide-arrow-up-right" />
              </RouterLink>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div class="feature-controls" role="group" aria-label="切换专题">
        <button
          class="round-button feature-arrow"
          type="button"
          aria-label="上一个专题"
          @click="select(index - 1)"
        >
          <UIcon name="i-lucide-arrow-left" />
        </button>
        <button
          v-for="(item, slide) in features"
          :key="item.key"
          class="feature-dot"
          type="button"
          :aria-label="item.label"
          :aria-pressed="index === slide"
          @click="select(slide)"
        >
          <span />
        </button>
        <button
          class="round-button feature-arrow"
          type="button"
          aria-label="下一个专题"
          @click="select(index + 1)"
        >
          <UIcon name="i-lucide-arrow-right" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.feature-hero {
  position: relative;
  min-height: clamp(34rem, 43vw, 47rem);
  isolation: isolate;
  overflow: hidden;
  display: grid;
  background: #231713;
  color: #fff7ed;
}
.feature-photo,
.feature-shade {
  position: absolute;
  inset: 0;
}
.feature-photo {
  inset-block: -1rem -4rem;
}
.feature-photo picture,
.feature-photo img {
  display: block;
  height: 100%;
  width: 100%;
}
.feature-photo img {
  object-fit: cover;
  object-position: 60% 56%;
}
.feature-shade {
  pointer-events: none;
  background:
    linear-gradient(90deg, #1d120cc9 0%, #1d120c57 39%, transparent 67%),
    linear-gradient(0deg, #1d120c63, transparent 27%);
}
.feature-interior {
  position: relative;
  min-width: 0;
  display: grid;
  align-items: center;
  pointer-events: none;
  padding-block: 4.5rem 5.25rem;
}
.feature-copy {
  min-width: 0;
  max-width: 34rem;
}
.feature-label {
  display: flex;
  align-items: center;
  gap: 0.68rem;
  margin-bottom: 1.15rem;
  color: #f2d7c4;
  font-size: 0.875rem;
  font-weight: 630;
  letter-spacing: 0.095em;
}
.feature-label span {
  width: 1.65rem;
  height: 1px;
  background: #e2ab8c;
}
h1 {
  font-family: var(--display);
  font-weight: 600;
  font-size: clamp(3.55rem, 5.25vw, 6rem);
  line-height: 1.25;
}
.headline-line {
  display: block;
  overflow: hidden;
  padding-block: 0.05em 0.04em;
}
.headline-line > span {
  display: block;
}
.feature-description {
  margin: 1.45rem 0 1.55rem;
  max-width: 28rem;
  line-height: 1.75;
  font-size: clamp(0.86rem, 1.2vw, 1.04rem);
  color: #f0e0d3;
  text-wrap: pretty;
}
.feature-cta {
  display: inline-flex;
  align-items: center;
  gap: 1.5rem;
  min-height: 3.2rem;
  padding: 0.65rem 1.32rem;
  border: 1px solid #fff5ec;
  border-radius: 999px;
  background: #fff7ed;
  color: #432721;
  font-weight: 680;
  font-size: 0.875rem;
  pointer-events: auto;
  transition:
    color 200ms,
    background 200ms;
}
.feature-cta:hover {
  color: #fff7ed;
  background: #2115129c;
}
.feature-cta:focus-visible,
.feature-controls button:focus-visible {
  outline-color: #fff7ed;
}
.feature-controls {
  position: absolute;
  right: var(--spacing-gutter);
  bottom: 1.85rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  pointer-events: auto;
}
.feature-arrow {
  background: #271a17a1;
  color: #fff5ec;
  border-color: #fff5ec6f;
  margin-inline: 0.3rem;
}
.feature-arrow:hover:not(:disabled) {
  color: #432721;
  background: #fff7ed;
}
.feature-dot {
  width: 1.5rem;
  height: 2.75rem;
  display: grid;
  place-items: center;
  color: #fff6e9;
}
.feature-dot span {
  display: block;
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.65;
  transition:
    width 220ms,
    opacity 220ms;
}
.feature-dot[aria-pressed='true'] span {
  width: 1.05rem;
  opacity: 1;
}
@media (max-width: 767px) {
  .feature-hero {
    min-height: min(37rem, 69svh);
  }
  .feature-interior {
    align-items: end;
    padding-block: 4rem 4.9rem;
  }
  .feature-photo {
    inset-block: -1rem 0;
  }
  .feature-photo img {
    object-position: 65% 50%;
  }
  .feature-photo .photo-living {
    object-position: 61% 50%;
  }
  .feature-shade {
    background: linear-gradient(0deg, #1e120cf2 2%, #1e120caf 44%, #1e120c09 91%);
  }
  .feature-label {
    margin-bottom: 0.6rem;
    font-size: 0.78rem;
  }
  h1 {
    font-size: clamp(2.65rem, 11.1vw, 4rem);
  }
  .feature-description {
    margin: 0.72rem 0 1rem;
    max-width: 18rem;
    text-wrap: balance;
  }
  .feature-cta {
    min-height: 2.75rem;
    padding-inline: 1rem;
  }
  .feature-controls {
    right: auto;
    left: var(--spacing-gutter);
    bottom: 0.75rem;
  }
  .feature-arrow {
    display: none;
  }
  .feature-dot {
    width: 1.9rem;
  }
}
@media (max-width: 380px) {
  .feature-hero {
    min-height: 31rem;
  }
}
</style>
