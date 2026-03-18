import React, { JSX, useState } from 'react'
import { DndContext, type DragEndEvent } from '@dnd-kit/core'
import type { Project, TaskPriority, TaskProject, TaskStatus, TeamRole } from '@/types/index'
import TaskCard from './TaskCard'
import TaskListView from './TaskListView'
import { statusTranslations } from '@/locales/es'
import { Highlighter } from '@/components/ui/highlighter'
import DropTask from './DropTask'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateStatus } from '@/api/TaskAPI'
import { toast } from 'react-toastify'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ClockIcon,
  PauseCircleIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon
} from '@heroicons/react/20/solid'

type TeamEntry = { user: string; role: TeamRole }

type TaskListProps = {
  tasks: TaskProject[]
  canEdit: boolean
  userId: string
  team: TeamEntry[]
}

type GroupedTasks = {
  [key: string]: TaskProject[]
}

const statusStyles: { [key: string]: string } = {
  pending: 'border-t-slate-500',
  onHold: 'border-t-red-500',
  inProgress: 'border-t-blue-500',
  underReview: 'border-t-amber-500',
  completed: 'border-t-emerald-500'
}

const statusHighlightColors: { [key: string]: string } = {
  pending: '#e2e8f0',
  onHold: '#fecaca',
  inProgress: '#bfdbfe',
  underReview: '#fde68a',
  completed: '#a7f3d0'
}

const statusIcons: { [key: string]: React.ElementType } = {
  pending: ClockIcon,
  onHold: PauseCircleIcon,
  inProgress: ArrowPathIcon,
  underReview: MagnifyingGlassIcon,
  completed: CheckCircleIcon
}

const statusIconColors: { [key: string]: string } = {
  pending: 'text-slate-400',
  onHold: 'text-red-400',
  inProgress: 'text-blue-400',
  underReview: 'text-amber-400',
  completed: 'text-emerald-400'
}

const initialStatusGroups: GroupedTasks = {
  pending: [],
  onHold: [],
  inProgress: [],
  underReview: [],
  completed: []
}

