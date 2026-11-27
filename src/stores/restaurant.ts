import { defineStore } from 'pinia'
import { ref } from 'vue'
import { MENU_ITEMS, photoUrl } from '@/data/menu'
import { ORDERS, nextStatus } from '@/data/orders'
import type { CartItem, MenuItem, Order, OrderType, PaymentMethod } from '@/data/types'

const img = (seed: string) => photoUrl(seed, 0)

export interface PlaceOrderInput {
  customer: string
  phone: string
  address?: string
  type: OrderType
  lines: CartItem[]
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
}

let itemSeq = 1000
let orderSeq = 4826

export const useRestaurantStore = defineStore(
  'rt-data',
  () => {
    const items = ref<MenuItem[]>(MENU_ITEMS)
    const orders = ref<Order[]>(ORDERS)

    function addItem(
      data: Omit<MenuItem, 'id' | 'image' | 'options' | 'addOns' | 'related' | 'rating' | 'prepMinutes'>
    ): MenuItem {
      const id = ++itemSeq
      const item: MenuItem = {
        ...data,
        id,
        image: img(data.slug || `item${id}`),
        rating: 4.5,
        prepMinutes: 20,
        options: [],
        addOns: [],
        related: [],
      }
      items.value = [item, ...items.value]
      return item
    }
    function updateItem(id: number, patch: Partial<MenuItem>) {
      items.value = items.value.map((i) => (i.id === id ? { ...i, ...patch } : i))
    }
    function toggleAvailable(id: number) {
      items.value = items.value.map((i) => (i.id === id ? { ...i, available: !i.available } : i))
    }
    function removeItem(id: number) {
      items.value = items.value.filter((i) => i.id !== id)
    }

    /** Advance an order to the next status in the flow (KDS "próximo" button). */
    function advanceOrderStatus(code: string) {
      orders.value = orders.value.map((o) => {
        if (o.code !== code) return o
        const next = nextStatus(o.status, o.type)
        return next ? { ...o, status: next } : o
      })
    }
    function placeOrder(input: PlaceOrderInput): Order {
      const code = `RT-${++orderSeq}`
      const order: Order = {
        code,
        type: input.type,
        status: 'received',
        customer: input.customer,
        phone: input.phone,
        address: input.address,
        lines: input.lines.map((l) => ({
          itemId: l.itemId,
          nameKey: l.nameKey,
          qty: l.qty,
          unitPrice: l.unitPrice,
          options: l.options,
          addOns: l.addOns,
          note: l.note,
        })),
        subtotal: input.subtotal,
        deliveryFee: input.deliveryFee,
        discount: input.discount,
        total: input.total,
        createdAt: new Date().toISOString(),
        etaMinutes: input.type === 'delivery' ? 45 : 25,
        paymentMethod: input.paymentMethod,
      }
      orders.value = [order, ...orders.value]
      return order
    }

    function reset() {
      items.value = MENU_ITEMS
      orders.value = ORDERS
    }

    return {
      items,
      orders,
      addItem,
      updateItem,
      toggleAvailable,
      removeItem,
      advanceOrderStatus,
      placeOrder,
      reset,
    }
  },
  {
    persist: { key: 'rt-data' },
  }
)
