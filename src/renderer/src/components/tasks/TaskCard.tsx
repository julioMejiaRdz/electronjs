import { Fragment } from 'react/jsx-runtime'
import type { TaskProject, TeamRole } from '@/types/index'
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from '@headlessui/react'
import { EllipsisVerticalIcon, EyeIcon, LinkIcon } from '@heroicons/react/20/solid'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTask } from '@/api/TaskAPI'
import { toast } from 'react-toastify'
import { useDraggable } from '@dnd-kit/core'
import { priorityTranslations, teamRoleTranslations } from '@/locales/es'
import { formatDate, getUserAvatarColor, roleBadgeColor } from '@/utils/utils'
import { isTaskAssignee, isTaskCreator } from '@/utils/policies'
import { JSX, useState } from 'react'
import DeleteConfirmModal from '../DeleteConfirmModal'
import { Highlighter } from '@/components/ui/highlighter'

const priorityStyles: { [key: string]: string } = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700'
}

type TeamEntry = { user: string; role: TeamRole }

type TaskCardProps = {
  task: TaskProject
  canEdit: boolean
  userId: string
  color: string
  team: TeamEntry[]
}

export default function TaskCard({
  task,
  canEdit,
  userId,
  color,
  team
}: TaskCardProps): JSX.Element {
  const assigneeRole = task.assignee
    ? team.find((m) => m.user === task.assignee!._id)?.role
    : undefined
  const canModify =
    canEdit || isTaskAssignee(task, userId) || (!task.assignee && isTaskCreator(task, userId))
  const canInteract = canEdit || isTaskCreator(task, userId) || isTaskAssignee(task, userId)
  const canDrag =
    canEdit || isTaskAssignee(task, userId) || (!task.assignee && isTaskCreator(task, userId))

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task._id,
    data: {
      task_status: task.status
    },
    disabled: !canDrag
  })
  const params = useParams()
  const projectId = params.projectId!
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [now] = useState(() => Date.now())
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const { mutateAsync } = useMutation({
    mutationFn: deleteTask,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', { projectId }] })
      toast.success(data)
    }
  })

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date()
  const isDueSoon =
    task.dueDate && !isOverdue && new Date(task.dueDate).getTime() - now < 2 * 24 * 60 * 60 * 1000

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px,${transform.y}px, 0)`,
        padding: '1.25rem',
        backgroundColor: '#FFF',
        with: '300px',
        display: 'flex',
        borderColor: 'rgb(203 213 225 / var(--tw-border-opacity))'
      }
    : undefined

  return (
    <>
      <li className="relative bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex justify-between gap-2 p-3 my-3">
        <div className="absolute -top-3 -right-2 z-10  rounded-full p-1 text-slate-500 ">
          <LinkIcon className="h-5 w-5" />
        </div>
        <div
          {...listeners}
          {...attributes}
          ref={setNodeRef}
          style={style}
          className={`min-w-0 flex flex-col gap-y-1.5 ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''}`}
        >
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full self-start ${priorityStyles[task.priority]}`}
          >
            {priorityTranslations[task.priority]}
          </span>
          <p className="text-sm font-semibold text-slate-800 leading-snug">
            <Highlighter action="highlight" color={color} strokeWidth={1.5} animationDuration={600}>
              {task.name}
            </Highlighter>
          </p>
          {task.description && (
            <p className="text-xs text-slate-400 line-clamp-2">{task.description}</p>
          )}
          <div className="mt-0.5">
            {task.dueDate && (
              <p
                className={`text-xs font-medium ${isOverdue ? 'text-red-500' : isDueSoon ? 'text-amber-500' : 'text-slate-400'}`}
              >
                {formatDate(task.dueDate)}
              </p>
            )}
            {task.assignee && (
              <div className="flex items-center mt-2 gap-1 flex-wrap">
                <span
                  className={`w-4 h-4 rounded-full ${getUserAvatarColor(task.assignee._id)} flex items-center justify-center text-white text-[9px] font-bold shrink-0`}
                >
                  {task.assignee.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-xs text-slate-400">{task.assignee.name}</span>
                {assigneeRole && (
                  <span
                    className={`text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full ${roleBadgeColor[assigneeRole]}`}
                  >
                    {teamRoleTranslations[assigneeRole]}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="flex shrink-0">
          {canInteract ? (
            <Menu as="div" className="relative flex-none">
              <MenuButton className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <span className="sr-only">opciones</span>
                <EllipsisVerticalIcon className="h-4 w-4" aria-hidden="true" />
              </MenuButton>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <MenuItems className="absolute right-0 z-10 mt-1 w-44 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black/5 focus:outline-none py-1">
                  <MenuItem>
                    <button
                      type="button"
                      className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => navigate({ search: `?viewTask=${task._id}` })}
                    >
                      Ver Tarea
                    </button>
                  </MenuItem>

                  {canModify && (
                    <>
                      <MenuItem>
                        <button
                          type="button"
                          className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => navigate({ search: `?editTask=${task._id}` })}
                        >
                          Editar Tarea
                        </button>
                      </MenuItem>
                      <div className="border-t border-slate-100 my-1" />

                      <MenuItem>
                        <button
                          type="button"
                          className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          onClick={() => setShowDeleteModal(true)}
                        >
                          Eliminar Tarea
                        </button>
                      </MenuItem>
                    </>
                  )}
                </MenuItems>
              </Transition>
            </Menu>
          ) : (
            <button
              type="button"
              title="Ver tarea"
              className="p-1 rounded-md text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
              onClick={() => navigate({ search: `?viewTask=${task._id}` })}
            >
              <EyeIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </li>
      <DeleteConfirmModal
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={async () => {
          await mutateAsync({ taskId: task._id, projectId })
        }}
        title="Eliminar Tarea"
        description={`"${task.name}"`}
      />
    </>
  )
}
