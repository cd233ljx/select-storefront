import type { ProductSort, ProductSummary } from '@/api/products'
import { toCents } from './currency.ts'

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
  const minimum = toCents(Number(min))
  const maximum = max ? toCents(Number(max)) : Infinity
  const minimumRating = Number(rating)
  const matches = products.filter((product) => {
    const price = toCents(product.price)
    return (
      (!category || product.category === category) &&
      price >= minimum &&
      price <= maximum &&
      product.rating >= minimumRating
    )
  })
  if (sort) {
    const { sortBy, order } = sort
    matches.sort((a, b) => (order === 'asc' ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy]))
  }
  return matches
}
