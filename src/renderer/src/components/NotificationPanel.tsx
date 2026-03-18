import { JSX, useEffect } from 'react'
import { BellAlertIcon, BellIcon } from '@heroicons/react/20/solid'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getUnreadCount } from '@/api/NotificationAPI'
import socket from '@/lib/socket'

export default function NotificationPanel(): JSX.Element {
  const queryClient = useQueryClient()

  const { data: count = 0 } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: getUnreadCount
  })

  // Escucha el evento 'notification' del servidor.
  // Cuando llega, refresca el contador sin recargar la página.
  useEffect(() => {
    socket.on('notification', () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    })
    return () => {
      socket.off('notification')
    }
  }, [queryClient])

  return (
    <div
      className={`relative w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 cursor-pointer transition-colors ${count > 0 ? 'bg-sky-500 hover:bg-sky-400 animate-pulse' : 'bg-slate-600 hover:bg-slate-500'}`}
    >
      {count > 0 ? <BellAlertIcon className="h-4 w-4" /> : <BellIcon className="h-4 w-4" />}
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </div>
  )
}
