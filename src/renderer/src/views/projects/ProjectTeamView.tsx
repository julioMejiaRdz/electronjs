import AddMemberModal from '@/components/team/AddMemberModal'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteUserToProject, getProjectTeam, updateMemberRole } from '@/api/TeamAPI'
import { ChevronLeftIcon, TrashIcon, UserPlusIcon } from '@heroicons/react/20/solid'
import { toast } from 'react-toastify'
import type { TeamMemeber, TeamRole } from '@/types/index'
import { teamRoleTranslations } from '@/locales/es'
import { roleBadgeColor } from '@/utils/utils'
import { JSX } from 'react'
import Loading from '@renderer/components/Loading'
const ROLES: TeamRole[] = ['backend_dev', 'frontend_dev', 'fullstack_dev', 'observer', 'generic']

export default function ProjectTeamView(): JSX.Element | undefined {
  const navigate = useNavigate()
  const params = useParams()
  const queryClient = useQueryClient()
  const projectId = params.projectId!

  const { data, isLoading, isError } = useQuery({
    queryKey: ['projectTeam', projectId],
    queryFn: () => getProjectTeam(projectId),
    retry: false
  })

  const { mutate: removeMember } = useMutation({
    mutationFn: deleteUserToProject,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      queryClient.invalidateQueries({ queryKey: ['projectTeam', projectId] })
    }
  })

  const { mutate: changeRole } = useMutation({
    mutationFn: updateMemberRole,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      queryClient.invalidateQueries({ queryKey: ['projectTeam', projectId] })
    }
  })

  const handleDelete = (userId: TeamMemeber['_id']): void => {
    removeMember({ userId, projectId })
  }

  const handleRoleChange = (userId: TeamMemeber['_id'], role: TeamRole): void => {
    changeRole({ userId, projectId, role })
  }

  if (isLoading) return <Loading />
  if (isError) return <Navigate to="/404" />

  if (data)
    return (
      <>
        <Link
          to={`/projects/${projectId}`}
          className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-6"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Volver al Proyecto
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800">Equipo del Proyecto</h1>
            <p className="text-slate-500 mt-1">Gestiona los colaboradores de este proyecto</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 bg-teal-500 hover:bg-teal-600 px-4 py-2 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm shrink-0 cursor-pointer"
            onClick={() => navigate('?addMember=true')}
          >
            <UserPlusIcon className="h-4 w-4" />
            Agregar Colaborador
          </button>
        </div>

        {data.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
            <p className="text-slate-400 text-sm">No hay miembros en este equipo aún.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100">
            {data.map((member) => (
              <div key={member._id} className="flex items-center justify-between px-6 py-4 gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm uppercase shrink-0">
                    {member.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{member.name}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`hidden sm:inline-flex text-xs font-semibold px-2.5 py-1 rounded-full ${roleBadgeColor[member.role]}`}
                  >
                    {teamRoleTranslations[member.role]}
                  </span>
                  <select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member._id, e.target.value as TeamRole)}
                    className="text-xs border border-slate-200 rounded-lg px-6 py-1 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400 cursor-pointer"
                    title="Cambiar rol"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {teamRoleTranslations[r]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    title="Eliminar del proyecto"
                    onClick={() => handleDelete(member._id)}
                    className="text-slate-300 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50 cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <AddMemberModal />
      </>
    )
  return
}
