import { Fragment, JSX, type ReactNode } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { notificationTypeTranslations } from '@/locales/es'
import { getUserAvatarColor, formatDateTime } from '@/utils/utils'
import type { Notification, NotificationType } from '@/types/index'
import { notificationIcons } from './notificationIcons'

type NotificationDetailModalProps = {
  notification: Notification | null
  onClose: () => void
}

const B = ({ children }: { children: ReactNode }): JSX.Element => (
  <span className="font-semibold text-slate-800">{children}</span>
)

function buildMessage(n: Notification): ReactNode {
  const sender = <B>{n.sender.name}</B>
  const project = n.project ? <B>{n.project.projectName}</B> : null
  const task = n.task ? <B>{n.task.name}</B> : null
  const workspace = n.workspace ? <B>{n.workspace.name}</B> : null

  const messages: Record<NotificationType, ReactNode> = {
    task_assigned: (
      <>
        El manager {sender} te ha asignado la tarea {task} en el proyecto {project}.
      </>
    ),
    task_status_changed: (
      <>
        {sender} ha cambiado el estado de la tarea {task} en el proyecto {project}.
      </>
    ),
    task_created: (
      <>
        El colaborador {sender} ha creado la tarea {task} en el proyecto {project}.
      </>
    ),
    task_note_added: (
      <>
        El colaborador {sender} ha agregado una nota en la tarea {task} del proyecto {project}.
      </>
    ),
    project_team_added: (
      <>
        El manager {sender} te ha añadido al equipo del proyecto {project}.
      </>
    ),
    project_team_removed: (
      <>
        El manager {sender} te ha removido del equipo del proyecto {project}.
      </>
    ),
    project_member_joined: (
      <>
        El colaborador {sender} se ha unido al proyecto {project}.
      </>
    ),
    project_resource_added: (
      <>
        El colaborador {sender} ha añadido un recurso en el proyecto {project}.
      </>
    ),
    project_comment_added: (
      <>
        El colaborador {sender} ha comentado en el proyecto {project}.
      </>
    ),
    workspace_member_added: (
      <>
        Has sido añadido al workspace {workspace} por {sender}.
      </>
    ),
    workspace_member_removed: (
      <>
        Has sido removido del workspace {workspace} por {sender}.
      </>
    )
  }

  return messages[n.type]
}

export default function NotificationDetailModal({
  notification,
  onClose
}: NotificationDetailModalProps): JSX.Element {
  return (
    <Transition appear show={!!notification} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40" />
        </TransitionChild>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
              {notification && (
                <>
                  <div className="flex items-start justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 text-black shrink-0">
                        {notificationIcons[notification.type]}
                      </span>
                      <DialogTitle className="text-base font-bold text-slate-800">
                        {notificationTypeTranslations[notification.type]}
                      </DialogTitle>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Avatar + message */}
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-9 h-9 rounded-full ${getUserAvatarColor(notification.sender._id)} text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5`}
                      >
                        {notification.sender.name[0].toUpperCase()}
                      </span>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {buildMessage(notification)}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-400">
                        {formatDateTime(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}
