import { useQuery } from '@tanstack/vue-query'
import { toValue, type MaybeRefOrGetter } from 'vue'
import { getProductCategories, getProducts, type ProductListRequest } from '@/api/products'

export function useProductCategories() {
  return useQuery({
    queryKey: ['product-categories'],
    queryFn: ({ signal }) => getProductCategories(signal),
    staleTime: 5 * 60_000,
  })
}

export function useProducts(
  request: MaybeRefOrGetter<ProductListRequest>,
  enabled: MaybeRefOrGetter<boolean> = true,
  retainPrevious = false,
) {
  return useQuery(() => {
    const params = toValue(request)
    return {
      queryKey: ['products', params] as const,
      queryFn: ({ queryKey: [, current], signal }) => getProducts(current, signal),
      enabled: toValue(enabled),
      placeholderData: retainPrevious
        ? (previous, query) => {
            const prior = query?.queryKey[1]
            if (
              prior?.keyword === params.keyword &&
              prior?.category === params.category &&
              prior?.limit === params.limit
            ) {
              return previous
            }
          }
        : undefined,
    }
  })
}
