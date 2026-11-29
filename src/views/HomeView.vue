<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import { motion } from 'motion-v'
import heroImage from '@/assets/hero-still-life.webp'

const preferredMotion = usePreferredReducedMotion()
</script>

<template>
  <section
    aria-labelledby="home-heading"
    class="site-container grid flex-1 items-center gap-9 py-10 sm:py-14 md:grid-cols-[0.95fr_1.05fr] md:gap-8 lg:gap-12 lg:py-16"
  >
    <motion.div
      :initial="preferredMotion === 'reduce' ? false : { y: 10 }"
      :animate="{ y: 0 }"
      :transition="{ duration: 0.45, ease: 'easeOut' }"
    >
      <h1
        id="home-heading"
        lang="en"
        class="text-[clamp(2.75rem,6.33vw,6.25rem)] leading-[0.99] font-semibold tracking-[-0.075em]"
      >
        <span class="block">Good things,</span>
        <span class="block">thoughtfully</span>
        <span class="block text-secondary">selected.</span>
      </h1>
      <UButton
        :to="{ name: 'products' }"
        size="xl"
        trailing-icon="i-lucide-arrow-up-right"
        class="mt-8 min-h-12 gap-5 px-5 sm:mt-10"
      >
        浏览选物
      </UButton>
    </motion.div>

    <img
      :src="heroImage"
      alt="暖色日光下，石台上摆着橄榄绿陶瓶、浅色陶杯与亚麻布。"
      width="1200"
      height="1000"
      fetchpriority="high"
      class="aspect-[6/5] w-full bg-muted object-cover"
    />
  </section>
</template>
