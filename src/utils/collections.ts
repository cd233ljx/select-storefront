export const departments = [
  {
    name: '家与生活',
    links: [
      { slug: 'furniture', label: '家具', icon: 'i-lucide-armchair' },
      { slug: 'home-decoration', label: '家居摆件', icon: 'i-lucide-lamp-desk' },
      { slug: 'kitchen-accessories', label: '厨房器物', icon: 'i-lucide-cooking-pot' },
    ],
  },
  {
    name: '气味与护理',
    links: [
      { slug: 'fragrances', label: '香氛', icon: 'i-lucide-flower-2' },
      { slug: 'beauty', label: '美妆护理', icon: 'i-lucide-sparkles' },
      { slug: 'skin-care', label: '肌肤护理', icon: 'i-lucide-droplets' },
    ],
  },
  {
    name: '随身配饰',
    links: [
      { slug: 'mens-watches', label: '腕表', icon: 'i-lucide-watch' },
      { slug: 'womens-bags', label: '包袋', icon: 'i-lucide-shopping-bag' },
      { slug: 'sunglasses', label: '太阳镜', icon: 'i-lucide-glasses' },
    ],
  },
]
export const categories = departments.flatMap((group) => group.links)
export function categoryName(slug: string, fallback = slug.replaceAll('-', ' ')) {
  return categories.find((item) => item.slug === slug)?.label ?? fallback
}
export function categoryRoute(category: string) {
  return { name: 'products', query: { category } }
}
export const picks = [14, 6, 94, 47, 173, 155, 46, 12]
