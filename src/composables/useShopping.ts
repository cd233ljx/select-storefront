import { ref, shallowRef } from 'vue'
import { useToast } from '@nuxt/ui/composables/useToast'
import type { ProductSummary } from '@/api/products'
import { useCartStore } from '@/stores/cart'
import { productName } from '@/utils/productLocale'

export const bagOpen = ref(false)
export const searchOpen = ref(false)
export const preview = shallowRef<{ product: ProductSummary; origin?: DOMRect } | null>(null)
export const bagPulse = ref(0)
export const addToBagToastId = 'select-cart-added'

async function flyToBag(origin?: Element | null) {
  const pulse = () => bagPulse.value++
  const target = document.querySelector('[data-bag]')
  if (!origin || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return pulse()
  const image = origin.querySelector('img')
  if (!image?.complete || !image.naturalWidth) return pulse()
  const { animate } = await import('motion-v')
  if (!origin.isConnected || !target.isConnected) return pulse()
  const from = origin.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const thumb = document.createElement('img')
  thumb.src = image.currentSrc
  thumb.alt = ''
  thumb.className = 'flying-product'
  const left = Math.min(innerWidth - 56, Math.max(0, from.x + from.width / 2 - 28))
  const top = Math.min(innerHeight - 56, Math.max(0, from.y + from.height / 2 - 28))
  Object.assign(thumb.style, { left: left + 'px', top: top + 'px' })
  document.body.appendChild(thumb)
  try {
    animate(
      thumb,
      {
        x: [0, (to.x + to.width / 2 - left - 28) * 0.38, to.x + to.width / 2 - left - 28],
        y: [0, (to.y + to.height / 2 - top - 28) * 0.5 - 34, to.y + to.height / 2 - top - 28],
        scale: [1, 0.8, 0.22],
        opacity: [1, 0.95, 0.25],
      },
      {
        duration: 0.52,
        ease: 'easeOut',
        onComplete: () => {
          thumb.remove()
          pulse()
        },
      },
    )
  } catch {
    thumb.remove()
    pulse()
  }
}

export function useShopping() {
  const cart = useCartStore()
  const toast = useToast()
  function remaining(p: ProductSummary) {
    return Math.max(0, p.stock - (cart.items.find((item) => item.id === p.id)?.quantity ?? 0))
  }
  function add(p: ProductSummary, quantity = 1, origin?: Element | null) {
    if (!cart.add(p, quantity)) {
      toast.add({ title: '库存不足，请调整数量', color: 'error' })
      return false
    }
    toast.add({
      id: addToBagToastId,
      title: '已加入购物袋',
      description: productName(p),
      icon: 'i-lucide-check',
      duration: 2200,
    })
    void flyToBag(origin).catch(() => bagPulse.value++)
    return true
  }
  return { remaining, add }
}
