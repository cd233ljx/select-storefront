import type { ProductSort, ProductSummary } from '@/api/products'
import { priceToFen, toMinorUnits } from './currency.ts'

interface CatalogFilters {
  category: string
  min: string
  max: string
  rating: string
}

export function filterProducts(
  products: ProductSummary[],
  { category, min, max, rating }: CatalogFilters,
  sort?: ProductSort,
) {
  const minimum = toMinorUnits(Number(min))
  const maximum = max ? toMinorUnits(Number(max)) : Infinity
  const minimumRating = Number(rating)
  const matches = products.filter((product) => {
    const price = priceToFen(product.price)
    return (
      (!category || product.category === category) &&
      price >= minimum &&
      price <= maximum &&
      product.rating >= minimumRating
    )
  })
  if (sort) {
    sortProducts(matches, sort)
  }
  return matches
}

export function sortProducts(products: ProductSummary[], { sortBy, order }: ProductSort) {
  const metric = (product: ProductSummary) =>
    sortBy === 'price' ? priceToFen(product.price) : product.rating
  const direction = order === 'asc' ? 1 : -1
  return products.sort((a, b) => direction * (metric(a) - metric(b)))
}
