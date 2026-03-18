import { JSX, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getNotifications } from '@/api/NotificationAPI'
import NewNotificationsList from '@/components/notifications/NewNotificationsList'
import ReadNotificationsList from '@/components/notifications/ReadNotificationsList'
import Pagination from '@/components/Pagination'
import { BellAlertIcon } from '@heroicons/react/24/outline'

const PAGE_SIZE = 10

export default function NotificationsView(): JSX.Element {
  const [tab, setTab] = useState<'unread' | 'read'>('unread')
  const [unreadPage, setUnreadPage] = useState(1)
  const [readPage, setReadPage] = useState(1)

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications
  })

  const unread = notifications.filter((n) => !n.read)
  const read = notifications.filter((n) => n.read)

  const unreadTotalPages = Math.ceil(unread.length / PAGE_SIZE)
  const readTotalPages = Math.ceil(read.length / PAGE_SIZE)

  const paginatedUnread = unread.slice((unreadPage - 1) * PAGE_SIZE, unreadPage * PAGE_SIZE)
  const paginatedRead = read.slice((readPage - 1) * PAGE_SIZE, readPage * PAGE_SIZE)

  const handleTabChange = (newTab: 'unread' | 'read'): void => {
    setTab(newTab)
    // Reinicia la página al cambiar de tab
    if (newTab === 'unread') setUnreadPage(1)
    else setReadPage(1)
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-blue-900 flex items-center justify-center shrink-0">
          <BellAlertIcon className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Notificaciones</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {unread.length > 0 ? `${unread.length} sin leer` : 'Todo al día'}
          </p>
        </div>
      </div>

      <div className="flex border-b border-slate-200 mb-6">
        <button
          type="button"
          onClick={() => handleTabChange('unread')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${tab === 'unread' ? 'border-blue-700 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Nuevas
          {unread.length > 0 && (
            <span className="ml-2 bg-blue-100 text-blue-700 text-xs font-bold px-1.5 py-0.5 rounded-full">
              {unread.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('read')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${tab === 'read' ? 'border-blue-700 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Historial
          {read.length > 0 && (
            <span className="ml-2 bg-slate-100 text-slate-500 text-xs font-bold px-1.5 py-0.5 rounded-full">
              {read.length}
            </span>
          )}
        </button>
      </div>

      {isLoading ? (
        <p className="text-center text-slate-400 py-10 text-sm">Cargando...</p>
      ) : tab === 'unread' ? (
        <>
          <NewNotificationsList notifications={paginatedUnread} />
          <Pagination
            page={unreadPage}
            totalPages={unreadTotalPages}
            onPageChange={setUnreadPage}
          />
        </>
      ) : (
        <>
          <ReadNotificationsList notifications={paginatedRead} />
          <Pagination page={readPage} totalPages={readTotalPages} onPageChange={setReadPage} />
        </>
      )}
    </div>
  )
}
