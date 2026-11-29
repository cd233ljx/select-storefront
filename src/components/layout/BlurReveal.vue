<script setup lang="ts">
// Adapted from Inspira UI Blur Reveal (MIT). See public/third-party-notices.txt.
import { motion, useReducedMotion } from 'motion-v'

withDefaults(defineProps<{ delay?: number }>(), { delay: 0 })
const reduced = useReducedMotion()
</script>

<template>
  <motion.div
    :initial="reduced ? false : { opacity: 0, filter: 'blur(5px)', y: 17 }"
    :while-in-view="{ opacity: 1, filter: 'blur(0px)', y: 0 }"
    :in-view-options="{ once: true, amount: 0.16 }"
    :transition="{ duration: 0.56, delay, ease: [0.22, 1, 0.36, 1] }"
  >
    <slot />
  </motion.div>
</template>
