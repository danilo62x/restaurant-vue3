<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="mb-10 text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-2 text-sm text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div class="surface-card rounded-2xl border p-6 sm:p-8">
        <form class="space-y-4" @submit.prevent="onSubmit">
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="name" :label="t('contact.form.name')" />
            <FormField name="email" :label="t('contact.form.email')" type="email" />
          </div>
          <FormField name="subject" :label="t('contact.form.subject')" />
          <FormField name="message" as="textarea" :rows="5" :label="t('contact.form.message')" />
          <button
            type="submit"
            :disabled="isSubmitting"
            class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            <IconBase name="mail" :size="16" /> {{ isSubmitting ? t('contact.form.sending') : t('contact.form.send') }}
          </button>
        </form>
      </div>

      <aside class="space-y-4">
        <div v-for="i in INFO" :key="i.key" class="surface-card flex gap-4 rounded-2xl border p-5">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="i.icon" :size="20" />
          </span>
          <div>
            <p class="text-sm font-semibold text-heading">{{ t(`contact.info.${i.key}`) }}</p>
            <p class="mt-0.5 text-sm text-muted">{{ t(`contact.info.${i.key}Value`) }}</p>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const INFO = [
  { icon: 'map-pin', key: 'address' },
  { icon: 'phone', key: 'phone' },
  { icon: 'mail', key: 'email' },
  { icon: 'clock', key: 'hours' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('nav.contact')))
const ui = useUiStore()

const isSubmitting = ref(false)

const schema = computed(() =>
  yup.object({
    name: yup.string().required(t('contact.errors.name')),
    email: yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    message: yup.string().min(10, t('contact.errors.message')).required(t('contact.errors.message')),
  })
)

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
  initialValues: { name: '', email: '', subject: '', message: '' },
})

const onSubmit = handleSubmit(() => {
  isSubmitting.value = true
  ui.notifySuccess(t('contact.success'))
  resetForm()
  isSubmitting.value = false
})
</script>
