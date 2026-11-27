<template>
  <div class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
    <RouterLink
      :to="`/item/${item.slug}`"
      class="relative block aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800"
    >
      <img
        :src="item.image"
        :alt="t(`menu.items.${item.slug}.name`)"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div class="absolute left-3 top-3 flex flex-col gap-1.5">
        <span
          v-for="tag in item.tags"
          :key="tag"
          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
          :class="TAG_STYLE[tag].cls"
        >
          <IconBase :name="TAG_STYLE[tag].icon" :size="11" :stroke-width="2.4" />
          {{ t(`tags.${tag}`) }}
        </span>
      </div>
      <div v-if="!item.available" class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60">
        <span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
          {{ t('menu.unavailable') }}
        </span>
      </div>
    </RouterLink>

    <div class="flex flex-1 flex-col p-4">
      <div class="flex items-start justify-between gap-2">
        <RouterLink :to="`/item/${item.slug}`" class="text-sm font-semibold text-heading hover:text-brand-600">
          {{ t(`menu.items.${item.slug}.name`) }}
        </RouterLink>
        <span class="flex items-center gap-1 text-xs font-medium text-warning-500">
          <IconBase name="star" :size="13" class="fill-current" /> {{ item.rating.toFixed(1) }}
        </span>
      </div>
      <p class="mt-1 line-clamp-2 text-xs text-muted">{{ t(`menu.items.${item.slug}.desc`) }}</p>

      <div class="mt-auto flex items-center justify-between pt-4">
        <div>
          <span v-if="needsConfig" class="block text-[11px] text-muted">{{ t('menu.from') }}</span>
          <span class="text-base font-bold text-heading">{{ formatPrice(item.price, locale) }}</span>
        </div>
        <button
          type="button"
          :disabled="!item.available"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
          @click="handleAdd"
        >
          <IconBase :name="needsConfig ? 'plus' : 'cart'" :size="16" />
          {{ needsConfig ? t('menu.choose') : t('menu.add') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type { MenuItem } from '@/data/types'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ item: MenuItem }>()
const emit = defineEmits<{ configure: [item: MenuItem] }>()

const { t, locale } = useI18n()
const cart = useCartStore()
const ui = useUiStore()

const TAG_STYLE: Record<string, { icon: string; cls: string }> = {
  veg: { icon: 'leaf', cls: 'bg-success-500' },
  picante: { icon: 'flame', cls: 'bg-error-500' },
  novo: { icon: 'sparkles', cls: 'bg-brand-500' },
}

const needsConfig = computed(() => props.item.options.length > 0 || props.item.addOns.length > 0)

function handleAdd() {
  if (!props.item.available) return
  if (needsConfig.value) {
    emit('configure', props.item)
    return
  }
  cart.addConfigured({ item: props.item, options: {}, addOns: [], note: '', qty: 1 })
  ui.notifySuccess(t('menu.added', { name: t(`menu.items.${props.item.slug}.name`) }))
  ui.openCartDrawer()
}
</script>
