<template>
  <div v-if="!order" class="mx-auto max-w-3xl px-4 py-20">
    <EmptyState icon="search" :title="t('track.notFound')" :description="t('track.notFoundDesc')">
      <template #action>
        <RouterLink to="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {{ t('nav.menu') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="surface-card rounded-2xl border p-6 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-themed pb-5">
        <div>
          <p class="text-sm text-muted">{{ t('track.orderCode') }}</p>
          <h1 class="text-title-sm font-bold text-heading">{{ order.code }}</h1>
        </div>
        <div class="text-right">
          <p class="flex items-center gap-1.5 text-sm font-medium text-brand-600">
            <IconBase name="clock" :size="16" /> {{ t('track.eta', { min: order.etaMinutes }) }}
          </p>
          <p class="mt-0.5 text-xs text-muted">{{ formatTime(order.createdAt, locale) }}</p>
        </div>
      </div>

      <div class="grid gap-8 pt-6 lg:grid-cols-2">
        <div>
          <h2 class="mb-5 text-base font-semibold text-heading">{{ t('track.statusTitle') }}</h2>
          <OrderStatusTimeline :status="order.status" :type="order.type" />
        </div>

        <div>
          <h2 class="mb-4 text-base font-semibold text-heading">{{ t('track.itemsTitle') }}</h2>
          <ul class="space-y-3">
            <li v-for="(line, i) in order.lines" :key="i" class="flex justify-between gap-3 text-sm">
              <div>
                <span class="font-medium text-heading">{{ line.qty }}× {{ t(`menu.items.${line.nameKey}.name`) }}</span>
                <span v-if="describeLine(t, line)" class="block text-xs text-muted">{{ describeLine(t, line) }}</span>
                <span v-if="line.note" class="block text-xs italic text-muted">“{{ line.note }}”</span>
              </div>
              <span class="font-medium text-heading">{{ formatPrice(line.unitPrice * line.qty, locale) }}</span>
            </li>
          </ul>

          <dl class="mt-5 space-y-2 border-t border-themed pt-4 text-sm">
            <div class="flex justify-between"><dt class="text-muted">{{ t('cart.subtotal') }}</dt><dd class="text-heading">{{ formatPrice(order.subtotal, locale) }}</dd></div>
            <div v-if="order.discount > 0" class="flex justify-between text-success-600"><dt>{{ t('cart.discount') }}</dt><dd>- {{ formatPrice(order.discount, locale) }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">{{ t('cart.deliveryFee') }}</dt><dd class="text-heading">{{ order.deliveryFee === 0 ? t('cart.free') : formatPrice(order.deliveryFee, locale) }}</dd></div>
            <div class="flex justify-between border-t border-themed pt-2 text-base"><dt class="font-semibold text-heading">{{ t('cart.total') }}</dt><dd class="font-bold text-heading">{{ formatPrice(order.total, locale) }}</dd></div>
          </dl>

          <div class="mt-5 space-y-1.5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900/40">
            <p class="flex items-center gap-2 text-muted"><IconBase :name="order.type === 'delivery' ? 'bike' : 'shopping-bag'" :size="15" /> {{ t(`orderType.${order.type}`) }}</p>
            <p v-if="order.address" class="flex items-center gap-2 text-muted"><IconBase name="map-pin" :size="15" /> {{ order.address }}</p>
            <p class="flex items-center gap-2 text-muted"><IconBase name="credit-card" :size="15" /> {{ t(`payment.${order.paymentMethod}`) }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-6 text-center">
      <RouterLink to="/cardapio" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('track.orderMore') }}</RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { formatPrice, formatTime } from '@/lib/format'
import { describeLine } from '@/lib/cartLabels'
import OrderStatusTimeline from '@/components/restaurant/OrderStatusTimeline.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
const route = useRoute()
const store = useRestaurantStore()

const code = computed(() => route.params.code as string)
const order = computed(() => store.orders.find((o) => o.code === code.value))

usePageTitle(computed(() => (code.value ? `${t('track.title')} ${code.value}` : t('track.title'))))
</script>