export default function TaskList({ tasks, canEdit, userId, team }: TaskListProps): JSX.Element {
  const params = useParams()
  const projectId = params.projectId!
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'all'>('all')
  const [filterAssignee, setFilterAssignee] = useState<string>('all')

  const { mutate } = useMutation({
    mutationFn: updateStatus,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', { projectId }] })
      navigate({ search: '' }, { replace: true })
      toast.success(data)
    }
  })

  const assignees = Array.from(
    new Map(tasks.filter((t) => t.assignee).map((t) => [t.assignee!._id, t.assignee!])).values()
  )

  const filteredTasks = tasks.filter((task) => {
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority
    const matchesAssignee =
      filterAssignee === 'all' ||
      (filterAssignee === 'unassigned' ? !task.assignee : task.assignee?._id === filterAssignee)
    return matchesPriority && matchesAssignee
  })

  const groupedTasks = filteredTasks.reduce((acc, task) => {
    let currentGroup = acc[task.status] ? [...acc[task.status]] : []
    currentGroup = [...currentGroup, task]
    return { ...acc, [task.status]: currentGroup }
  }, initialStatusGroups)

  const handleDragEnd = (e: DragEndEvent): void => {
    const { over, active } = e
    if (over && over.id) {
      const taskId = active.id.toString()
      const status = over.id as TaskStatus
      const prevStatus = active.data.current?.task_status as TaskStatus

      if (prevStatus !== status) {
        mutate({ projectId, taskId, status })
      } else {
        toast.info('Sin cambios detectados')
      }

      queryClient.setQueryData(['project', { projectId }], (prevData: Project) => {
        if (!prevData) return prevData
        const updatedTasks = prevData.tasks.map((task) => {
          if (task._id === taskId) return { ...task, status }
          return task
        })
        return { ...prevData, tasks: updatedTasks }
      })
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 my-8">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h2 className="text-3xl font-bold text-slate-800">Tareas</h2>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all cursor-pointer ${view === 'kanban' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all cursor-pointer ${view === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Lista
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-white border border-slate-200 px-4 py-3 rounded-lg">
          {/* Priority pills */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide shrink-0">
              Prioridad
            </span>
            <div className="flex gap-1">
              {(
                [
                  [
                    'all',
                    'Todas',
                    'bg-slate-800 text-white',
                    'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  ],
                  [
                    'low',
                    'Baja',
                    'bg-slate-600 text-white',
                    'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  ],
                  [
                    'medium',
                    'Media',
                    'bg-blue-500 text-white',
                    'bg-blue-50 text-blue-500 hover:bg-blue-100'
                  ],
                  [
                    'high',
                    'Alta',
                    'bg-orange-500 text-white',
                    'bg-orange-50 text-orange-500 hover:bg-orange-100'
                  ],
                  [
                    'urgent',
                    'Urgente',
                    'bg-red-500 text-white',
                    'bg-red-50 text-red-500 hover:bg-red-100'
                  ]
                ] as [string, string, string, string][]
              ).map(([value, label, activeClass, inactiveClass]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilterPriority(value as TaskPriority | 'all')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${filterPriority === value ? activeClass : inactiveClass}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* Assignee */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide shrink-0">
              Asignado
            </span>
            <select
              className=" text-xs font-semibold bg-slate-100 text-slate-600 rounded-full px-10 py-1.5 border-0 cursor-pointer hover:bg-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300"
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
            >
              <option value="all">Todos</option>
              <option value="unassigned">Sin asignar</option>
              {assignees.map((a) => (
                <option key={a._id} value={a._id}>
                  {a._id === userId ? 'A mí' : a.name}
                </option>
              ))}
            </select>
          </div>

          {(filterPriority !== 'all' || filterAssignee !== 'all') && (
            <>
              <div className="h-5 w-px bg-slate-200 hidden sm:block" />
              <button
                type="button"
                className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer"
                onClick={() => {
                  setFilterPriority('all')
                  setFilterAssignee('all')
                }}
              >
                <span>✕</span> Limpiar
              </button>
            </>
          )}
        </div>
      </div>

      {view === 'list' ? (
        <TaskListView tasks={filteredTasks} canEdit={canEdit} userId={userId} team={team} />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0">
          <DndContext onDragEnd={handleDragEnd}>
            {Object.entries(groupedTasks).map(([status, tasks]) => (
              <div
                key={status}
                className="min-w-70 w-70 sm:min-w-75 sm:w-75 2xl:min-w-0 2xl:w-1/5 shrink-0 snap-start"
              >
                <div
                  className={`flex items-center justify-between px-3 py-2.5 bg-white rounded-t-lg border border-b-0 border-slate-200 border-t-4 ${statusStyles[status]}`}
                >
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                    {React.createElement(statusIcons[status], {
                      className: `h-4 w-4 shrink-0 ${statusIconColors[status]}`
                    })}
                    <Highlighter
                      action="underline"
                      color={statusHighlightColors[status]}
                      strokeWidth={3}
                    >
                      {statusTranslations[status]}
                    </Highlighter>
                  </h3>
                  <span className="text-xs font-bold bg-slate-100 text-slate-500 rounded-full w-5 h-5 flex items-center justify-center">
                    {tasks.length}
                  </span>
                </div>
                <div className="border border-t-0 border-slate-200 rounded-b-lg bg-slate-50 p-2 min-h-30">
                  <DropTask status={status} />
                  <ul className="space-y-2">
                    {tasks.length === 0 ? (
                      <li className="text-slate-400 text-xs text-center py-6 select-none">
                        Sin tareas
                      </li>
                    ) : (
                      tasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          canEdit={canEdit}
                          userId={userId}
                          color={statusHighlightColors[status]}
                          team={team}
                        />
                      ))
                    )}
                  </ul>
                </div>
              </div>
            ))}
          </DndContext>
        </div>
      )}
    </>
  )
}
