<script setup lang="ts">
// From the Inspira UI Blur Reveal registry (MIT). See public/third-party-notices.txt.
import { Motion, useReducedMotion } from 'motion-v'
import { useSlots } from 'vue'

interface Props {
  duration?: number
  delay?: number
  blur?: string
  yOffset?: number
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  duration: 0.5,
  delay: 0.08,
  blur: '3px',
  yOffset: 10,
  class: '',
})

const slots = useSlots()
const reduced = useReducedMotion()

function getInitial() {
  return {
    opacity: 0,
    filter: `blur(${props.blur})`,
    y: props.yOffset,
  }
}

function getAnimate() {
  return {
    opacity: 1,
    filter: `blur(0px)`,
    y: 0,
  }
}
</script>

<template>
  <div :class="props.class">
    <Motion
      v-for="(child, index) in slots.default?.()"
      :key="index"
      as="div"
      :initial="reduced ? false : getInitial()"
      :while-in-view="getAnimate()"
      :in-view-options="{ once: true, amount: 0.14 }"
      :transition="{
        duration: props.duration,
        ease: [0.22, 1, 0.36, 1],
        delay: props.delay * index,
      }"
    >
      <component :is="child" />
    </Motion>
  </div>
</template>
