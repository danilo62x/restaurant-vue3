<template>
  <ModalBase v-if="item" :open="open" size="lg" :title="t(`menu.items.${item.slug}.name`)" @close="emit('close')">
    <div class="grid gap-5 sm:grid-cols-[180px_1fr]">
      <img
        :src="item.image"
        :alt="t(`menu.items.${item.slug}.name`)"
        class="h-40 w-full rounded-xl border border-themed object-cover sm:h-44"
      />
      <div>
        <p class="text-sm text-muted">{{ t(`menu.items.${item.slug}.desc`) }}</p>

        <div v-for="group in item.options" :key="group.id" class="mt-4">
          <div class="mb-2 flex items-center justify-between">
            <p class="text-sm font-semibold text-heading">{{ t(`menu.options.${group.id}`) }}</p>
            <span
              v-if="group.required"
              class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
            >
              {{ t('menu.required') }}
            </span>
          </div>
          <div class="space-y-2">
            <label
              v-for="c in group.choices"
              :key="c.id"
              class="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition"
              :class="options[group.id] === c.id ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'"
            >
              <span class="flex items-center gap-2 text-body">
                <input
                  type="radio"
                  :name="group.id"
                  :checked="options[group.id] === c.id"
                  class="h-4 w-4 accent-brand-500"
                  @change="options = { ...options, [group.id]: c.id }"
                />
                {{ t(`menu.choices.${c.id}`) }}
              </span>
              <span v-if="c.priceDelta > 0" class="text-xs font-medium text-muted">
                + {{ formatPrice(c.priceDelta, locale) }}
              </span>
            </label>
          </div>
        </div>

        <div v-if="item.addOns.length > 0" class="mt-4">
          <p class="mb-2 text-sm font-semibold text-heading">{{ t('menu.addOnsTitle') }}</p>
          <div class="space-y-2">
            <label
              v-for="a in item.addOns"
              :key="a.id"
              class="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition"
              :class="addOns.includes(a.id) ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'"
            >
              <span class="flex items-center gap-2 text-body">
                <input
                  type="checkbox"
                  :checked="addOns.includes(a.id)"
                  class="h-4 w-4 rounded accent-brand-500"
                  @change="toggleAddOn(a.id)"
                />
                {{ t(`menu.addons.${a.id}`) }}
              </span>
              <span class="text-xs font-medium text-muted">+ {{ formatPrice(a.price, locale) }}</span>
            </label>
          </div>
        </div>

        <div class="mt-4">
          <label class="mb-1.5 block text-sm font-semibold text-heading" for="item-note">{{ t('menu.note') }}</label>
          <textarea
            id="item-note"
            v-model="note"
            :rows="2"
            :placeholder="t('menu.notePlaceholder')"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
          />
        </div>
      </div>
    </div>

    <div class="mt-5 flex items-center justify-between gap-3 border-t border-themed pt-4">
      <QuantityStepper :value="qty" :min="1" :max="20" @update:value="qty = $event" />
      <button
        type="button"
        class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex-none"
        @click="handleAdd"
      >
        <IconBase name="cart" :size="16" />
        {{ t('menu.addForPrice', { price: formatPrice(unitPrice * qty, locale) }) }}
      </button>
    </div>
  </ModalBase>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { MenuItem } from '@/data/types'
import { useCartStore, computeUnitPrice } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import ModalBase from '@/components/ui/ModalBase.vue'
import QuantityStepper from '@/components/ui/QuantityStepper.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{ item: MenuItem | null; open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const { t, locale } = useI18n()
const cart = useCartStore()
const ui = useUiStore()

const options = ref<Record<string, string>>({})
const addOns = ref<string[]>([])
const note = ref('')
const qty = ref(1)

function defaultOptions(item: MenuItem | null): Record<string, string> {
  if (!item) return {}
  const out: Record<string, string> = {}
  for (const g of item.options) {
    if (g.required && g.choices[0]) out[g.id] = g.choices[0].id
  }
  return out
}

watch(
  () => [props.open, props.item] as const,
  ([open, item]) => {
    if (open && item) {
      options.value = defaultOptions(item)
      addOns.value = []
      note.value = ''
      qty.value = 1
    }
  }
)

const unitPrice = computed(() => (props.item ? computeUnitPrice(props.item, options.value, addOns.value) : 0))

function toggleAddOn(id: string) {
  addOns.value = addOns.value.includes(id) ? addOns.value.filter((x) => x !== id) : [...addOns.value, id]
}

function handleAdd() {
  if (!props.item) return
  cart.addConfigured({ item: props.item, options: options.value, addOns: addOns.value, note: note.value.trim(), qty: qty.value })
  ui.notifySuccess(t('menu.added', { name: t(`menu.items.${props.item.slug}.name`) }))
  emit('close')
  ui.openCartDrawer()
}
</script>
