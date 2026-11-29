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

export interface ProductSort {
  sortBy: 'price' | 'rating'
  order: 'asc' | 'desc'
}

export interface ProductListRequest extends Partial<ProductSort> {
  keyword?: string
  category?: string
  limit: number
  skip?: number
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
  if (!Array.isArray(data?.products) || !Number.isSafeInteger(data.total) || data.total < 0) {
    throw new Error('Invalid product list response')
  }
  return data
}

export async function getProductCategories(signal: AbortSignal) {
  const { data } = await apiClient.get<ProductCategory[]>('/products/categories', { signal })
  if (
    !Array.isArray(data) ||
    data.some((category) => typeof category?.slug !== 'string' || typeof category.name !== 'string')
  ) {
    throw new Error('Invalid product categories response')
  }
  return data
}

export async function getProduct(id: string, signal: AbortSignal) {
  const { data } = await apiClient.get<Product>(`/products/${encodeURIComponent(id)}`, { signal })
  if (
    data?.id !== Number(id) ||
    !Array.isArray(data.images) ||
    !Array.isArray(data.reviews) ||
    !data.dimensions
  ) {
    throw new Error('Invalid product detail response')
  }
  return data
}
