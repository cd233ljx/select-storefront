export const currencyLocale = 'zh-CN'
export const cnyFormat = { style: 'currency', currency: 'CNY' } as const
const formatter = new Intl.NumberFormat(currencyLocale, cnyFormat)
const rateScale = 10_000

export function demoRate(value?: string) {
  const input = value?.trim() ?? ''
  const rate = Number(input)
  return /^\d{1,3}(?:\.\d{1,4})?$/.test(input) && rate > 0 && rate <= 100 ? rate : 7.2
}

export const cnyPerUsd = demoRate(import.meta.env?.VITE_DEMO_CNY_PER_USD)
const rateUnits = BigInt(Math.round(cnyPerUsd * rateScale))

export const toMinorUnits = (amount: number) => Math.round(amount * 100)

export function usdCentsToFen(cents: number) {
  if (!Number.isSafeInteger(cents) || cents < 0) return NaN
  const rounded = (BigInt(cents) * rateUnits + BigInt(rateScale / 2)) / BigInt(rateScale)
  return Number(rounded)
}

export const priceToFen = (usd: number) => usdCentsToFen(toMinorUnits(usd))
export const formatFen = (fen: number) => formatter.format(fen / 100)
export const formatPrice = (usd: number) => formatFen(priceToFen(usd))
export const formatYuan = (yuan: number) => formatFen(toMinorUnits(yuan))
