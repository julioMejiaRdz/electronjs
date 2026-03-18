import { JSX, useState } from 'react'
import { addUserToProject } from '@/api/TeamAPI'
import type { Project, User, TeamRole } from '@/types/index'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { UserPlusIcon } from '@heroicons/react/20/solid'
import { teamRoleTranslations } from '@/locales/es'

const ROLES: TeamRole[] = ['backend_dev', 'frontend_dev', 'fullstack_dev', 'observer', 'generic']

type SearchResultProps = {
  user: User
  projectId: Project['_id']
  reset: () => void
}

export default function SearchResult({ user, projectId, reset }: SearchResultProps): JSX.Element {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const [role, setRole] = useState<TeamRole>('generic')

  const { mutate, isPending } = useMutation({
    mutationFn: addUserToProject,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      reset()
      navigate(location.pathname, { replace: true })
      queryClient.invalidateQueries({ queryKey: ['projectTeam', projectId] })
    }
  })

  return (
    <div className="flex flex-col gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm uppercase shrink-0">
          {user.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800">{user.name}</p>
          <p className="text-xs text-slate-400">{user.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <p className="text-xs text-gray-400">Rol:</p>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as TeamRole)}
          className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {teamRoleTranslations[r]}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={isPending}
          onClick={() => mutate({ id: user._id as string, projectId, role })}
          className="inline-flex items-center gap-1 bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          <UserPlusIcon className="h-3.5 w-3.5" />
          Agregar
        </button>
      </div>
    </div>
  )
}
