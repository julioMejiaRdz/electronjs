import { JSX, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { deleteNotification, deleteAllRead } from '@/api/NotificationAPI'
import { notificationTypeTranslations } from '@/locales/es'
import { formatDateTime } from '@/utils/utils'
import type { Notification } from '@/types/index'
import { TrashIcon, InboxIcon } from '@heroicons/react/24/outline'
import NotificationDetailModal from './NotificationDetailModal'
import { notificationIcons } from './notificationIcons'

type Props = { notifications: Notification[] }

export default function ReadNotificationsList({ notifications }: Props): JSX.Element {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<Notification | null>(null)

  const invalidate = (): Promise<void> =>
    queryClient.invalidateQueries({ queryKey: ['notifications'] })

  const { mutate: deleteOne } = useMutation({
    mutationFn: deleteNotification,
    onError: (e) => toast.error(e.message),
    onSuccess: invalidate
  })

  const { mutate: clearAll, isPending: clearing } = useMutation({
    mutationFn: deleteAllRead,
    onError: (e) => toast.error(e.message),
    onSuccess: () => {
      invalidate()
      toast.success('Historial limpiado')
    }
  })

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <InboxIcon className="h-10 w-10 text-slate-200 mb-2" />
        <p className="text-sm text-slate-400">Sin historial</p>
      </div>
    )
  }

  return (
    <>
      <div>
        <div className="flex justify-end mb-3">
          <button
            type="button"
            disabled={clearing}
            onClick={() => clearAll()}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-500 transition-colors cursor-pointer disabled:opacity-50"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            Limpiar historial
          </button>
        </div>
        <ul className="space-y-2">
          {notifications.map((n) => (
            <li
              key={n._id}
              className="flex items-center gap-3 bg-white border border-slate-100 rounded-xl px-4 py-3 opacity-70"
            >
              <span className="text-xl shrink-0">{notificationIcons[n.type]}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-600 truncate">
                  {notificationTypeTranslations[n.type]}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(n.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(n)}
                className="shrink-0 text-xs font-semibold text-slate-500 hover:text-blue-600 hover:underline transition-colors cursor-pointer"
              >
                Ver
              </button>
              <button
                type="button"
                onClick={() => deleteOne(n._id)}
                title="Eliminar"
                className="shrink-0 p-1 rounded-md text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <NotificationDetailModal notification={selected} onClose={() => setSelected(null)} />
    </>
  )
}
