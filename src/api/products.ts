import { apiClient } from './client'

export interface ProductSummary {
  id: number
  title: string
  category: string
  price: number
  rating: number
  stock: number
  thumbnail: string
}

export interface Product extends ProductSummary {
  description: string
  images: string[]
  brand?: string
  discountPercentage?: number
  sku: string
  weight: number
  dimensions: { width: number; height: number; depth: number }
  warrantyInformation: string
  shippingInformation: string
  returnPolicy: string
  reviews: { rating: number; comment: string; date: string; reviewerName: string }[]
}

export interface ProductCategory {
  slug: string
  name: string
  url: string
}

interface ProductPage {
  products: ProductSummary[]
  total: number
  skip: number
  limit: number
}

export interface ProductListRequest {
  keyword?: string
  category?: string
  limit: number
  skip?: number
  sortBy?: 'price' | 'rating'
  order?: 'asc' | 'desc'
}

export async function getProducts(request: ProductListRequest, signal: AbortSignal) {
  const { keyword, category, limit, skip = 0, sortBy, order } = request
  let path = '/products'
  if (keyword) path += '/search'
  else if (category) path += `/category/${encodeURIComponent(category)}`

  const { data } = await apiClient.get<ProductPage>(path, {
    params: {
      q: keyword,
      limit,
      skip,
      sortBy,
      order,
      select: 'id,title,category,price,rating,stock,thumbnail',
    },
    signal,
  })
  return data
}

export async function getProductCategories(signal: AbortSignal) {
  const { data } = await apiClient.get<ProductCategory[]>('/products/categories', { signal })
  return data
}

export async function getProduct(id: string, signal: AbortSignal) {
  const { data } = await apiClient.get<Product>(`/products/${encodeURIComponent(id)}`, { signal })
  return data
}
