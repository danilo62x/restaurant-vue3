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
    <h1 class="mb-6 text-title-sm font-bold text-heading">{{ t('checkout.title') }}</h1>

    <form class="grid gap-6 lg:grid-cols-[1fr_360px]" @submit.prevent="onSubmit">
      <div class="space-y-6">
        <!-- Customer -->
        <section class="surface-card rounded-2xl border p-6">
          <h2 class="mb-4 flex items-center gap-2 text-lg font-semibold text-heading">
            <IconBase name="user" :size="20" /> {{ t('checkout.contactInfo') }}
          </h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="name" :label="t('checkout.name')" :placeholder="t('checkout.namePlaceholder')" />
            <FormField name="phone" :label="t('checkout.phone')" placeholder="(11) 90000-0000" />
          </div>
          <div v-if="cart.orderType === 'delivery'" class="mt-4">
            <FormField name="address" :label="t('checkout.address')" :placeholder="t('checkout.addressPlaceholder')" />
          </div>
          <p class="mt-3 flex items-center gap-2 text-xs text-muted">
            <IconBase :name="cart.orderType === 'delivery' ? 'bike' : 'shopping-bag'" :size="14" />
            {{ cart.orderType === 'delivery' ? t('checkout.deliveryNote') : t('checkout.pickupNote') }}
          </p>
        </section>

        <!-- Payment -->
        <section class="surface-card rounded-2xl border p-6">
          <h2 class="mb-4 flex items-center gap-2 text-lg font-semibold text-heading">
            <IconBase name="credit-card" :size="20" /> {{ t('checkout.payment') }}
          </h2>
          <div class="grid gap-3 sm:grid-cols-3">
            <button
              v-for="p in PAYMENTS"
              :key="p.id"
              type="button"
              class="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition"
              :class="
                payment === p.id
                  ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                  : 'border-themed text-body'
              "
              @click="payment = p.id"
            >
              <IconBase :name="p.icon" :size="18" /> {{ t(`payment.${p.id}`) }}
            </button>
          </div>
          <p class="mt-3 text-xs text-muted">{{ t('checkout.paymentMock') }}</p>
        </section>
      </div>

      <!-- Review -->
      <aside class="surface-card h-fit rounded-2xl border p-6">
        <h2 class="text-lg font-semibold text-heading">{{ t('checkout.review') }}</h2>
        <ul class="mt-4 space-y-2 text-sm">
          <li v-for="it in cart.items" :key="it.id" class="flex justify-between gap-2">
            <span class="text-body">{{ it.qty }}× {{ t(`menu.items.${it.nameKey}.name`) }}</span>
            <span class="font-medium text-heading">{{ formatPrice(it.unitPrice * it.qty, locale) }}</span>
          </li>
        </ul>
        <dl class="mt-4 space-y-2 border-t border-themed pt-4 text-sm">
          <div class="flex justify-between"><dt class="text-muted">{{ t('cart.subtotal') }}</dt><dd class="text-heading">{{ formatPrice(cart.subtotal, locale) }}</dd></div>
          <div v-if="cart.discount > 0" class="flex justify-between text-success-600"><dt>{{ t('cart.discount') }}</dt><dd>- {{ formatPrice(cart.discount, locale) }}</dd></div>
          <div class="flex justify-between"><dt class="text-muted">{{ t('cart.deliveryFee') }}</dt><dd class="text-heading">{{ cart.deliveryFee === 0 ? t('cart.free') : formatPrice(cart.deliveryFee, locale) }}</dd></div>
        </dl>
        <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
          <span class="font-semibold text-heading">{{ t('cart.total') }}</span>
          <span class="text-xl font-bold text-heading">{{ formatPrice(cart.total, locale) }}</span>
        </div>
        <button
          type="submit"
          class="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          <IconBase name="check-circle" :size="18" /> {{ t('checkout.confirm') }}
        </button>
      </aside>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { useRestaurantStore } from '@/stores/restaurant'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import type { PaymentMethod } from '@/data/types'
import FormField from '@/components/ui/FormField.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const PAYMENTS: { id: PaymentMethod; icon: string }[] = [
  { id: 'pix', icon: 'zap' },
  { id: 'card', icon: 'credit-card' },
  { id: 'cash', icon: 'dollar' },
]

const { t, locale } = useI18n()
usePageTitle(computed(() => t('checkout.title')))
const router = useRouter()
const cart = useCartStore()
const store = useRestaurantStore()
const ui = useUiStore()

const payment = ref<PaymentMethod>('pix')

const schema = computed(() =>
  yup.object({
    name: yup.string().required(t('checkout.errors.name')),
    phone: yup.string().required(t('checkout.errors.phone')),
    address:
      cart.orderType === 'delivery' ? yup.string().required(t('checkout.errors.address')) : yup.string(),
  })
)

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: { name: '', phone: '', address: '' },
})

const onSubmit = handleSubmit((values) => {
  const order = store.placeOrder({
    customer: values.name as string,
    phone: values.phone as string,
    address: cart.orderType === 'delivery' ? (values.address as string) : undefined,
    type: cart.orderType,
    lines: cart.items,
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    discount: cart.discount,
    total: cart.total,
    paymentMethod: payment.value,
  })
  cart.clear()
  ui.notifySuccess(t('checkout.placed'))
  router.push(`/pedido/${order.code}`)
})
</script>
