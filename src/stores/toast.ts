import { ref } from 'vue'

export interface ToastItem {
  id: number
  message: string
  icon: string
  tone: 'success' | 'error' | 'info'
}

const toasts = ref<ToastItem[]>([])
let counter = 0

export const useToast = () => {
  const notify = (
    message: string,
    icon = 'check_circle',
    tone: ToastItem['tone'] = 'success',
  ) => {
    const id = ++counter
    toasts.value.push({ id, message, icon, tone })
    window.setTimeout(() => {
      toasts.value = toasts.value.filter((toast) => toast.id !== id)
    }, 4200)
  }

  const dismiss = (id: number) => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  return { toasts, notify, dismiss }
}
