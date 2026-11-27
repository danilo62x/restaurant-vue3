import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem, Coupon, MenuItem, OrderType } from '@/data/types'

/** Demo coupons. Kept visible in the cart help text. */
export const COUPONS: Record<string, Coupon> = {
  RESTA10: { code: 'RESTA10', percent: 0.1 },
  DELIVERY20: { code: 'DELIVERY20', percent: 0.2 },
}

export const DELIVERY_FEE = 9.9

/** Unit price for a configured item: base + option deltas + add-on prices. */
export function computeUnitPrice(item: MenuItem, options: Record<string, string>, addOns: string[]): number {
  let price = item.price
  for (const group of item.options) {
    const chosen = options[group.id]
    const choice = group.choices.find((c) => c.id === chosen)
    if (choice) price += choice.priceDelta
  }
  for (const id of addOns) {
    const add = item.addOns.find((a) => a.id === id)
    if (add) price += add.price
  }
  return price
}

/** Stable key so identical configurations stack into one line. */
function lineKey(itemId: number, options: Record<string, string>, addOns: string[], note: string): string {
  const opt = Object.entries(options).sort().map(([k, v]) => `${k}:${v}`).join(',')
  const add = [...addOns].sort().join(',')
  return [itemId, opt, add, note.trim().toLowerCase()].join('|')
}

export interface AddInput {
  item: MenuItem
  options: Record<string, string>
  addOns: string[]
  note: string
  qty: number
}

export const useCartStore = defineStore(
  'rt-cart',
  () => {
    const items = ref<CartItem[]>([])
    const orderType = ref<OrderType>('delivery')
    const coupon = ref<Coupon | null>(null)

    function addConfigured({ item, options, addOns, note, qty }: AddInput) {
      const unitPrice = computeUnitPrice(item, options, addOns)
      const id = lineKey(item.id, options, addOns, note)
      const existing = items.value.find((i) => i.id === id)
      if (existing) {
        items.value = items.value.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
      } else {
        const line: CartItem = {
          id,
          itemId: item.id,
          slug: item.slug,
          nameKey: item.slug,
          image: item.image,
          basePrice: item.price,
          options,
          addOns,
          note,
          qty,
          unitPrice,
        }
        items.value = [...items.value, line]
      }
    }
    function removeItem(id: string) {
      items.value = items.value.filter((i) => i.id !== id)
    }
    function setQty(id: string, qty: number) {
      items.value = items.value.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i))
    }
    function increment(id: string) {
      const i = items.value.find((x) => x.id === id)
      if (i) setQty(id, i.qty + 1)
    }
    function decrement(id: string) {
      const i = items.value.find((x) => x.id === id)
      if (i) setQty(id, i.qty - 1)
    }
    function clear() {
      items.value = []
      coupon.value = null
    }
    function setOrderType(type: OrderType) {
      orderType.value = type
    }
    function applyCoupon(code: string): boolean {
      const found = COUPONS[code.trim().toUpperCase()]
      if (!found) return false
      coupon.value = found
      return true
    }
    function removeCoupon() {
      coupon.value = null
    }

    const count = computed(() => items.value.reduce((s, i) => s + i.qty, 0))
    const subtotal = computed(() => items.value.reduce((s, i) => s + i.unitPrice * i.qty, 0))
    const discount = computed(() => (coupon.value ? subtotal.value * coupon.value.percent : 0))
    const deliveryFee = computed(() => {
      if (orderType.value === 'pickup') return 0
      return items.value.length ? DELIVERY_FEE : 0
    })
    const total = computed(() => Math.max(0, subtotal.value - discount.value + deliveryFee.value))

    return {
      items,
      orderType,
      coupon,
      addConfigured,
      removeItem,
      setQty,
      increment,
      decrement,
      clear,
      setOrderType,
      applyCoupon,
      removeCoupon,
      count,
      subtotal,
      discount,
      deliveryFee,
      total,
    }
  },
  {
    persist: { key: 'rt-cart', pick: ['items', 'orderType', 'coupon'] },
  }
)
