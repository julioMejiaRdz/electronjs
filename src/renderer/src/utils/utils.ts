import type { TeamRole } from '../types'

const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-pink-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-teal-500',
  'bg-cyan-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-rose-500',
  'bg-emerald-500',
  'bg-fuchsia-500',
  'bg-sky-500'
]

export function getUserAvatarColor(userId: string): string {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    hash = (hash << 5) - hash + userId.charCodeAt(i)
    hash |= 0
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString)
  const formatter = new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  return formatter.format(date)
}

export function formatDate(isoString: string): string {
  const datePart = isoString.split('T')[0]
  const date = new Date(`${datePart}T12:00:00`)
  const formatter = new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return formatter.format(date)
}

export function throwError(): void {
  throw new Error('No se ha podido establecer la comunicación con el servidor')
}

export const roleBadgeColor: Record<TeamRole, string> = {
  backend_dev: 'bg-violet-100 text-violet-700',
  frontend_dev: 'bg-blue-100 text-blue-700',
  fullstack_dev: 'bg-teal-100 text-teal-700',
  observer: 'bg-amber-100 text-amber-700',
  generic: 'bg-slate-100 text-slate-600'
}
