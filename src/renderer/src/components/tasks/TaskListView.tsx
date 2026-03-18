import { JSX, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { deleteTask } from '@/api/TaskAPI'
import { priorityTranslations, statusTranslations, teamRoleTranslations } from '@/locales/es'
import { formatDate, getUserAvatarColor } from '@/utils/utils'
import { isTaskCreator, isTaskAssignee } from '@/utils/policies'
import type { TaskProject, TeamRole } from '@/types/index'
import DeleteConfirmModal from '../DeleteConfirmModal'
import { Highlighter } from '@/components/ui/highlighter'

const priorityStyles: { [key: string]: string } = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700'
}

const statusStyles: { [key: string]: string } = {
  pending: 'bg-slate-100 text-slate-600',
  onHold: 'bg-red-100 text-red-600',
  inProgress: 'bg-blue-100 text-blue-700',
  underReview: 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700'
}

type TeamEntry = { user: string; role: TeamRole }

type TaskListViewProps = {
  tasks: TaskProject[]
  canEdit: boolean
  userId: string
  team: TeamEntry[]
}

export default function TaskListView({
  tasks,
  canEdit,
  userId,
  team
}: TaskListViewProps): JSX.Element {
  const params = useParams()
  const projectId = params.projectId!
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null)

  const { mutateAsync } = useMutation({
    mutationFn: deleteTask,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', { projectId }] })
      toast.success(data)
    }
  })

  const selectedTask = deleteTaskId ? tasks.find((t) => t._id === deleteTaskId) : null

  if (tasks.length === 0) {
    return <p className="text-center py-10 text-gray-500">No hay tareas</p>
  }

  return (
    <>
      <DeleteConfirmModal
        show={!!deleteTaskId}
        onClose={() => setDeleteTaskId(null)}
        onConfirm={async () => {
          await mutateAsync({ taskId: deleteTaskId!, projectId })
        }}
        title="Eliminar Tarea"
        description={selectedTask ? `"${selectedTask.name}"` : 'Esta acción no se puede deshacer'}
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse bg-white shadow-sm">
          <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200">Tarea</th>
              <th className="px-4 py-3 border-b border-slate-200">Estado</th>
              <th className="px-4 py-3 border-b border-slate-200">Prioridad</th>
              <th className="px-4 py-3 border-b border-slate-200">Asignado</th>
              <th className="px-4 py-3 border-b border-slate-200">Fecha Límite</th>
              <th className="px-4 py-3 border-b border-slate-200">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const canModify =
                canEdit ||
                isTaskAssignee(task, userId) ||
                (!task.assignee && isTaskCreator(task, userId))
              const isOverdue = task.dueDate && new Date(task.dueDate) < new Date()
              return (
                <tr
                  key={task._id}
                  className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-700">
                      <Highlighter
                        action="highlight"
                        color="#e0f2fe"
                        strokeWidth={1}
                        animationDuration={500}
                        iterations={1}
                        padding={3}
                      >
                        {task.name}
                      </Highlighter>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{task.description}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${statusStyles[task.status]}`}
                    >
                      {statusTranslations[task.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${priorityStyles[task.priority]}`}
                    >
                      {priorityTranslations[task.priority]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {task.assignee ? (
                      (() => {
                        const role = team.find((m) => m.user === task.assignee!._id)?.role
                        return (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`w-5 h-5 rounded-full ${getUserAvatarColor(task.assignee._id)} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                            >
                              {task.assignee.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="text-slate-600">{task.assignee.name}</span>
                            {role && (
                              <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">
                                {teamRoleTranslations[role]}
                              </span>
                            )}
                          </div>
                        )
                      })()
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td
                    className={`px-4 py-3 text-xs font-medium ${isOverdue ? 'text-red-600' : 'text-slate-500'}`}
                  >
                    {task.dueDate ? (
                      formatDate(task.dueDate)
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="text-xs text-teal-600 hover:underline cursor-pointer"
                        onClick={() => navigate({ search: `?viewTask=${task._id}` })}
                      >
                        Ver
                      </button>
                      {canModify && (
                        <>
                          <button
                            type="button"
                            className="text-xs text-slate-600 hover:underline cursor-pointer"
                            onClick={() => navigate({ search: `?editTask=${task._id}` })}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="text-xs text-red-500 hover:underline cursor-pointer"
                            onClick={() => setDeleteTaskId(task._id)}
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
