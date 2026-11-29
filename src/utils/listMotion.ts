// Keep outgoing rows in their original cells while siblings move into place.
export function measureLeavingItem(element: Element) {
  if (!(element instanceof HTMLElement)) return
  const { offsetWidth, offsetLeft, offsetTop } = element
  element.style.setProperty('--leave-width', offsetWidth + 'px')
  element.style.setProperty('--leave-left', offsetLeft + 'px')
  element.style.setProperty('--leave-top', offsetTop + 'px')
  element.inert = true
}
