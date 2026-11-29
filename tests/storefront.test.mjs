import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPinia } from 'pinia'
import { cartStorageKey, migrateCartStorage, useCartStore } from '../src/stores/cart.ts'
import { filterProducts } from '../src/utils/catalog.ts'
import { demoRate, priceToFen } from '../src/utils/currency.ts'
import { mainlandCities, mainlandDistricts, validateCheckout } from '../src/utils/checkout.ts'
import { productName, reviewLabel, serviceLabel } from '../src/utils/productLocale.ts'
import { searchPlan } from '../src/utils/productSearch.ts'

const product = {
  id: 1,
  title: 'Test product',
  category: 'furniture',
  thumbnail: '',
  price: 19.99,
  rating: 4.5,
  stock: 3,
}

test('merges repeat purchases, respects stock and multiplies rounded unit fen', () => {
  const cart = useCartStore(createPinia())
  assert.equal(cart.add(product, 2), true)
  assert.equal(cart.add(product, 1), true)
  assert.equal(cart.items.length, 1)
  assert.equal(cart.add(product, 1), false)
  assert.equal(cart.totalQuantity, 3)
  assert.equal(cart.totalFen, 43179)

  cart.setQuantity(product.id, 4)
  cart.setQuantity(product.id, 1.5)
  assert.equal(cart.totalQuantity, 3)
  cart.setQuantity(product.id, 1)
  assert.equal(cart.totalFen, 14393)
  cart.remove(product.id)
  assert.equal(cart.totalFen, 0)
})

test('reconciles a saved cart line with the latest price and stock', () => {
  const cart = useCartStore(createPinia())
  cart.add(product, 3)
  cart.syncProduct({ ...product, price: 9.99, stock: 2 })
  assert.equal(cart.totalQuantity, 2)
  assert.equal(cart.totalFen, 14386)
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
    { category: 'furniture', min: '71.93', max: '143.93', rating: '4.5' },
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

test('accepts only fixed demo rate values and rounds units at the fen boundary', () => {
  assert.equal(demoRate('7.135'), 7.135)
  assert.equal(demoRate('1e9'), 7.2)
  assert.equal(demoRate('0'), 7.2)
  assert.equal(priceToFen(0.01), 7)
  assert.equal(priceToFen(0.03), 22)
})

test('migrates USD cart data once, normalizes inventory and keeps a cleared v2 cart empty', () => {
  const legacyKey = 'select.cart.v1'
  const sofa = {
    id: 12,
    title: 'Annibale Colombo Sofa',
    thumbnail: '',
    stock: 3,
    priceCents: 1999,
    quantity: 5,
  }
  const saved = new Map([[legacyKey, JSON.stringify([null, sofa, sofa, { ...sofa, id: 0 }])]])
  const storage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
  }
  const items = migrateCartStorage(storage)
  assert.deepEqual(items, [
    { id: 12, title: sofa.title, thumbnail: '', stock: 3, usdCents: 1999, quantity: 3 },
  ])
  assert.deepEqual(migrateCartStorage(storage), items)
  storage.setItem(cartStorageKey, '[]')
  assert.deepEqual(migrateCartStorage(storage), [])
  storage.setItem(cartStorageKey, 'invalid')
  assert.deepEqual(migrateCartStorage(storage), [])
})

test('resolves Chinese categories and aliases with original IDs and preserves unknown copy', () => {
  const sofa = { ...product, id: 12, title: 'Annibale Colombo Sofa' }
  const phone = { ...product, id: 123, title: 'iPhone 13 Pro', category: 'smartphones' }
  const caseCover = {
    ...product,
    id: 108,
    title: 'iPhone 12 Silicone Case with MagSafe Plum',
    category: 'mobile-accessories',
  }
  assert.equal(productName(sofa), 'Annibale Colombo 沙发')
  assert.equal(productName({ ...sofa, title: 'A new listing' }), 'A new listing')
  assert.equal(searchPlan('沙发').matches(sofa, new Set()), true)
  assert.equal(searchPlan('手机').matches(caseCover, new Set()), false)
  assert.equal(searchPlan('手机').matches(phone, new Set()), true)
  assert.equal(searchPlan('苹果手机').matches(phone, new Set()), true)
  assert.equal(searchPlan('ｉＰｈｏｎｅ').useCatalog, false)
  assert.equal(searchPlan('ｉＰｈｏｎｅ').apiTerm, 'iphone')
  assert.ok(searchPlan('iPhone').compare(phone, caseCover) < 0)
  assert.equal(serviceLabel('Ships in 1 week'), '1 周内发货')
  assert.equal(reviewLabel('Not as described!'), '与描述不符。')
})

test('validates mainland mobile format and selections across all address levels', () => {
  const address = {
    name: '测试',
    phone: '＋８６ １３８-００１３-８０００',
    province: '广东省',
    city: '广州市',
    district: '海珠区',
    address: '演示路 1 号',
  }
  assert.deepEqual(validateCheckout(address), [])
  assert.deepEqual(mainlandCities('北京市'), ['北京市'])
  assert.ok(mainlandDistricts('北京市', '北京市').includes('东城区'))
  assert.deepEqual(
    validateCheckout({ ...address, phone: '02112345678', district: '东城区' }).map(
      (item) => item.name,
    ),
    ['phone', 'district'],
  )
})
