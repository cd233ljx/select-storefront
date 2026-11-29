<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { departments, categoryRoute } from '@/utils/collections'

const emit = defineEmits<{ navigate: [] }>()
</script>

<template>
  <div class="shopping-menu">
    <RouterLink class="text-link menu-all" to="/products" @click="emit('navigate')">
      浏览全部选物 <UIcon name="i-lucide-arrow-right" />
    </RouterLink>
    <div class="menu-groups">
      <div v-for="department in departments" :key="department.name">
        <h3>{{ department.name }}</h3>
        <RouterLink
          v-for="item in department.links"
          :key="item.slug"
          :to="categoryRoute(item.slug)"
          @click="emit('navigate')"
          >{{ item.label }}</RouterLink
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.shopping-menu {
  padding: 1.45rem 1.75rem;
  min-width: 38rem;
}
.menu-groups {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1.15rem;
  margin-top: 1rem;
}
h3 {
  margin-bottom: 0.48rem;
  color: var(--color-ink);
  font-size: 0.88rem;
  font-weight: 700;
}
.menu-groups a {
  display: block;
  padding-block: 0.42rem;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
}
.menu-groups a:hover,
.menu-groups .router-link-exact-active {
  color: var(--ui-primary);
  text-decoration: underline;
}
@media (max-width: 899px) {
  .shopping-menu {
    padding: 0;
    min-width: 0;
  }
  .menu-groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .menu-groups a {
    padding-block: 0.63rem;
  }
}
</style>
