import { useCallback, useState } from 'react'
import type { Toast } from '../components/ui/toast'

/** Shared toast state so every page shows the same notifications. */
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [leaving, setLeaving] = useState<number[]>([])
  const dismiss = useCallback((id: number) => {
    setLeaving((current) => current.includes(id) ? current : [...current, id])
    window.setTimeout(() => {
      setToasts((ts) => ts.filter((t) => t.id !== id))
      setLeaving((current) => current.filter((item) => item !== id))
    }, 160)
  }, [])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((ts) => [...ts, { ...t, id }])
    setTimeout(() => dismiss(id), 6000)
  }, [dismiss])
  return { toasts, leaving, push, dismiss }
}
