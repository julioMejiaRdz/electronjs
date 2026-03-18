import { Fragment, JSX, useEffect, useMemo, useState } from 'react'
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from '@headlessui/react'
import { EllipsisVerticalIcon, PlusIcon, FolderOpenIcon } from '@heroicons/react/20/solid'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteProject, getProjects } from '@/api/ProjectAPI'
import { useAuth } from '@/hooks/useAuth'
import DeleteConfirmModal from '@/components/DeleteConfirmModal'
import Pagination from '@/components/Pagination'
import { projectStatusTranslations } from '@/locales/es'
import { ProjectTaskMetrics } from '@/components/projects/ProjectTaskMetrics'
import type { ProjectStatus } from '@/types/index'
import { toast } from 'react-toastify'
import Loading from '@renderer/components/Loading'

const PAGE_SIZE = 9

const projectStatusStyles: { [key: string]: string } = {
  planning: 'bg-slate-100 text-slate-600',
  active: 'bg-emerald-100 text-emerald-700',
  on_hold: 'bg-amber-100 text-amber-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-600'
}

const projectStatusBorder: { [key: string]: string } = {
  planning: 'border-l-slate-300',
  active: 'border-l-emerald-400',
  on_hold: 'border-l-amber-400',
  completed: 'border-l-blue-400',
  cancelled: 'border-l-red-400'
}

const statusPills: [ProjectStatus | 'all', string, string, string][] = [
  ['all', 'Todos', 'bg-slate-800 text-white', 'bg-slate-100 text-slate-500 hover:bg-slate-200'],
  [
    'planning',
    'Planificado',
    'bg-slate-500 text-white',
    'bg-slate-100 text-slate-500 hover:bg-slate-200'
  ],
  [
    'active',
    'Activo',
    'bg-emerald-500 text-white',
    'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
  ],
  [
    'on_hold',
    'En pausa',
    'bg-amber-500 text-white',
    'bg-amber-50 text-amber-600 hover:bg-amber-100'
  ],
  [
    'completed',
    'Completado',
    'bg-blue-500 text-white',
    'bg-blue-50 text-blue-600 hover:bg-blue-100'
  ],
  ['cancelled', 'Cancelado', 'bg-red-500 text-white', 'bg-red-50 text-red-600 hover:bg-red-100']
]

