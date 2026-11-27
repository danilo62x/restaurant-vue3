<template>
  <div>
    <PageHeader :title="t('kds.title')" :subtitle="t('kds.subtitle')">
      <template #action>
        <div class="flex gap-1 rounded-lg border border-themed p-1">
          <button
            v-for="f in filters"
            :key="f"
            type="button"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition"
            :class="typeFilter === f ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'"
            @click="typeFilter = f"
          >
            {{ f === 'all' ? t('kds.allTypes') : t(`orderType.${f}`) }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div class="flex gap-4 overflow-x-auto pb-4">
      <div
        v-for="status in COLUMNS"
        :key="status"
        class="flex w-80 shrink-0 flex-col rounded-2xl border border-themed bg-card-bg surface-card p-3"
      >
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-lg"
              :style="{ backgroundColor: `${STATUS_META[status].color}1a`, color: STATUS_META[status].color }"
            >
              <IconBase :name="STATUS_META[status].icon" :size="15" />
            </span>
            <span class="text-sm font-semibold text-heading">{{ t(`orderStatus.${status}`) }}</span>
          </div>
          <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
            {{ grouped[status].length }}
          </span>
        </div>

        <div class="flex flex-1 flex-col gap-3 overflow-y-auto no-scrollbar" style="min-height: 80px">
          <OrderCard v-for="order in grouped[status]" :key="order.code" :order="order" @advance="handleAdvance" />
          <div
            v-if="grouped[status].length === 0"
            class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-xs text-muted"
          >
            {{ t('kds.emptyColumn') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { useUiStore } from '@/stores/ui'
import { ordersByStatus } from '@/data/query'
import { STATUS_META } from '@/data/orders'
import type { OrderStatus, OrderType } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import OrderCard from '@/components/restaurant/OrderCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const COLUMNS: OrderStatus[] = ['received', 'preparing', 'ready', 'on_the_way', 'delivered']
const filters: (OrderType | 'all')[] = ['all', 'delivery', 'pickup']

const { t } = useI18n()
usePageTitle(computed(() => t('kds.title')))
const store = useRestaurantStore()
const ui = useUiStore()

const typeFilter = ref<OrderType | 'all'>('all')

const filtered = computed(() =>
  typeFilter.value === 'all' ? store.orders : store.orders.filter((o) => o.type === typeFilter.value)
)
const grouped = computed(() => ordersByStatus(filtered.value))

function handleAdvance(code: string) {
  const order = store.orders.find((o) => o.code === code)
  store.advanceOrderStatus(code)
  if (order) ui.notifySuccess(t('kds.advanced', { code }))
}
</script>
