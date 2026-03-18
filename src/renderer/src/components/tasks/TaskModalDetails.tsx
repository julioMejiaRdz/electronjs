import { Fragment, JSX } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getTaskById, updateStatus } from '@/api/TaskAPI'
import { toast } from 'react-toastify'
import { formatDate } from '@/utils/utils'
import { priorityTranslations, statusTranslations } from '@/locales/es'
import type { TaskStatus } from '@/types/index'
import NotesPanel from '../notes/NotesPanel'

const priorityStyles: { [key: string]: string } = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700'
}

type TaskModalDetailsProps = {
  canEdit: boolean
  userId: string
}

export default function TaskModalDetails({
  canEdit,
  userId
}: TaskModalDetailsProps): JSX.Element | undefined {
  const params = useParams()
  const projectId = params.projectId!
  const navigate = useNavigate()
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)
  const taskId = queryParams.get('viewTask')!
  const show = !!taskId
  const queryClient = useQueryClient()

  const { data, isError, error } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => getTaskById({ taskId, projectId }),
    enabled: show,
    retry: false
  })

  const { mutate } = useMutation({
    mutationFn: updateStatus,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', { projectId }] })
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      navigate(location.pathname, { replace: true })
      toast.success(data)
    }
  })

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const status = e.target.value as TaskStatus
    const data = { projectId, taskId, status }
    mutate(data)
  }

  if (isError) {
    toast.error(error.message)
    return <Navigate to={`/projects/${projectId}`} />
  }

  if (!data) return
  return (
    <>
      <Transition appear show={show} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => {
            navigate(location.pathname, { replace: true })
          }}
        >
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/60" />
          </TransitionChild>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <DialogPanel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all">
                  {/* Header */}
                  <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${priorityStyles[data.priority]}`}
                        >
                          {priorityTranslations[data.priority]}
                        </span>
                        {data.dueDate && (
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${new Date(data.dueDate) < new Date() ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}
                          >
                            Límite: {formatDate(data.dueDate)}
                          </span>
                        )}
                      </div>
                      <DialogTitle
                        as="h3"
                        className="text-lg font-bold text-slate-800 line-clamp-2"
                      >
                        {data.name}
                      </DialogTitle>
                      <p className="text-xs text-slate-400 mt-1">
                        Creada {formatDate(data.createdAt)} · Actualizada{' '}
                        {formatDate(data.updatedAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(location.pathname, { replace: true })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Body */}
                  <div className="px-6 py-5 space-y-5 overflow-y-auto max-h-[65vh]">
                    {/* Meta */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 rounded-lg px-4 py-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                          Creado por
                        </p>
                        <p className="text-sm font-medium text-slate-700">{data.createdBy.name}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg px-4 py-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                          Asignado a
                        </p>
                        <p className="text-sm font-medium text-slate-700">
                          {data.assignee ? (
                            data.assignee.name
                          ) : (
                            <span className="text-slate-400">Sin asignar</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                        Descripción
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">{data.description}</p>
                    </div>

                    {/* Status */}
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                        Estado actual
                      </p>
                      {canEdit || data.assignee?._id === userId ? (
                        <select
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
                          defaultValue={data.status}
                          onChange={handleChange}
                        >
                          {Object.entries(statusTranslations).map(([key, value]) => (
                            <option key={key} value={key}>
                              {value}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600">
                          {statusTranslations[data.status]}
                        </p>
                      )}
                    </div>

                    {/* Activity log */}
                    {data.completedBy.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
                          Historial de cambios
                        </p>
                        <ul className="space-y-2">
                          {data.completedBy.map((activityLog) => (
                            <li key={activityLog._id} className="flex items-center gap-2 text-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" />
                              {activityLog.type === 'assignment' ? (
                                <>
                                  <span className="font-semibold text-slate-700">
                                    Asignada a {activityLog.assignedTo?.name ?? 'sin asignar'}
                                  </span>
                                  <span className="text-slate-400">por</span>
                                  <span className="text-slate-600">{activityLog.user.name}</span>
                                </>
                              ) : (
                                <>
                                  <span className="font-semibold text-slate-700">
                                    {statusTranslations[activityLog.status]}
                                  </span>
                                  <span className="text-slate-400">por</span>
                                  <span className="text-slate-600">{activityLog.user.name}</span>
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Notes */}
                    <div className="border-t border-slate-100 pt-5">
                      <NotesPanel
                        notes={data.notes}
                        canAddNotes={
                          canEdit || data.createdBy._id === userId || data.assignee?._id === userId
                        }
                      />
                    </div>
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}
