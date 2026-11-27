<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-6">
      <h1 class="text-title-sm font-bold text-heading">{{ t('menu.title') }}</h1>
      <p class="mt-1 text-sm text-muted">{{ t('menu.subtitle') }}</p>
    </div>

    <!-- Search + filters -->
    <div class="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <IconBase name="search" :size="18" />
        </span>
        <input
          v-model="query"
          type="search"
          :placeholder="t('menu.searchPlaceholder')"
          class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
        />
      </div>
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition"
          :class="
            vegOnly
              ? 'border-success-500 bg-success-50 text-success-700 dark:bg-success-500/15'
              : 'border-themed text-body'
          "
          @click="vegOnly = !vegOnly"
        >
          <IconBase name="leaf" :size="16" /> {{ t('tags.veg') }}
        </button>
        <label class="flex items-center gap-2 text-sm text-muted">
          <span class="hidden sm:block">{{ t('menu.maxPrice') }}</span>
          <input v-model.number="maxPrice" type="range" :min="20" :max="120" :step="10" class="w-28" />
          <span class="w-16 text-right font-medium text-heading">{{ maxPriceLabel }}</span>
        </label>
      </div>
    </div>

    <CategoryTabs :value="category" @change="changeCategory" />

    <div class="mt-6">
      <EmptyState
        v-if="filtered.length === 0"
        icon="search"
        :title="t('menu.noResults')"
        :description="t('menu.noResultsDesc')"
      />
      <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <MenuItemCard v-for="item in filtered" :key="item.id" :item="item" @configure="configure" />
      </div>
    </div>

    <ItemModal :item="configItem" :open="modalOpen" @close="modalOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { filterMenu } from '@/data/query'
import type { CategoryId, MenuItem } from '@/data/types'
import CategoryTabs from '@/components/restaurant/CategoryTabs.vue'
import MenuItemCard from '@/components/restaurant/MenuItemCard.vue'
import ItemModal from '@/components/restaurant/ItemModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('nav.menu')))
const route = useRoute()
const router = useRouter()
const store = useRestaurantStore()

const category = ref<CategoryId | 'all'>((route.query.cat as CategoryId) || 'all')
const query = ref('')
const vegOnly = ref(false)
const maxPrice = ref(120)

const configItem = ref<MenuItem | null>(null)
const modalOpen = ref(false)

const names = computed(() => {
  const m: Record<string, string> = {}
  for (const it of store.items) m[it.slug] = t(`menu.items.${it.slug}.name`)
  return m
})

const filtered = computed(() =>
  filterMenu(store.items, { category: category.value, query: query.value, veg: vegOnly.value, maxPrice: maxPrice.value }, names.value)
)

const maxPriceLabel = computed(() =>
  new Intl.NumberFormat(locale.value, {
    style: 'currency',
    currency: locale.value === 'pt-BR' ? 'BRL' : locale.value === 'en' ? 'USD' : 'EUR',
    maximumFractionDigits: 0,
  }).format(maxPrice.value)
)

function configure(item: MenuItem) {
  configItem.value = item
  modalOpen.value = true
}

function changeCategory(c: CategoryId | 'all') {
  category.value = c
  const q = { ...route.query }
  if (c === 'all') delete q.cat
  else q.cat = c
  router.replace({ query: q })
}
</script>
