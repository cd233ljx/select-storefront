import { apiClient } from './client'
import { sortProducts } from '../utils/catalog'
import { searchPlan } from '../utils/productSearch'

export interface ProductSummary {
  id: number
  title: string
  category: string
  price: number
  rating: number
  stock: number
  thumbnail: string
  brand?: string
  discountPercentage?: number
  availabilityStatus?: string
  tags?: string[]
}

export interface Product extends ProductSummary {
  description: string
  images: string[]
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
  if (keyword) {
    const plan = searchPlan(keyword)
    const [remote, catalog] = await Promise.all([
      getProductPage('/products/search', { keyword: plan.apiTerm, limit: 0 }, signal),
      plan.useCatalog ? getProductPage('/products', { limit: 0 }, signal) : undefined,
    ])
    const remoteIds = new Set(remote.products.map(({ id }) => id))
    const matches = catalog
      ? catalog.products.filter((product) => plan.matches(product, remoteIds))
      : remote.products
    if (sortBy && order) sortProducts(matches, { sortBy, order })
    else matches.sort(plan.compare)
    return {
      products: matches.slice(skip, limit ? skip + limit : undefined),
      total: matches.length,
      skip,
      limit,
    }
  }
  const path = category ? `/products/category/${encodeURIComponent(category)}` : '/products'
  return getProductPage(path, request, signal)
}

async function getProductPage(path: string, request: ProductListRequest, signal: AbortSignal) {
  const { keyword, limit, skip = 0, sortBy, order } = request
  const { data } = await apiClient.get<ProductPage>(path, {
    params: {
      q: keyword,
      limit,
      skip,
      sortBy,
      order,
      select:
        'id,title,category,price,rating,stock,thumbnail,brand,discountPercentage,availabilityStatus,tags',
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
