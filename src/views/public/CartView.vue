<template>
  <div v-if="cart.items.length === 0" class="mx-auto max-w-3xl px-4 py-20">
    <EmptyState icon="cart" :title="t('cart.empty')" :description="t('cart.emptyDesc')">
      <template #action>
        <RouterLink to="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {{ t('cart.browseMenu') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="mb-6 text-title-sm font-bold text-heading">{{ t('cart.title') }}</h1>

    <div class="grid gap-6 lg:grid-cols-[1fr_360px]">
      <!-- Items -->
      <div class="space-y-4">
        <div class="surface-card flex gap-2 rounded-2xl border p-2">
          <button
            v-for="type in (['delivery', 'pickup'] as OrderType[])"
            :key="type"
            type="button"
            class="flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition"
            :class="
              cart.orderType === type ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            "
            @click="cart.setOrderType(type)"
          >
            <IconBase :name="type === 'delivery' ? 'bike' : 'shopping-bag'" :size="16" />
            {{ t(`orderType.${type}`) }}
          </button>
        </div>

        <div v-for="item in cart.items" :key="item.id" class="surface-card flex gap-4 rounded-2xl border p-4">
          <RouterLink :to="`/item/${item.slug}`" class="shrink-0">
            <img :src="item.image" :alt="t(`menu.items.${item.nameKey}.name`)" class="h-24 w-24 rounded-xl border border-themed object-cover" />
          </RouterLink>
          <div class="flex flex-1 flex-col">
            <div class="flex justify-between gap-2">
              <RouterLink :to="`/item/${item.slug}`" class="font-semibold text-heading hover:text-brand-600">
                {{ t(`menu.items.${item.nameKey}.name`) }}
              </RouterLink>
              <button type="button" class="text-gray-400 hover:text-error-500" :aria-label="t('common.delete')" @click="cart.removeItem(item.id)">
                <IconBase name="trash" :size="18" />
              </button>
            </div>
            <p v-if="describeConfig(t, item.options, item.addOns)" class="mt-0.5 text-xs text-muted">
              {{ describeConfig(t, item.options, item.addOns) }}
            </p>
            <p v-if="item.note" class="text-xs italic text-muted">“{{ item.note }}”</p>
            <div class="mt-auto flex items-center justify-between pt-3">
              <QuantityStepper :value="item.qty" :min="1" :max="20" @update:value="cart.setQty(item.id, $event)" />
              <span class="font-semibold text-heading">{{ formatPrice(item.unitPrice * item.qty, locale) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <aside class="surface-card h-fit rounded-2xl border p-6">
        <h2 class="text-lg font-semibold text-heading">{{ t('cart.summary') }}</h2>

        <!-- Coupon -->
        <div class="mt-4">
          <div v-if="cart.coupon" class="flex items-center justify-between rounded-lg bg-success-50 px-3 py-2 text-sm dark:bg-success-500/15">
            <span class="flex items-center gap-2 font-medium text-success-700 dark:text-success-500">
              <IconBase name="ticket" :size="16" /> {{ cart.coupon.code }}
            </span>
            <button type="button" class="text-xs text-muted hover:text-error-500" @click="cart.removeCoupon()">
              {{ t('common.delete') }}
            </button>
          </div>
          <div v-else class="flex gap-2">
            <input
              v-model="code"
              :placeholder="t('cart.couponPlaceholder')"
              class="focus-ring h-10 flex-1 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
            />
            <button
              type="button"
              class="rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="handleCoupon"
            >
              {{ t('cart.apply') }}
            </button>
          </div>
          <p class="mt-1.5 text-xs text-muted">{{ t('cart.couponHint') }}</p>
        </div>

        <dl class="mt-5 space-y-2.5 border-t border-themed pt-4 text-sm">
          <div class="flex justify-between">
            <dt class="text-muted">{{ t('cart.subtotal') }}</dt>
            <dd class="font-medium text-heading">{{ formatPrice(cart.subtotal, locale) }}</dd>
          </div>
          <div v-if="cart.discount > 0" class="flex justify-between text-success-600">
            <dt>{{ t('cart.discount') }}</dt>
            <dd>- {{ formatPrice(cart.discount, locale) }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-muted">{{ t('cart.deliveryFee') }}</dt>
            <dd class="font-medium text-heading">{{ cart.deliveryFee === 0 ? t('cart.free') : formatPrice(cart.deliveryFee, locale) }}</dd>
          </div>
        </dl>

        <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
          <span class="text-base font-semibold text-heading">{{ t('cart.total') }}</span>
          <span class="text-xl font-bold text-heading">{{ formatPrice(cart.total, locale) }}</span>
        </div>

        <RouterLink
          to="/checkout"
          class="mt-5 flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          {{ t('cart.checkout') }} <IconBase name="arrow-right" :size="18" />
        </RouterLink>
        <RouterLink to="/cardapio" class="mt-2 flex h-11 items-center justify-center rounded-xl text-sm font-medium text-muted hover:text-heading">
          {{ t('cart.browseMenu') }}
        </RouterLink>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import { describeConfig } from '@/lib/cartLabels'
import type { OrderType } from '@/data/types'
import QuantityStepper from '@/components/ui/QuantityStepper.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('nav.cart')))
const cart = useCartStore()
const ui = useUiStore()

const code = ref('')

function handleCoupon() {
  if (cart.applyCoupon(code.value)) ui.notify(t('cart.couponApplied'), 'success')
  else ui.notify(t('cart.couponInvalid'), 'error')
  code.value = ''
}
</script>
