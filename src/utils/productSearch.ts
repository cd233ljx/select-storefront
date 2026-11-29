import type { ProductSummary } from '../api/products.ts'
import { categories, categoryName } from './collections.ts'
import { productName, tagLabel } from './productLocale.ts'

const normalize = (value: string) =>
  value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
const categoryKey = (value: string) => normalize(value).replace(/[\s-]+/g, '')
const localAliases: Record<string, string> = {
  沙发: 'sofa',
  台灯: 'table lamp',
  口红: 'lipstick',
  唇膏: 'lipstick',
  苹果手机: 'iphone',
  三星: 'samsung',
  无线耳机: 'wireless earphones',
}

function titleRelevance(title: string, keyword: string) {
  const name = normalize(title)
  if (name === keyword) return 3
  if (name.startsWith(keyword)) return 2
  return name.includes(keyword) ? 1 : 0
}

export function searchPlan(keyword: string) {
  const normalized = normalize(keyword)
  const key = categoryKey(keyword)
  const categoryMatches = categories.filter(({ slug, label, aliases }) =>
    [slug, label, ...aliases].some((name) => categoryKey(name) === key),
  )
  const alias = Object.hasOwn(localAliases, normalized) ? localAliases[normalized] : ''
  const apiTerm = alias || categoryMatches[0]?.slug.replaceAll('-', ' ') || normalized
  const score = (product: ProductSummary) =>
    Math.max(
      titleRelevance(product.title, normalized),
      titleRelevance(productName(product), normalized),
    )
  return {
    apiTerm,
    useCatalog: /\p{Script=Han}/u.test(normalized) || categoryMatches.length > 0,
    compare(a: ProductSummary, b: ProductSummary) {
      if (categoryMatches.length) return 0
      const aScore = score(a)
      const bScore = score(b)
      return bScore - aScore || (aScore === 2 ? a.title.length - b.title.length : 0)
    },
    matches(product: ProductSummary, apiIds: ReadonlySet<number>) {
      if (categoryMatches.length)
        return categoryMatches.some(({ slug }) => slug === product.category)
      if (normalized === '苹果手机') {
        return product.category === 'smartphones' && normalize(product.title).includes('iphone')
      }
      const tags = product.tags ?? []
      const index = [
        product.title,
        productName(product),
        product.brand ?? '',
        product.category,
        categoryName(product.category),
        ...tags,
        ...tags.map(tagLabel),
      ].map(normalize)
      const tokens = normalized.split(' ')
      return (
        tokens.every((token) => index.some((field) => field.includes(token))) ||
        (Boolean(alias) && (index.some((field) => field.includes(alias)) || apiIds.has(product.id)))
      )
    },
  }
}
