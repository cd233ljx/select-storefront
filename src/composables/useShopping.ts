import { ref, shallowRef } from 'vue'
import { useToast } from '@nuxt/ui/composables/useToast'
import type { ProductSummary } from '@/api/products'
import { useCartStore } from '@/stores/cart'

export const bagOpen = ref(false)
export const searchOpen = ref(false)
export const preview = shallowRef<ProductSummary | null>(null)

async function flyToBag(origin?: Element | null) {
  const target = document.querySelector('[data-bag]')
  if (!origin || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const image = origin.querySelector('img')
  if (!image?.complete || !image.naturalWidth) return
  const { animate } = await import('motion-v')
  if (!origin.isConnected || !target.isConnected) return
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
        x: to.x + to.width / 2 - left - 28,
        y: to.y + to.height / 2 - top - 28,
        scale: [1, 0.28],
        opacity: [1, 0.5],
      },
      { duration: 0.48, ease: 'easeInOut', onComplete: () => thumb.remove() },
    )
  } catch {
    thumb.remove()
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
      title: '已加入购物袋',
      description: p.title,
      icon: 'i-lucide-check',
      duration: 2200,
    })
    void flyToBag(origin).catch(() => {
      /* Cart updates are independent of animation availability. */
    })
    return true
  }
  return { remaining, add }
}
