import rawRegions from '../data/mainland-regions.json' with { type: 'json' }

const regions: Record<string, Record<string, string[]>> = rawRegions

export const mainlandProvinces = Object.keys(regions)

function citiesOf(province: string) {
  return Object.hasOwn(regions, province) ? regions[province] : {}
}

export function mainlandCities(province: string) {
  return Object.keys(citiesOf(province))
}

export function mainlandDistricts(province: string, city: string) {
  const cities = citiesOf(province)
  return Object.hasOwn(cities, city) ? cities[city]! : []
}

export interface CheckoutAddress {
  name: string
  phone: string
  province: string
  city: string
  district: string
  address: string
}

export function validateCheckout(form: Partial<CheckoutAddress>) {
  const errors: { name: keyof CheckoutAddress; message: string }[] = []
  const province = form.province ?? ''
  const city = form.city ?? ''
  const phone = form.phone?.normalize('NFKC').replace(/[\s-]/g, '').replace(/^\+86/, '') ?? ''
  if (!form.name?.trim()) errors.push({ name: 'name', message: '请填写收货人姓名' })
  if (!/^1[3-9]\d{9}$/.test(phone))
    errors.push({ name: 'phone', message: '请输入有效的中国大陆 11 位手机号' })
  if (!mainlandProvinces.includes(province))
    errors.push({ name: 'province', message: '请选择省份' })
  if (!mainlandCities(province).includes(city)) errors.push({ name: 'city', message: '请选择城市' })
  if (!mainlandDistricts(province, city).includes(form.district ?? ''))
    errors.push({ name: 'district', message: '请选择区县' })
  if (!form.address?.trim())
    errors.push({ name: 'address', message: '请填写街道、门牌号等详细地址' })
  return errors
}
