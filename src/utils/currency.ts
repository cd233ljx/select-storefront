const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatPrice = (price: number) => usd.format(price)
export const toCents = (price: number) => Math.round(price * 100)
export const formatCents = (cents: number) => formatPrice(cents / 100)
