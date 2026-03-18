import type { TaskSummary } from '@/types/index'
import { JSX } from 'react'

type ProjectTaskMetricsProps = {
  tasks: TaskSummary[]
}

export function ProjectTaskMetrics({ tasks }: ProjectTaskMetricsProps): JSX.Element {
  const total = tasks.length
  if (total === 0) return <p className="mx-auto self-center text-xs text-slate-400">Sin tareas</p>

  const completed = tasks.filter((t) => t.status === 'completed').length
  const overdue = tasks.filter(
    (t) => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) < new Date()
  ).length
  const progress = Math.round((completed / total) * 100)

  return (
    <div className=" space-y-1.5 self-center">
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all ${progress === 100 ? 'bg-emerald-500' : 'bg-teal-400'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 shrink-0">{progress}%</span>
      </div>
      <div className="flex gap-3 text-xs text-slate-400">
        <span>
          {completed}/{total} completadas
        </span>
        {overdue > 0 && (
          <span className="text-red-500 font-semibold">
            {overdue} {overdue !== 1 ? 'tareas vencidas' : 'tarea vencida'}
          </span>
        )}
      </div>
    </div>
  )
}
