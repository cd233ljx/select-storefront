import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { getProductCategories, getProducts, type ProductListRequest } from '@/api/products'

export function useProductCategories() {
  return useQuery({
    queryKey: ['product-categories'],
    queryFn: ({ signal }) => getProductCategories(signal),
  })
}

export function useProducts(
  request: MaybeRefOrGetter<ProductListRequest>,
  enabled: MaybeRefOrGetter<boolean> = true,
  retainPrevious = false,
) {
  return useQuery({
    queryKey: computed(() => ['products', toValue(request)] as const),
    queryFn: ({ queryKey: [, params], signal }) => getProducts(params, signal),
    enabled,
    placeholderData: retainPrevious ? keepPreviousData : undefined,
  })
}
