<script setup lang="ts">
import UButton from '@nuxt/ui/components/Button.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import UPopover from '@nuxt/ui/components/Popover.vue'
import { motion, useReducedMotion } from 'motion-v'
import { computed, ref } from 'vue'
import type { ProductSummary } from '@/api/products'
import macbook from '@/assets/retail/macbook-pro.webp'
import homepod from '@/assets/retail/homepod-mini.webp'
import airpods from '@/assets/retail/airpods.webp'
import ProductImage from '@/components/products/ProductImage.vue'
import { useShopping } from '@/composables/useShopping'
import { categoryRoute } from '@/utils/collections'
import { formatPrice } from '@/utils/currency'
import { productName } from '@/utils/productLocale'

const props = defineProps<{ inventory: ReadonlyMap<number, ProductSummary>; loading: boolean }>()
const { add, remaining } = useShopping()
const current = ref<number | null>(null)
const reduced = useReducedMotion()
const objects = [
  { id: 78, title: 'Apple MacBook Pro 14 Inch Space Grey', photo: macbook, position: 'laptop' },
  { id: 103, title: 'Apple HomePod Mini Cosmic Grey', photo: homepod, position: 'speaker' },
  { id: 100, title: 'Apple Airpods', photo: airpods, position: 'earbuds' },
]
const lineup = computed(() =>
  objects.flatMap((item) => {
    const product = props.inventory.get(item.id)
    return product?.title === item.title ? [{ ...item, product }] : []
  }),
)

function setOpen(id: number, value: boolean) {
  if (value) current.value = id
  else if (current.value === id) current.value = null
}

function addItem(product: ProductSummary, event: MouseEvent) {
  add(product, 1, (event.currentTarget as HTMLElement).closest('.look-preview'))
}
</script>

<template>
  <section id="edits" class="look" aria-labelledby="look-title">
    <div class="look-heading">
      <h2 id="look-title" class="section-title">桌面搭配</h2>
      <RouterLink class="text-link" :to="categoryRoute('mobile-accessories')">
        浏览数码配件 <UIcon name="i-lucide-arrow-up-right" />
      </RouterLink>
    </div>
    <div v-if="lineup.length" class="look-layout">
      <div class="look-stage" aria-label="桌面商品陈列">
        <div
          v-for="item in lineup"
          :key="item.id"
          class="look-position"
          :data-look-position="item.position"
          :data-look-selected="current === item.id"
        >
          <motion.div
            class="look-photo"
            :initial="false"
            :animate="{
              opacity: current === null || current === item.id ? 1 : 0.59,
              scale: !reduced && current === item.id ? 1.065 : 1,
              y: !reduced && current === item.id ? -4 : 0,
            }"
            :transition="{ type: 'spring', stiffness: 310, damping: 29 }"
          >
            <ProductImage :src="item.photo" alt="" width="1000" height="1000" loading="lazy" />
          </motion.div>
          <UPopover
            :open="current === item.id"
            :content="{ side: 'right', sideOffset: 13, collisionPadding: 16 }"
            :ui="{ content: 'rounded-none bg-paper ring-ink shadow-xl' }"
            @update:open="setOpen(item.id, $event)"
          >
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              icon="i-lucide-plus"
              class="look-point"
              :aria-label="'选购 ' + productName(item.product)"
            />
            <template #content>
              <div class="look-preview">
                <div class="look-preview-info">
                  <ProductImage :src="item.product.thumbnail" alt="" width="64" height="64" />
                  <div>
                    <h3>{{ productName(item.product) }}</h3>
                    <strong class="money">{{ formatPrice(item.product.price) }}</strong>
                  </div>
                </div>
                <div class="look-preview-actions">
                  <RouterLink class="text-link" :to="{ name: 'product', params: { id: item.id } }">
                    查看详情 <UIcon name="i-lucide-arrow-up-right" />
                  </RouterLink>
                  <UButton
                    size="sm"
                    icon="i-lucide-shopping-bag"
                    class="button-action look-add"
                    :disabled="!remaining(item.product)"
                    @click="addItem(item.product, $event)"
                    >{{ remaining(item.product) ? '加入购物袋' : '暂无可加购库存' }}</UButton
                  >
                </div>
              </div>
            </template>
          </UPopover>
        </div>
      </div>
      <ul class="look-list">
        <li v-for="item in lineup" :key="item.id" :data-look-selected="current === item.id">
          <RouterLink :to="{ name: 'product', params: { id: item.id } }">
            <ProductImage
              :src="item.product.thumbnail"
              alt=""
              width="82"
              height="82"
              loading="lazy"
            />
            <span>
              <b>{{ productName(item.product) }}</b>
              <strong class="money">{{ formatPrice(item.product.price) }}</strong>
            </span>
            <UIcon name="i-lucide-arrow-up-right" />
          </RouterLink>
        </li>
      </ul>
    </div>
    <p v-else class="caption py-5" role="status">
      {{ loading ? '正在加载桌面搭配…' : '桌面搭配暂时无法加载。' }}
    </p>
  </section>
