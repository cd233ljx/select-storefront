import { watch } from 'vue'
import { useRoute } from 'vue-router'

// Programmatic dialogs have no DialogTrigger for the library to focus on close.
export function useDialogFocus(open: () => boolean, fallback?: string) {
  const route = useRoute()
  let previous: HTMLElement | null = null
  let path = ''
  watch(
    open,
    (value) => {
      if (!value) return
      path = route.fullPath
      previous =
        document.activeElement instanceof HTMLElement && document.activeElement !== document.body
          ? document.activeElement
          : null
    },
    { flush: 'sync' },
  )
  return {
    onCloseAutoFocus(event: Event) {
      event.preventDefault()
      const trigger = previous?.isConnected
        ? previous
        : fallback
          ? document.querySelector<HTMLElement>(fallback)
          : null
      const target =
        path === route.fullPath && trigger ? trigger : document.getElementById('main-content')
      target?.focus({ preventScroll: true })
    },
  }
}
