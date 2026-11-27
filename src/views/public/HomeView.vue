<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div
        class="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"
      />
      <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <span
            class="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400"
          >
            <IconBase name="bike" :size="14" /> {{ t('home.hero.badge') }}
          </span>
          <h1 class="mt-5 text-title-md font-bold leading-tight text-heading sm:text-title-lg">
            {{ t('home.hero.title') }}
          </h1>
          <p class="mt-4 max-w-lg text-base text-muted">{{ t('home.hero.subtitle') }}</p>
          <div class="mt-7 flex flex-wrap gap-3">
            <RouterLink
              to="/cardapio"
              class="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
            >
              <IconBase name="utensils" :size="18" /> {{ t('home.hero.ctaPrimary') }}
            </RouterLink>
            <RouterLink
              to="/cardapio"
              class="flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="cart" :size="18" /> {{ t('home.hero.ctaSecondary') }}
            </RouterLink>
          </div>
          <div class="mt-8 flex flex-wrap gap-6 text-sm text-muted">
            <span class="flex items-center gap-2"><IconBase name="clock" :size="16" class="text-brand-500" /> {{ t('home.hero.fastDelivery') }}</span>
            <span class="flex items-center gap-2"><IconBase name="star" :size="16" class="text-warning-500" /> {{ t('home.hero.rated') }}</span>
          </div>
        </div>
        <div class="relative">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=720&h=560&fit=crop&q=70&auto=format"
            :alt="t('brand')"
            class="aspect-[5/4] w-full rounded-3xl object-cover shadow-theme-xl"
          />
          <div class="surface-card absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border p-4 shadow-theme-lg sm:flex">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
              <IconBase name="check-circle" :size="22" />
            </span>
            <div>
              <p class="text-sm font-bold text-heading">+12k</p>
              <p class="text-xs text-muted">{{ t('home.hero.ordersDelivered') }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="mb-8 text-center">
        <h2 class="text-title-sm font-bold text-heading">{{ t('home.categories.title') }}</h2>
        <p class="mt-2 text-sm text-muted">{{ t('home.categories.subtitle') }}</p>
      </div>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <RouterLink
          v-for="c in CATEGORIES"
          :key="c.id"
          :to="`/cardapio?cat=${c.id}`"
          class="surface-card group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:shadow-theme-md"
        >
          <span
            class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15"
          >
            <IconBase :name="c.icon" :size="26" />
          </span>
          <span class="text-sm font-medium text-heading">{{ t(`categories.${c.id}`) }}</span>
        </RouterLink>
      </div>
    </section>

    <!-- Popular items -->
    <section class="border-y border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="mb-8 flex items-end justify-between">
          <div>
            <h2 class="text-title-sm font-bold text-heading">{{ t('home.popular.title') }}</h2>
            <p class="mt-2 text-sm text-muted">{{ t('home.popular.subtitle') }}</p>
          </div>
          <RouterLink to="/cardapio" class="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <MenuItemCard v-for="item in popular" :key="item.id" :item="item" @configure="configure" />
        </div>
      </div>
    </section>

    <!-- Hours & address -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-6 lg:grid-cols-3">
        <div v-for="block in INFO_BLOCKS" :key="block.title" class="surface-card flex gap-4 rounded-2xl border p-6">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="block.icon" :size="24" />
          </span>
          <div>
            <h3 class="text-sm font-semibold text-heading">{{ t(block.title) }}</h3>
            <p v-for="l in block.lines" :key="l" class="mt-1 text-sm text-muted">{{ t(l) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="border-t border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="mb-8 text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.testimonials.title') }}</h2>
        </div>
        <div class="grid gap-5 lg:grid-cols-3">
          <figure v-for="id in TESTIMONIALS" :key="id" class="rounded-2xl border border-themed p-6">
            <div class="flex gap-0.5 text-warning-500">
              <IconBase v-for="i in 5" :key="i" name="star" :size="16" class="fill-current" />
            </div>
            <blockquote class="mt-3 text-sm text-body">“{{ t(`home.testimonials.${id}.text`) }}”</blockquote>
            <figcaption class="mt-4 text-sm font-semibold text-heading">{{ t(`home.testimonials.${id}.name`) }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="relative overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white">
        <h2 class="text-title-sm font-bold">{{ t('home.cta.title') }}</h2>
        <p class="mx-auto mt-3 max-w-xl text-sm text-white/80">{{ t('home.cta.subtitle') }}</p>
        <RouterLink
          to="/cardapio"
          class="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
        >
          <IconBase name="utensils" :size="18" /> {{ t('home.cta.button') }}
        </RouterLink>
      </div>
    </section>

    <ItemModal :item="configItem" :open="modalOpen" @close="modalOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { CATEGORIES } from '@/data/categories'
import { popularItems } from '@/data/query'
import type { MenuItem } from '@/data/types'
import MenuItemCard from '@/components/restaurant/MenuItemCard.vue'
import ItemModal from '@/components/restaurant/ItemModal.vue'
import IconBase from '@/components/ui/IconBase.vue'

const TESTIMONIALS = ['t1', 't2', 't3']
const INFO_BLOCKS = [
  { icon: 'clock', title: 'home.info.hoursTitle', lines: ['home.info.hoursWeek', 'home.info.hoursWeekend'] },
  { icon: 'map-pin', title: 'home.info.addressTitle', lines: ['home.info.address', 'home.info.addressCity'] },
  { icon: 'phone', title: 'home.info.contactTitle', lines: ['home.info.phone', 'home.info.email'] },
]

const { t } = useI18n()
usePageTitle()
const store = useRestaurantStore()
const popular = computed(() => popularItems(store.items, 6))

const configItem = ref<MenuItem | null>(null)
const modalOpen = ref(false)

function configure(item: MenuItem) {
  configItem.value = item
  modalOpen.value = true
}
</script>
