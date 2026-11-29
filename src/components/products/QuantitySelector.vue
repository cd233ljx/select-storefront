<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const NumberField = defineAsyncComponent(() => import('@nuxt/ui/components/InputNumber.vue'))

defineProps<{ quantity: number; max: number; label: string }>()
const emit = defineEmits<{ change: [quantity: number] }>()
</script>

<template>
  <NumberField
    :model-value="quantity"
    :min="1"
    :max="Math.max(1, max)"
    :disabled="max < 1"
    :aria-label="label"
    disable-wheel-change
    class="quantity-selector w-28"
    @update:model-value="(value) => emit('change', value ?? 1)"
  />
</template>
