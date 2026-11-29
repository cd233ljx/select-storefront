import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { ProductSummary } from '@/api/products'
import { toMinorUnits, usdCentsToFen } from '../utils/currency.ts'

export const cartStorageKey = 'select.cart.v2'
const legacyCartStorageKey = 'select.cart.v1'

export interface CartItem {
  id: number
  title: string
  thumbnail: string
  usdCents: number
  stock: number
  quantity: number
}

function createCartItem(
  { id, title, thumbnail, stock, price }: ProductSummary,
  quantity: number,
): CartItem {
  return { id, title, thumbnail, stock, usdCents: toMinorUnits(price), quantity }
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false
  const { id, title, thumbnail, usdCents, stock, quantity } = value as Partial<CartItem>
  return (
    typeof id === 'number' &&
    Number.isSafeInteger(id) &&
    id > 0 &&
    typeof title === 'string' &&
    typeof thumbnail === 'string' &&
    typeof usdCents === 'number' &&
    Number.isSafeInteger(usdCents) &&
    usdCents >= 0 &&
    typeof stock === 'number' &&
    Number.isSafeInteger(stock) &&
    stock >= 0 &&
    Number.isSafeInteger(stock * usdCentsToFen(usdCents)) &&
    typeof quantity === 'number' &&
    Number.isSafeInteger(quantity) &&
    quantity > 0
  )
}

function readCart(raw: string, legacy = false): CartItem[] {
  let saved: unknown
  try {
    saved = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(saved)) return []

  const items = new Map<number, CartItem>()
  let total = 0
  for (const row of saved) {
    if (!row || typeof row !== 'object') continue
    const item = {
      id: row.id,
      title: row.title,
      thumbnail: row.thumbnail,
      stock: row.stock,
      quantity: row.quantity,
      usdCents: legacy ? row.priceCents : row.usdCents,
    }
    if (isCartItem(item) && item.stock > 0 && !items.has(item.id)) {
      const quantity = Math.min(item.quantity, item.stock)
      const nextTotal = total + usdCentsToFen(item.usdCents) * quantity
      if (!Number.isSafeInteger(nextTotal)) continue
      total = nextTotal
      items.set(item.id, { ...item, quantity })
    }
  }
  return [...items.values()]
}

export function migrateCartStorage(storage: Pick<Storage, 'getItem' | 'setItem'>): CartItem[] {
  const current = storage.getItem(cartStorageKey)
  if (current !== null) return readCart(current)
  const legacy = storage.getItem(legacyCartStorageKey)
  if (legacy === null) return []

  const items = readCart(legacy, true)
  try {
    storage.setItem(cartStorageKey, JSON.stringify(items))
  } catch {
    // Keep the recovered lines available for the current session if storage is full.
  }
  return items
}

function initialCart() {
  try {
    return typeof window === 'undefined' ? [] : migrateCartStorage(window.localStorage)
  } catch {
    return []
  }
}

export const useCartStore = defineStore('cart', () => {
  const items = useLocalStorage<CartItem[]>(cartStorageKey, initialCart(), {
    serializer: { read: readCart, write: JSON.stringify },
    flush: 'sync',
    writeDefaults: false,
  })
  const totalQuantity = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const totalFen = computed(() =>
    items.value.reduce((sum, item) => sum + usdCentsToFen(item.usdCents) * item.quantity, 0),
  )

  function canSave(item: CartItem) {
    const otherLines = items.value.filter(({ id }) => id !== item.id)
    const otherTotal = otherLines.reduce(
      (sum, line) => sum + usdCentsToFen(line.usdCents) * line.quantity,
      0,
    )
    return Number.isSafeInteger(otherTotal + usdCentsToFen(item.usdCents) * item.quantity)
  }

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
      canSave(updated) &&
      (updated.stock !== current.stock ||
        updated.usdCents !== current.usdCents ||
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
    if (!isCartItem(next) || next.quantity > next.stock || !canSave(next)) {
      syncProduct(product)
      return false
    }

    saveItem(next)
    return true
  }

  function setQuantity(id: number, quantity: number) {
    const item = items.value.find((item) => item.id === id)
    if (item && Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= item.stock) {
      const next = { ...item, quantity }
      if (canSave(next)) saveItem(next)
    }
  }

  function clear() {
    items.value = []
  }

  return { items, totalQuantity, totalFen, add, setQuantity, remove, clear, syncProduct }
})
