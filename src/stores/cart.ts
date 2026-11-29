import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { ProductSummary } from '@/api/products'
import { toCents } from '../utils/currency.ts'

interface CartItem {
  id: number
  title: string
  thumbnail: string
  priceCents: number
  stock: number
  quantity: number
}

function createCartItem(
  { id, title, thumbnail, stock, price }: ProductSummary,
  quantity: number,
): CartItem {
  return { id, title, thumbnail, stock, priceCents: toCents(price), quantity }
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false
  const { id, title, thumbnail, priceCents, stock, quantity } = value as Partial<CartItem>
  return (
    typeof id === 'number' &&
    Number.isSafeInteger(id) &&
    id > 0 &&
    typeof title === 'string' &&
    typeof thumbnail === 'string' &&
    typeof priceCents === 'number' &&
    Number.isSafeInteger(priceCents) &&
    priceCents >= 0 &&
    typeof stock === 'number' &&
    Number.isSafeInteger(stock) &&
    stock >= 0 &&
    Number.isSafeInteger(stock * priceCents) &&
    typeof quantity === 'number' &&
    Number.isSafeInteger(quantity) &&
    quantity > 0
  )
}

function readCart(raw: string): CartItem[] {
  let saved: unknown
  try {
    saved = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(saved)) return []

  const items = new Map<number, CartItem>()
  for (const item of saved) {
    if (isCartItem(item) && item.stock > 0 && !items.has(item.id)) {
      items.set(item.id, { ...item, quantity: Math.min(item.quantity, item.stock) })
    }
  }
  return [...items.values()]
}

export const useCartStore = defineStore('cart', () => {
  const items = useLocalStorage<CartItem[]>('select.cart.v1', [], {
    serializer: { read: readCart, write: JSON.stringify },
    flush: 'sync',
    writeDefaults: false,
  })
  const totalQuantity = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const totalCents = computed(() =>
    items.value.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
  )

  function saveItem(item: CartItem) {
    items.value = items.value.some(({ id }) => id === item.id)
      ? items.value.map((current) => (current.id === item.id ? item : current))
      : [...items.value, item]
  }

  function remove(id: number) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function syncProduct(product: ProductSummary) {
    const current = items.value.find(({ id }) => id === product.id)
    if (!current) return

    const updated = createCartItem(product, Math.min(current.quantity, product.stock))
    if (updated.stock === 0) remove(updated.id)
    else if (
      isCartItem(updated) &&
      (updated.stock !== current.stock ||
        updated.priceCents !== current.priceCents ||
        updated.title !== current.title ||
        updated.thumbnail !== current.thumbnail)
    ) {
      saveItem(updated)
    }
  }

  function add(product: ProductSummary, quantity: number) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return false

    const current = items.value.find((item) => item.id === product.id)
    const next = createCartItem(product, (current?.quantity ?? 0) + quantity)
    if (!isCartItem(next) || next.quantity > next.stock) {
      syncProduct(product)
      return false
    }

    saveItem(next)
    return true
  }

  function setQuantity(id: number, quantity: number) {
    const item = items.value.find((item) => item.id === id)
    if (item && Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= item.stock) {
      saveItem({ ...item, quantity })
    }
  }

  function clear() {
    items.value = []
  }

  return { items, totalQuantity, totalCents, add, setQuantity, remove, clear, syncProduct }
})