export default function DashboardView(): JSX.Element | undefined {
  const { data: user, isLoading: authLoading } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects
  })

  const queryClient = useQueryClient()
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null)

  const { mutateAsync: deleteProjectMutation } = useMutation({
    mutationFn: deleteProject,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success(data)
    }
  })

  const projectToDelete = deleteProjectId ? data?.find((p) => p._id === deleteProjectId) : null

  useEffect(() => {
    if (localStorage.getItem('show_welcome') && user) {
      toast.success(`Bienvenido ${user.name}`)
      localStorage.removeItem('show_welcome')
    }
  })

  const [filterStatus, setFilterStatus] = useState<ProjectStatus | 'all'>('all')
  const [filterWorkspace, setFilterWorkspace] = useState<string>('all')
  const [page, setPage] = useState(1)

  const workspaces = useMemo(() => {
    if (!data) return []
    const map = new Map<string, string>()
    for (const project of data) {
      const key = project.workspace?._id ?? '__none__'
      const label = project.workspace?.name ?? 'Sin Workspace'
      if (!map.has(key)) map.set(key, label)
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [data])

  const filtered = useMemo(() => {
    if (!data) return []
    return data.filter((project) => {
      const matchesStatus = filterStatus === 'all' || project.status === filterStatus
      const matchesWorkspace =
        filterWorkspace === 'all' ||
        (filterWorkspace === '__none__'
          ? !project.workspace
          : project.workspace?._id === filterWorkspace)
      return matchesStatus && matchesWorkspace
    })
  }, [data, filterStatus, filterWorkspace])

  // Reinicia la página al cambiar filtros
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; projects: typeof paginated }>()
    for (const project of paginated) {
      const key = project.workspace?._id ?? '__none__'
      const label = project.workspace?.name ?? 'Sin Workspace'
      if (!map.has(key)) map.set(key, { label, projects: [] })
      map.get(key)!.projects.push(project)
    }
    return Array.from(map.entries()).map(([key, val]) => ({ key, ...val }))
  }, [paginated])

  const hasActiveFilters = filterStatus !== 'all' || filterWorkspace !== 'all'

  const handleFilterStatus = (value: ProjectStatus | 'all'): void => {
    setFilterStatus(value)
    setPage(1)
  }

  const handleFilterWorkspace = (value: string): void => {
    setFilterWorkspace(value)
    setPage(1)
  }

  if (isLoading && authLoading) return <Loading />

  if (data && user)
    return (
      <>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-black text-slate-800">Mis Proyectos</h1>
            <p className="text-slate-500 mt-1">
              Administra y monitorea el progreso de los proyectos que formas parte en{' '}
              <span className="font-bold">COMPRES</span>
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-600 px-5 py-2.5 text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors shadow-sm w-fit"
            to="/projects/create"
          >
            <PlusIcon className="h-4 w-4" />
            Nuevo Proyecto
          </Link>
        </div>

        {data.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide shrink-0">
                Estado
              </span>
              <div className="flex flex-wrap gap-1">
                {statusPills.map(([value, label, activeClass, inactiveClass]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleFilterStatus(value)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${filterStatus === value ? activeClass : inactiveClass}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {workspaces.length > 1 && (
              <>
                <div className="h-5 w-px bg-slate-200 hidden sm:block" />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide shrink-0">
                    Workspace
                  </span>
                  <select
                    className="text-xs text-start font-semibold bg-slate-100 text-slate-600 rounded-full px-10 py-1.5 border-0 cursor-pointer hover:bg-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300"
                    value={filterWorkspace}
                    onChange={(e) => handleFilterWorkspace(e.target.value)}
                  >
                    <option value="all" className="">
                      Todos
                    </option>
                    {workspaces.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {hasActiveFilters && (
              <>
                <div className="h-5 w-px bg-slate-200 hidden sm:block" />
                <button
                  type="button"
                  className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer"
                  onClick={() => {
                    setFilterStatus('all')
                    setFilterWorkspace('all')
                    setPage(1)
                  }}
                >
                  <span>✕</span> Limpiar
                </button>
              </>
            )}
          </div>
        )}

        {filtered.length > 0 ? (
          <div className="space-y-10">
            {grouped.map(({ key, label, projects }) => (
              <div key={key}>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                    {label}
                  </h2>
                  <span className="bg-slate-200 text-slate-500 text-xs font-semibold px-2 py-0.5 rounded-full">
                    {projects.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {projects.map((project) => (
                    <div
                      key={project._id}
                      className={`bg-white rounded-xl border border-slate-100 border-l-4 shadow-sm hover:shadow-md transition-shadow flex flex-col ${projectStatusBorder[project.status]}`}
                    >
                      <div className="p-5 flex-1">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex flex-wrap gap-1.5">
                            {project.manager._id === user._id ? (
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200">
                                Manager
                              </span>
                            ) : (
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-600 border border-sky-200">
                                Colaborador
                              </span>
                            )}
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${projectStatusStyles[project.status]}`}
                            >
                              {projectStatusTranslations[project.status]}
                            </span>
                          </div>
                          <Menu as="div" className="relative shrink-0">
                            <MenuButton className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                              <EllipsisVerticalIcon className="h-5 w-5" aria-hidden="true" />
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
                              <MenuItems className="absolute right-0 z-10 mt-1 w-44 origin-top-right rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
                                <MenuItem>
                                  <Link
                                    to={`/projects/${project._id}`}
                                    className="block px-3 py-2 text-sm text-gray-700 hover:bg-slate-50"
                                  >
                                    Ver Proyecto
                                  </Link>
                                </MenuItem>
                                {project.manager._id === user._id && (
                                  <>
                                    <MenuItem>
                                      <Link
                                        to={`/projects/${project._id}/edit`}
                                        className="block px-3 py-2 text-sm text-gray-700 hover:bg-slate-50"
                                      >
                                        Editar Proyecto
                                      </Link>
                                    </MenuItem>
                                    <MenuItem>
                                      <button
                                        type="button"
                                        className="block w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 cursor-pointer"
                                        onClick={() => setDeleteProjectId(project._id)}
                                      >
                                        Eliminar Proyecto
                                      </button>
                                    </MenuItem>
                                  </>
                                )}
                              </MenuItems>
                            </Transition>
                          </Menu>
                        </div>

                        <Link
                          to={`/projects/${project._id}`}
                          className="block text-lg font-bold text-slate-800 hover:text-blue-800 transition-colors line-clamp-1 mb-1"
                        >
                          {project.projectName}
                        </Link>
                        <p className="text-xs text-slate-600 mb-2">
                          <span className="">
                            {project.manager._id === user._id
                              ? ''
                              : 'Manager: ' + project.manager.name}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600 mb-2">Cliente: {project.clientName}</p>
                        <p className="text-sm text-black line-clamp-2">{project.description}</p>
                      </div>

                      <div className="border-t border-slate-100 px-5 py-3">
                        <ProjectTaskMetrics tasks={project.tasks} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : data.length > 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FolderOpenIcon className="h-12 w-12 text-slate-200 mb-3" />
            <h3 className="text-base font-semibold text-slate-600 mb-1">Sin resultados</h3>
            <p className="text-slate-400 text-sm mb-4">
              No hay proyectos que coincidan con los filtros seleccionados
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterStatus('all')
                setFilterWorkspace('all')
                setPage(1)
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold transition-colors cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <FolderOpenIcon className="h-16 w-16 text-slate-200 mb-4" />
            <h3 className="text-lg font-semibold text-slate-600 mb-1">Sin proyectos aún</h3>
            <p className="text-slate-400 text-sm mb-6">
              Crea tu primer proyecto para empezar a organizar tu equipo
            </p>
          </div>
        )}
        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between mt-6">
            <p className="text-xs text-slate-400">
              Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)}{' '}
              de {filtered.length} proyectos
            </p>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
        <DeleteConfirmModal
          show={!!deleteProjectId}
          onClose={() => setDeleteProjectId(null)}
          onConfirm={async () => {
            await deleteProjectMutation(deleteProjectId!)
          }}
          title="Eliminar Proyecto"
          description={
            projectToDelete
              ? `"${projectToDelete.projectName}"`
              : 'Esta acción no se puede deshacer'
          }
        />
      </>
    )
  return
}
