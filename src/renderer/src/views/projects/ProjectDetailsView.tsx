import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getFullProject } from '@/api/ProjectAPI'
import AddTaskModal from '@/components/tasks/AddTaskModal'
import TaskList from '@/components/tasks/TaskList'
import EditTaskData from '@/components/tasks/EditTaskData'
import TaskModalDetails from '@/components/tasks/TaskModalDetails'
import ProjectCommentsPanel from '@/components/projects/ProjectCommentsPanel'
import ProjectResourcesPanel from '@/components/projects/ProjectResourcesPanel'
import { useAuth } from '@/hooks/useAuth'
import { isManager } from '@/utils/policies'
import { JSX, useMemo } from 'react'
import {
  PlusIcon,
  UserGroupIcon,
  PencilSquareIcon,
  ChevronLeftIcon
} from '@heroicons/react/20/solid'
import { projectStatusTranslations, teamRoleTranslations } from '@/locales/es'
import Loading from '@renderer/components/Loading'

const projectStatusStyles: { [key: string]: string } = {
  planning: 'bg-slate-100 text-slate-600',
  active: 'bg-emerald-100 text-emerald-700',
  on_hold: 'bg-amber-100 text-amber-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-600'
}

export default function ProjectDetailsView(): JSX.Element | undefined {
  const { data: user, isLoading: authLoading } = useAuth()
  const navigate = useNavigate()
  const params = useParams()
  const projectId = params.projectId!
  const { data, isLoading, isError } = useQuery({
    queryKey: ['project', { projectId }],
    queryFn: () => getFullProject(projectId)
  })

  const canEdit = useMemo(() => data?.manager === user?._id, [data, user])
  const userRole = useMemo(() => data?.team.find((m) => m.user === user?._id)?.role, [data, user])
  if (isError) return <Navigate to="/404" />
  if (isLoading && authLoading) return <Loading />

  if (data && user)
    return (
      <>
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-6"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Mis Proyectos
        </Link>

        {/* Project header card */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${projectStatusStyles[data.status]}`}
                >
                  {projectStatusTranslations[data.status]}
                </span>
                {isManager(data.manager, user._id) ? (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200">
                    Manager
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-600 border border-teal-200">
                    {userRole ? `Colaborador · ${teamRoleTranslations[userRole]}` : 'Colaborador'}
                  </span>
                )}
                {data.workspace && (
                  <span className="text-xs text-slate-400 font-medium">{data.workspace.name}</span>
                )}
              </div>
              <h1 className="text-3xl font-black text-slate-800 truncate">{data.projectName}</h1>
              <p className=" text-slate-500 mt-1 text-md line-clamp-2">{data.description}</p>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 bg-teal-500 hover:bg-teal-600 px-4 py-2 text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors shadow-sm"
                onClick={() => navigate('?newTask=true')}
              >
                <PlusIcon className="h-4 w-4" />
                Nueva Tarea
              </button>
              {isManager(data.manager, user._id) && (
                <>
                  <Link
                    to={'team'}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
                  >
                    <UserGroupIcon className="h-4 w-4 text-slate-400" />
                    Colaboradores
                  </Link>
                  <Link
                    to={'edit'}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
                  >
                    <PencilSquareIcon className="h-4 w-4 text-slate-400" />
                    Editar
                  </Link>
                </>
              )}
            </div>
          </div>
          <TaskList tasks={data.tasks} canEdit={canEdit} userId={user._id} team={data.team} />
        </div>
        <ProjectResourcesPanel />
        <ProjectCommentsPanel />
        <AddTaskModal />
        <EditTaskData isManager={canEdit} userId={user._id} />
        <TaskModalDetails canEdit={canEdit} userId={user._id} />
      </>
    )
  return
}
