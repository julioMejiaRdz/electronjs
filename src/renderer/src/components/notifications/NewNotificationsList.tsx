import { JSX, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { markAsRead, markAllAsRead } from '@/api/NotificationAPI'
import { notificationTypeTranslations } from '@/locales/es'
import { formatDateTime } from '@/utils/utils'
import type { Notification } from '@/types/index'
import { CheckCircleIcon, CheckIcon } from '@heroicons/react/24/outline'
import NotificationDetailModal from './NotificationDetailModal'
import { notificationIcons } from './notificationIcons'

type Props = { notifications: Notification[] }

export default function NewNotificationsList({ notifications }: Props): JSX.Element {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<Notification | null>(null)

  const invalidate = (): Promise<void> =>
    queryClient.invalidateQueries({ queryKey: ['notifications'] })

  const { mutate: markOne, isPending: markingOne } = useMutation({
    mutationFn: markAsRead,
    onError: (e) => toast.error(e.message),
    onSuccess: invalidate
  })

  const { mutate: markAll, isPending: markingAll } = useMutation({
    mutationFn: markAllAsRead,
    onError: (e) => toast.error(e.message),
    onSuccess: () => {
      invalidate()
      toast.success('Todas marcadas como leídas')
    }
  })

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <CheckCircleIcon className="h-10 w-10 text-slate-200 mb-2" />
        <p className="text-sm text-slate-400">Sin notificaciones nuevas</p>
      </div>
    )
  }

  return (
    <>
      <div>
        <div className="flex justify-end mb-3">
          <button
            type="button"
            disabled={markingAll}
            onClick={() => markAll()}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <CheckIcon className="h-3.5 w-3.5" />
            Marcar todas como leídas
          </button>
        </div>
        <ul className="space-y-2">
          {notifications.map((n) => (
            <li
              key={n._id}
              className="flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3"
            >
              <div className="w-7 h-7 text-gray-400">{notificationIcons[n.type]}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">
                  {notificationTypeTranslations[n.type]}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(n.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(n)}
                className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
              >
                Leer
              </button>
              <button
                type="button"
                disabled={markingOne}
                onClick={() => markOne(n._id)}
                title="Marcar como leída"
                className="shrink-0 p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <CheckIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <NotificationDetailModal
        notification={selected}
        onClose={() => (setSelected(null), markOne(selected!._id))}
      />
    </>
  )
}
