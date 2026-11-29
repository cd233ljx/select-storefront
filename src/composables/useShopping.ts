import { ref, shallowRef } from 'vue'
import { useToast } from '@nuxt/ui/composables/useToast'
import { createSharedComposable, usePreferredReducedMotion } from '@vueuse/core'
import type { ProductSummary } from '@/api/products'
import { useCartStore } from '@/stores/cart'
import { productName } from '@/utils/productLocale'

export const bagOpen = ref(false)
export const searchOpen = ref(false)
export const preview = shallowRef<{ product: ProductSummary; photoKey: string } | null>(null)
export const detailPhoto = shallowRef<{ product: ProductSummary; photoKey: string } | null>(null)
export const bagTarget = shallowRef<HTMLElement | null>(null)
export const bagPulse = ref(0)
export const addToBagToastId = 'select-cart-added'
export const flightSize = 52
export const bagFlight = shallowRef<{
  id: number
  src: string
  left: number
  top: number
  x: number
  y: number
}>()
let flightId = 0
const useShoppingMotion = createSharedComposable(usePreferredReducedMotion)

export function finishBagFlight(id: number) {
  if (bagFlight.value?.id !== id) return
  bagFlight.value = undefined
  bagPulse.value++
}

function flyToBag(origin?: Element | null) {
  const image =
    origin?.querySelector<HTMLImageElement>('[data-gallery-active] img') ??
    origin?.querySelector('img')
  const target = bagTarget.value
  if (!image?.complete || !image.naturalWidth || !target) return false
  const from = image.getBoundingClientRect()
  if (from.bottom < 0 || from.top >= innerHeight) return false

  const to = target.getBoundingClientRect()
  const half = flightSize / 2
  const left = Math.min(innerWidth - flightSize, Math.max(0, from.x + from.width / 2 - half))
  const top = Math.min(innerHeight - flightSize, Math.max(0, from.y + from.height / 2 - half))
  bagFlight.value = {
    id: ++flightId,
    src: image.currentSrc,
    left,
    top,
    x: to.x + to.width / 2 - left - half,
    y: to.y + to.height / 2 - top - half,
  }
  return true
}

export function useShopping() {
  const cart = useCartStore()
  const toast = useToast()
  const motion = useShoppingMotion()
  function remaining(product: ProductSummary) {
    return Math.max(
      0,
      product.stock - (cart.items.find(({ id }) => id === product.id)?.quantity ?? 0),
    )
  }
  function add(product: ProductSummary, quantity = 1, origin?: Element | null) {
    if (!cart.add(product, quantity)) {
      toast.add({ title: '库存不足，请调整数量', color: 'error' })
      return false
    }
    toast.add({
      id: addToBagToastId,
      title: '已加入购物袋',
      description: productName(product),
      icon: 'i-lucide-check',
      duration: 2400,
      actions: [
        {
          label: '查看购物袋',
          color: 'neutral',
          variant: 'outline',
          onClick: () => {
            bagOpen.value = true
          },
        },
      ],
    })
    if (motion.value === 'reduce' || !flyToBag(origin)) bagPulse.value++
    return true
  }
  return { remaining, add }
}
