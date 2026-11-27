<template>
  <div class="surface-card rounded-xl border p-4 shadow-theme-xs">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-sm font-bold text-heading">{{ order.code }}</span>
        <span class="flex items-center gap-1 text-xs text-muted">
          <IconBase :name="order.type === 'delivery' ? 'bike' : 'shopping-bag'" :size="13" />
          {{ t(`orderType.${order.type}`) }}
        </span>
      </div>
      <span class="text-xs text-muted">{{ formatTime(order.createdAt, locale) }}</span>
    </div>

    <p class="mt-1 text-xs text-muted">{{ order.customer }}</p>

    <ul class="mt-3 space-y-1.5">
      <li v-for="(line, i) in order.lines" :key="i" class="text-sm text-body">
        <span class="font-medium text-heading">{{ line.qty }}×</span> {{ t(`menu.items.${line.nameKey}.name`) }}
        <span v-if="describeLine(t, line)" class="block pl-5 text-xs text-muted">{{ describeLine(t, line) }}</span>
        <span v-if="line.note" class="block pl-5 text-xs italic text-muted">“{{ line.note }}”</span>
      </li>
    </ul>

    <div class="mt-3 flex items-center justify-between border-t border-themed pt-3">
      <StatusPill :status="order.status" size="sm" />
      <span class="text-sm font-bold text-heading">{{ formatPrice(order.total, locale) }}</span>
    </div>

    <button
      v-if="next"
      type="button"
      class="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
      @click="emit('advance', order.code)"
    >
      {{ t('kds.advanceTo', { status: t(`orderStatus.${next}`) }) }}
      <IconBase name="arrow-right" :size="15" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Order } from '@/data/types'
import { nextStatus } from '@/data/orders'
import { formatPrice, formatTime } from '@/lib/format'
import { describeLine } from '@/lib/cartLabels'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from './StatusPill.vue'

const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ advance: [code: string] }>()

const { t, locale } = useI18n()
const next = computed(() => nextStatus(props.order.status, props.order.type))
</script>
