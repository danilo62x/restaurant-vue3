<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: auth.user?.name ?? '' })" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatsCard :title="t('dashboard.kpis.revenue')" :value="formatPrice(metrics.revenueToday, locale)" icon="dollar" accent="brand" trend="up" trend-value="14%" />
      <StatsCard :title="t('dashboard.kpis.orders')" :value="metrics.ordersToday" icon="inbox" accent="info" trend="up" trend-value="8%" />
      <StatsCard :title="t('dashboard.kpis.avgTicket')" :value="formatPrice(metrics.avgTicket, locale)" icon="ticket" accent="success" trend="up" trend-value="3%" />
      <StatsCard :title="t('dashboard.kpis.items')" :value="metrics.itemsSold" icon="utensils" accent="warning" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.salesTitle') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="area"
            :height="300"
            :series="[
              { name: t('dashboard.revenueLegend'), data: SALES_SERIES.revenue },
              { name: t('dashboard.ordersLegend'), data: SALES_SERIES.orders },
            ]"
            :options="salesOptions"
          />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topTitle') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="bar"
            :height="300"
            :series="[{ name: t('dashboard.soldLegend'), data: TOP_ITEMS.map((i) => i.sold) }]"
            :options="topOptions"
          />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentOrders') }}</h3>
          <RouterLink to="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.code') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.customer') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.status') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.time') }}</th>
                <th class="pb-2 text-right font-medium">{{ t('kds.columns.total') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="o in recent" :key="o.code" class="border-b border-themed last:border-0">
                <td class="py-3 pr-4 font-medium text-heading">{{ o.code }}</td>
                <td class="py-3 pr-4 text-muted">{{ o.customer }}</td>
                <td class="py-3 pr-4"><StatusPill :status="o.status" size="sm" /></td>
                <td class="py-3 pr-4 text-muted">{{ formatTime(o.createdAt, locale) }}</td>
                <td class="py-3 text-right font-semibold text-heading">{{ formatPrice(o.total, locale) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topRanking') }}</h3>
        <ul class="mt-4 space-y-4">
          <li v-for="(item, i) in TOP_ITEMS" :key="item.itemId" class="flex items-center gap-3">
            <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15">{{ i + 1 }}</span>
            <div class="flex-1">
              <p class="text-sm font-medium text-heading">{{ t(`menu.items.${item.nameKey}.name`) }}</p>
              <p class="text-xs text-muted">{{ t('dashboard.unitsSold', { count: item.sold }) }}</p>
            </div>
            <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ formatCompact(item.revenue, locale) }}</span>
          </li>
        </ul>
        <div class="mt-5 flex items-center gap-2 rounded-xl bg-success-50 p-3 text-sm dark:bg-success-500/10">
          <IconBase name="check-circle" :size="18" class="text-success-600" />
          <span class="text-success-700 dark:text-success-500">{{ t('dashboard.kitchenOk', { count: metrics.activeOrders }) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useRestaurantStore } from '@/stores/restaurant'
import { SALES_SERIES, TOP_ITEMS } from '@/data/orders'
import { computeMetrics } from '@/data/query'
import { formatPrice, formatCompact, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import StatsCard from '@/components/ui/StatsCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import StatusPill from '@/components/restaurant/StatusPill.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))
const auth = useAuthStore()
const store = useRestaurantStore()

const metrics = computed(() => computeMetrics(store.orders))
const recent = computed(() =>
  [...store.orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)
)

const salesOptions = computed<ApexOptions>(() => ({
  chart: { type: 'area' },
  xaxis: { categories: SALES_SERIES.categories },
  yaxis: { labels: { formatter: (v) => formatCompact(v, locale.value) } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  legend: { show: true, position: 'top' },
  colors: ['#465fff', '#12b76a'],
}))

const topOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar' },
  plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '62%' } },
  xaxis: { categories: TOP_ITEMS.map((i) => t(`menu.items.${i.nameKey}.name`)) },
  colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438'],
  legend: { show: false },
  dataLabels: { enabled: true },
}))
</script>
