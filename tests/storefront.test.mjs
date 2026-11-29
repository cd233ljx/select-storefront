import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPinia } from 'pinia'
import { useCartStore } from '../src/stores/cart.ts'
import { filterProducts } from '../src/utils/catalog.ts'

const product = {
  id: 1,
  title: 'Test product',
  category: 'furniture',
  thumbnail: '',
  price: 19.99,
  rating: 4.5,
  stock: 3,
}

test('merges repeat purchases, respects stock and calculates totals in cents', () => {
  const cart = useCartStore(createPinia())
  assert.equal(cart.add(product, 2), true)
  assert.equal(cart.add(product, 1), true)
  assert.equal(cart.items.length, 1)
  assert.equal(cart.add(product, 1), false)
  assert.equal(cart.totalQuantity, 3)
  assert.equal(cart.totalCents, 5997)

  cart.setQuantity(product.id, 4)
  cart.setQuantity(product.id, 1.5)
  assert.equal(cart.totalQuantity, 3)
  cart.setQuantity(product.id, 1)
  assert.equal(cart.totalCents, 1999)
  cart.remove(product.id)
  assert.equal(cart.totalCents, 0)
})

test('reconciles a saved cart line with the latest price and stock', () => {
  const cart = useCartStore(createPinia())
  cart.add(product, 3)
  cart.syncProduct({ ...product, price: 9.99, stock: 2 })
  assert.equal(cart.totalQuantity, 2)
  assert.equal(cart.totalCents, 1998)
  cart.syncProduct({ ...product, stock: 0 })
  assert.equal(cart.items.length, 0)
  assert.equal(cart.add({ ...product, stock: 0 }, 1), false)
  cart.add(product, 1)
  cart.clear()
  assert.equal(cart.totalQuantity, 0)
})

test('applies category, inclusive price and rating filters before sorting', () => {
  const candidates = [
    product,
    { ...product, id: 2, price: 9.99, rating: 4.7 },
    { ...product, id: 3, price: 9.98 },
    { ...product, id: 4, rating: 4.49 },
    { ...product, id: 5, category: 'beauty' },
    { ...product, id: 6, price: 20 },
  ]
  const filtered = filterProducts(
    candidates,
    { category: 'furniture', min: '9.99', max: '19.99', rating: '4.5' },
    { sortBy: 'price', order: 'asc' },
  )
  assert.deepEqual(
    filtered.map(({ id }) => id),
    [2, 1],
  )
  assert.deepEqual(
    candidates.map(({ id }) => id),
    [1, 2, 3, 4, 5, 6],
  )
})
