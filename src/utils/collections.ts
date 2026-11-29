export const departments = [
  {
    name: '家居日用',
    links: [
      { slug: 'furniture', label: '家具', aliases: ['家私', 'furnishings'] },
      { slug: 'home-decoration', label: '家居摆件', aliases: ['装饰', '家居装饰', 'home decor'] },
      {
        slug: 'kitchen-accessories',
        label: '厨房用品',
        aliases: ['厨具', '厨房器物', 'kitchenware'],
      },
      { slug: 'groceries', label: '食品与日用', aliases: ['食品', '日用百货', 'grocery'] },
    ],
  },
  {
    name: '美妆香氛',
    links: [
      {
        slug: 'fragrances',
        label: '香水',
        aliases: ['香氛', '香薰', 'fragrance', 'perfume', 'perfumes'],
      },
      {
        slug: 'beauty',
        label: '彩妆',
        aliases: ['化妆品', '美妆', '美妆护理', 'cosmetics', 'makeup'],
      },
      { slug: 'skin-care', label: '护肤与个护', aliases: ['护肤', '个护', '肌肤护理', 'skincare'] },
    ],
  },
  {
    name: '数码办公',
    links: [
      {
        slug: 'smartphones',
        label: '手机',
        aliases: ['智能手机', '手机整机', 'smartphone', 'phone', 'phones'],
      },
      {
        slug: 'laptops',
        label: '笔记本电脑',
        aliases: ['笔记本', '电脑', '手提电脑', 'laptop', 'notebook'],
      },
      { slug: 'tablets', label: '平板电脑', aliases: ['平板', 'tablet'] },
      { slug: 'mobile-accessories', label: '数码配件', aliases: ['手机配件', 'phone accessories'] },
    ],
  },
  {
    name: '服饰配件',
    links: [
      { slug: 'mens-shirts', label: '男士上衣', aliases: ['男装上衣', '男士衬衫'] },
      { slug: 'mens-shoes', label: '男鞋', aliases: ['男士鞋履'] },
      {
        slug: 'mens-watches',
        label: '男士腕表',
        aliases: ['男表', '腕表', '手表', 'watch', 'watches'],
      },
      { slug: 'tops', label: '休闲裙装', aliases: ['休闲裙'] },
      { slug: 'womens-dresses', label: '女装裙服', aliases: ['女士裙装', '女装'] },
      { slug: 'womens-shoes', label: '女鞋', aliases: ['女士鞋履'] },
      { slug: 'womens-bags', label: '女包', aliases: ['女士包袋', '包袋', '手袋', 'bags'] },
      { slug: 'womens-jewellery', label: '女士首饰', aliases: ['首饰', '珠宝', 'jewelry'] },
      {
        slug: 'womens-watches',
        label: '女士腕表',
        aliases: ['女表', '腕表', '手表', 'watch', 'watches'],
      },
      { slug: 'sunglasses', label: '太阳镜', aliases: ['墨镜', '太阳眼镜'] },
    ],
  },
  {
    name: '运动出行',
    links: [
      { slug: 'sports-accessories', label: '运动用品', aliases: ['体育用品', 'sports equipment'] },
      { slug: 'motorcycle', label: '摩托车', aliases: ['机车', 'motorcycles'] },
      { slug: 'vehicle', label: '汽车', aliases: ['车', '车辆', 'cars', 'vehicles'] },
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

export const picks = [47, 6, 101, 94, 173, 46, 12, 14]
