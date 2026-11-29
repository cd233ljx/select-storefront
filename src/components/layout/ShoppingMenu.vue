<script setup lang="ts">
import UAccordion from '@nuxt/ui/components/Accordion.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import { departments, categoryRoute } from '@/utils/collections'

defineProps<{ compact?: boolean }>()
const emit = defineEmits<{ navigate: [] }>()
const groups = departments.map(({ name, links }) => ({
  label: name,
  value: name,
  slot: 'department' as const,
  links,
}))
</script>

<template>
  <div :class="compact ? 'grid gap-2' : 'shopping-menu'">
    <UButton
      to="/products"
      variant="link"
      trailing-icon="i-lucide-arrow-right"
      class="w-fit p-0 text-sm"
      @click="emit('navigate')"
    >
      浏览全部选物
    </UButton>

    <UAccordion v-if="compact" :items="groups" :ui="{ trigger: 'min-h-11 font-semibold' }">
      <template #department-body="{ item }">
        <UButton
          v-for="link in item.links"
          :key="link.slug"
          :to="categoryRoute(link.slug)"
          variant="ghost"
          color="neutral"
          class="min-h-10 w-full justify-start"
          @click="emit('navigate')"
        >
          {{ link.label }}
        </UButton>
      </template>
    </UAccordion>

    <div v-else class="menu-groups">
      <section
        v-for="group in groups"
        :key="group.value"
        :class="{ 'menu-group-wide': group.links.length > 5 }"
      >
        <h2 class="mb-2 text-sm font-bold">{{ group.label }}</h2>
        <ul class="menu-links">
          <li v-for="link in group.links" :key="link.slug">
            <UButton
              :to="categoryRoute(link.slug)"
              variant="ghost"
              color="neutral"
              class="min-h-9 px-2 text-[0.83rem] text-muted hover:text-primary"
              @click="emit('navigate')"
            >
              {{ link.label }}
            </UButton>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.shopping-menu {
  padding: 1.35rem 1.6rem;
}

.menu-groups {
  display: grid;
  grid-template-columns: repeat(3, 1fr) 1.78fr 0.95fr;
  gap: clamp(0.75rem, 2vw, 1.8rem);
  border-top: 1px solid var(--ui-border);
  margin-top: 0.95rem;
  padding-top: 1rem;
}

.menu-links {
  margin-inline-start: -0.5rem;
}

.menu-group-wide .menu-links {
  columns: 2;
}

.menu-links li {
  break-inside: avoid;
}
</style>
