<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UCarousel from '@nuxt/ui/components/Carousel.vue'
import { useReducedMotion } from 'motion-v'
import { ref } from 'vue'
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
    narrowPhoto: livingMobile,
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
const active = ref(0)
const reduced = useReducedMotion()
const arrow = (label: string) => ({
  'aria-label': label,
  size: 'lg' as const,
  class:
    'size-10 rounded-full bg-ink/65 text-white ring-white/40 hover:bg-white hover:text-ink focus-visible:outline-white',
})
</script>

<template>
  <section class="site-container hero-shell" :data-feature="features[active]?.key">
    <UCarousel
      v-slot="{ item, index }"
      :items="features"
      loop
      arrows
      dots
      :fade="!reduced"
      :duration="reduced ? 0 : 25"
      :prev="arrow('上一个专题')"
      :next="arrow('下一个专题')"
      prev-icon="i-lucide-arrow-left"
      next-icon="i-lucide-arrow-right"
      aria-label="生活方式专题"
      :ui="{
        viewport: 'rounded-2xl bg-[#251913]',
        container: 'ms-0',
        item: 'ps-0',
        controls: 'hero-controls',
        arrows: 'flex gap-2 max-md:hidden',
        prev: 'static translate-none',
        next: 'static translate-none',
        dots: 'static inset-auto gap-0',
        dot: 'hero-dot focus-visible:outline-white',
      }"
      @select="active = $event"
    >
      <article class="hero-slide" :inert="index !== active" :aria-hidden="index !== active">
        <picture>
          <source v-if="item.narrowPhoto" media="(max-width: 600px)" :srcset="item.narrowPhoto" />
          <img
            :src="item.photo"
            alt=""
            :fetchpriority="index === 0 ? 'high' : 'auto'"
            width="1672"
            height="941"
          />
        </picture>
        <div class="hero-copy">
          <p class="hero-label">{{ item.label }}</p>
          <component :is="index === active ? 'h1' : 'p'" class="hero-title">
            <span v-for="line in item.lines" :key="line" class="block">{{ line }}</span>
          </component>
          <p class="hero-description">{{ item.description }}</p>
          <UButton
            :to="categoryRoute(item.category)"
            size="xl"
            color="neutral"
            variant="solid"
            trailing-icon="i-lucide-arrow-up-right"
            class="hero-cta rounded-full"
          >
            {{ item.action }}
          </UButton>
        </div>
      </article>
    </UCarousel>
  </section>
</template>

<style scoped>
.hero-shell {
  padding-top: clamp(0.65rem, 1.45vw, 1.5rem);
}

.hero-slide {
  isolation: isolate;
  position: relative;
  display: grid;
  align-items: center;
  min-height: clamp(29rem, 38.5vw, 40rem);
  padding: 3.2rem clamp(1.4rem, 5.6vw, 6rem) 4.75rem;
  color: #fff7ef;
}

.hero-slide img,
.hero-slide::before {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hero-slide img {
  z-index: -2;
  object-fit: cover;
  object-position: center 55%;
}

.hero-slide::before {
  z-index: -1;
  content: '';
  background:
    linear-gradient(90deg, #21130ed9, #21130e72 38%, #21130e08 68%),
    linear-gradient(0deg, #21130e63, transparent 21%);
}

.hero-copy {
  width: min(34rem, 100%);
}

.hero-slide[aria-hidden='true'] .hero-copy {
  visibility: hidden;
}

.hero-label {
  margin-bottom: 1.05rem;
  color: #f6d9c5;
  font-size: 0.85rem;
  font-weight: 630;
  letter-spacing: 0.12em;
}

.hero-title {
  font-family: var(--display);
  font-weight: 600;
  font-size: clamp(3.65rem, 5.15vw, 5.8rem);
  line-height: 1.21;
}

.hero-description {
  width: min(25rem, 100%);
  margin: 1.15rem 0 1.5rem;
  line-height: 1.75;
  color: #f5e6da;
  text-wrap: pretty;
}

.hero-cta {
  gap: 1.25rem;
  min-height: 2.85rem;
  padding-inline: 1.2rem;
  color: #3e271f;
  background: #fffcf5;
}

.hero-cta:hover {
  background: #f2e4d5;
}

.hero-cta:focus-visible {
  outline-color: white;
}

.hero-shell :deep(.hero-controls) {
  position: absolute;
  inset: auto clamp(1rem, 2.5vw, 2.5rem) 1.2rem;
  display: flex;
  flex-direction: row-reverse;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}

.hero-shell :deep(.hero-controls button) {
  pointer-events: auto;
}

.hero-shell :deep(.hero-dot) {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2.5rem;
  background: transparent;
}

.hero-shell :deep(.hero-dot::before) {
  content: '';
  width: 0.42rem;
  height: 0.42rem;
  background: #fff9f2;
  border-radius: 99px;
  opacity: 0.65;
  transition:
    width 200ms,
    opacity 200ms;
}

.hero-shell :deep(.hero-dot[aria-selected='true']::before) {
  width: 1.2rem;
  opacity: 1;
}

@media (max-width: 767px) {
  .hero-slide {
    min-height: min(36rem, 69svh);
    align-items: end;
  }
  .hero-slide::before {
    background: linear-gradient(0deg, #21130efa, #21130e95 47%, transparent 90%);
  }
  .hero-slide img {
    object-position: 62% 50%;
  }
  .hero-title {
    font-size: clamp(2.55rem, 10.5vw, 4rem);
  }
  .hero-description {
    font-size: 0.9rem;
  }
}
</style>
