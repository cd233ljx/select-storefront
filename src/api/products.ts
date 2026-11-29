import { apiClient } from './client'

interface ProductSummary {
  id: number
  title: string
  price: number
  thumbnail: string
}

interface Product extends ProductSummary {
  description: string
  images: string[]
}

export async function getFurniture(signal: AbortSignal) {
  const { data } = await apiClient.get<{ products: ProductSummary[] }>(
    '/products/category/furniture',
    {
      params: { select: 'id,title,price,thumbnail' },
      signal,
    },
  )
  return data.products
}

export async function getProduct(id: string, signal: AbortSignal) {
  const { data } = await apiClient.get<Product>(`/products/${encodeURIComponent(id)}`, { signal })
  return data
}