</template>

<style scoped>
.look {
  margin-top: clamp(3rem, 4.5vw, 5.4rem);
}
.look-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 15px;
}
.look-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.62fr) minmax(0, 1fr);
}
.look-stage {
  position: relative;
  isolation: isolate;
  min-height: clamp(340px, 29vw, 470px);
  background: #e2e8ed;
}
.look-stage::before {
  content: '';
  position: absolute;
  inset: 60% 0 0;
  background: #d0dbe3;
}
.look-position {
  position: absolute;
  pointer-events: none;
}
.look-position[data-look-selected='true'] {
  z-index: 2;
}
.look-position[data-look-position='laptop'] {
  width: 63%;
  height: 83%;
  left: 21%;
  top: 3%;
  --point-x: 56%;
  --point-y: 41%;
}
.look-position[data-look-position='speaker'] {
  width: 29%;
  height: 52%;
  left: 4%;
  top: 36%;
  --point-x: 49%;
  --point-y: 38%;
}
.look-position[data-look-position='earbuds'] {
  width: 26%;
  height: 45%;
  left: 67%;
  top: 52%;
  --point-x: 55%;
  --point-y: 50%;
}
.look-photo,
.look-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.look-photo img {
  filter: drop-shadow(3px 12px 10px #25394928);
}
.look-point {
  position: absolute;
  pointer-events: auto;
  left: var(--point-x);
  top: var(--point-y);
  min-width: 36px;
  min-height: 36px;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
  background: var(--color-accent);
  box-shadow: 0 0 0 5px #fff9;
}
.look-point:hover,
.look-point[data-state='open'] {
  color: white;
  background: var(--color-ink);
}
.look-point :deep([data-slot='leadingIcon']) {
  transition: rotate 180ms var(--ease-out);
}
.look-point[data-state='open'] :deep([data-slot='leadingIcon']) {
  rotate: 45deg;
}
.look-list {
  display: grid;
  grid-auto-rows: 1fr;
  border: 1px solid var(--color-rule);
  border-left: 0;
}
.look-list li {
  display: grid;
  align-items: stretch;
  transition: background-color 200ms;
}
.look-list li:not(:last-child) {
  border-bottom: 1px solid var(--color-rule);
}
.look-list li[data-look-selected='true'] {
  background: #edf4d6;
  box-shadow: inset 3px 0 var(--color-ink);
}
.look-list a {
  display: grid;
  grid-template-columns: clamp(3rem, 5.7vw, 5.1rem) minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 10px 19px;
  font-size: 14px;
}
.look-list a:hover b {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.look-list a img {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.look-list a span:not([aria-hidden]) {
  display: grid;
  gap: 5px;
}
.look-list strong,
.look-preview strong {
  font-size: 16px;
  font-weight: 760;
  letter-spacing: -0.025em;
}
.look-preview {
  width: min(19rem, calc(100vw - 2rem));
  padding: 12px;
}
.look-preview-info {
  display: grid;
  grid-template-columns: 61px minmax(0, 1fr);
  align-items: center;
  gap: 9px;
}
.look-preview-info img {
  background: var(--stage);
  object-fit: contain;
}
.look-preview-info h3 {
  font-size: 14px;
  line-height: 1.25;
  font-weight: 700;
  margin-bottom: 5px;
}
.look-preview-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 9px;
  gap: 8px;
}
.look-add {
  min-height: 36px;
}
@media (max-width: 767px) {
  .look-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .look-list {
    border-left: 1px solid var(--color-rule);
  }
}
</style>
