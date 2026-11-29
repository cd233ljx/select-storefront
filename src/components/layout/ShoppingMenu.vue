<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'
import { departments, categoryRoute } from '@/utils/collections'
import { useProducts } from '@/composables/useCatalog'
import { formatPrice } from '@/utils/currency'
import ProductImage from '@/components/products/ProductImage.vue'
const emit = defineEmits<{ navigate: [] }>()
const { data } = useProducts({ category: 'furniture', limit: 1 })
</script>
<template>
  <div class="shopping-menu">
    <div v-for="group in departments" :key="group.name">
      <h3>{{ group.name }}</h3>
      <RouterLink
        v-for="item in group.links"
        :key="item.slug"
        :to="categoryRoute(item.slug)"
        @click="emit('navigate')"
      >
        {{ item.label }}
      </RouterLink>
    </div>
    <RouterLink
      v-if="data?.products[0]"
      class="menu-feature"
      :to="{ name: 'product', params: { id: data.products[0].id } }"
      @click="emit('navigate')"
    >
      <ProductImage :src="data.products[0].thumbnail" alt="" width="160" height="86" />
      <span>
        {{ data.products[0].title }}
        <small>{{ formatPrice(data.products[0].price) }}</small>
      </span>
    </RouterLink>
    <RouterLink class="menu-all" to="/products" @click="emit('navigate')">
      浏览全部选物
      <UIcon name="i-lucide-arrow-right" />
    </RouterLink>
  </div>
</template>
