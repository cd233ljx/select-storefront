import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import type { ProductSummary } from '@/api/products'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = useLocalStorage<ProductSummary[]>('select.wishlist.v1', [], {
    serializer: {
      read(raw) {
        try {
          const rows: unknown = JSON.parse(raw)
          return Array.isArray(rows)
            ? rows.filter(
                (p) =>
                  p &&
                  Number.isSafeInteger(p.id) &&
                  p.id > 0 &&
                  ['title', 'thumbnail', 'category'].every((key) => typeof p[key] === 'string') &&
                  [p.price, p.rating, p.stock].every(Number.isFinite) &&
                  p.price >= 0 &&
                  Number.isSafeInteger(p.stock) &&
                  p.stock >= 0,
              )
            : []
        } catch {
          return []
        }
      },
      write: JSON.stringify,
    },
    flush: 'sync',
    writeDefaults: false,
  })
  function contains(id: number) {
    return items.value.some((p) => p.id === id)
  }
  function toggle({
    id,
    title,
    thumbnail,
    category,
    rating,
    price,
    stock,
    brand,
    discountPercentage,
    availabilityStatus,
  }: ProductSummary) {
    items.value = contains(id)
      ? items.value.filter((p) => p.id !== id)
      : [
          ...items.value,
          {
            id,
            title,
            thumbnail,
            category,
            rating,
            price,
            stock,
            brand,
            discountPercentage,
            availabilityStatus,
          },
        ]
  }
  return { items, contains, toggle }
})
