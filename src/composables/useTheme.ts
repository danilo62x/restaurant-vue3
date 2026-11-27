import { watch } from 'vue'
import { useUiStore } from '@/stores/ui'

export const BASE_TITLE = 'Restaurante — Cardápio & Delivery'

export function useTheme() {
  const ui = useUiStore()

  function init() {
    ui.applyTheme()
    document.title = BASE_TITLE
  }

  watch(
    () => ui.darkMode,
    () => ui.applyTheme()
  )

  return { init }
}
