import { JSX, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import {
  CheckIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UserPlusIcon,
  XMarkIcon
} from '@heroicons/react/20/solid'
import {
  getUserWorkspaces,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  findWorkspaceMemberByEmail,
  addWorkspaceMember,
  removeWorkspaceMember
} from '@/api/WorkspaceAPI'
import { useAuth } from '@/hooks/useAuth'
import type { Workspace, WorkspaceFormData, WorkspaceMemberForm } from '@/types/index'
import ErrorMessage from '@/components/ErrorMessage'
import DeleteConfirmModal from '@/components/DeleteConfirmModal'
import Loading from '@renderer/components/Loading'

export default function WorkspaceView(): JSX.Element {
  const { data: user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null)
  const [foundMember, setFoundMember] = useState<{
    _id: string
    name: string
    email: string
  } | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isEditingName, setIsEditingName] = useState(false)
  const [editNameValue, setEditNameValue] = useState('')
  const [editNameError, setEditNameError] = useState(false)
  const [workspaceToDelete, setWorkspaceToDelete] = useState<string | null>(null)

  const { data: workspaces, isLoading } = useQuery({
    queryKey: ['workspaces'],
    queryFn: getUserWorkspaces
  })

  const {
    register: registerCreate,
    handleSubmit: handleCreate,
    reset: resetCreate,
    formState: { errors: createErrors }
  } = useForm<WorkspaceFormData>()
  const {
    register: registerFind,
    handleSubmit: handleFind,
    reset: resetFind
  } = useForm<WorkspaceMemberForm>()

  const createMutation = useMutation({
    mutationFn: createWorkspace,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      toast.success(data)
      resetCreate()
      setShowCreateForm(false)
    },
    onError: (error) => toast.error(error.message)
  })

  const deleteMutation = useMutation({
    mutationFn: deleteWorkspace,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      if (selectedWorkspace) setSelectedWorkspace(null)
      toast.success(data)
    },
    onError: (error) => toast.error(error.message)
  })

  const renameMutation = useMutation({
    mutationFn: ({ workspaceId, name }: { workspaceId: string; name: string }) =>
      updateWorkspace({ workspaceId, formData: { name } }),
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      toast.success(data)
      setIsEditingName(false)
      const updated = await queryClient.fetchQuery({
        queryKey: ['workspaces'],
        queryFn: getUserWorkspaces
      })
      if (updated && selectedWorkspace) {
        const refreshed = updated.find((w) => w._id === selectedWorkspace._id)
        if (refreshed) setSelectedWorkspace(refreshed)
      }
    },
    onError: (error) => toast.error(error.message)
  })

  const findMemberMutation = useMutation({
    mutationFn: ({
      workspaceId,
      formData
    }: {
      workspaceId: string
      formData: WorkspaceMemberForm
    }) => findWorkspaceMemberByEmail(workspaceId, formData),
    onSuccess: (data) => setFoundMember(data ?? null),
    onError: (error) => {
      toast.error(error.message)
      setFoundMember(null)
    }
  })

  const addMemberMutation = useMutation({
    mutationFn: ({ workspaceId, id }: { workspaceId: string; id: string }) =>
      addWorkspaceMember(workspaceId, id),
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      toast.success(data)
      setFoundMember(null)
      resetFind()
      const updated = await queryClient.fetchQuery({
        queryKey: ['workspaces'],
        queryFn: getUserWorkspaces
      })
      if (updated && selectedWorkspace) {
        const refreshed = updated.find((w) => w._id === selectedWorkspace._id)
        if (refreshed) setSelectedWorkspace(refreshed)
      }
    },
    onError: (error) => toast.error(error.message)
  })

  const removeMemberMutation = useMutation({
    mutationFn: ({ workspaceId, userId }: { workspaceId: string; userId: string }) =>
      removeWorkspaceMember(workspaceId, userId),
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] })
      toast.success(data)
      const updated = await queryClient.fetchQuery({
        queryKey: ['workspaces'],
        queryFn: getUserWorkspaces
      })
      if (updated && selectedWorkspace) {
        const refreshed = updated.find((w) => w._id === selectedWorkspace._id)
        if (refreshed) setSelectedWorkspace(refreshed)
      }
    },
    onError: (error) => toast.error(error.message)
  })

  if (isLoading) return <Loading />

  return (
    <div className="flex gap-8">
      <div className="w-80 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-black">Workspaces</h1>
          <button
            type="button"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-teal-500 hover:bg-teal-600 text-white p-2 rounded transition-colors cursor-pointer"
            title="Nuevo workspace"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreate((data) => createMutation.mutate(data))}
            className="mb-4 bg-white border border-slate-200 rounded p-4 space-y-3"
          >
            <input
              type="text"
              placeholder="Nombre del workspace"
              className="w-full p-2 text-sm border border-gray-200 rounded"
              {...registerCreate('name', { required: 'El nombre es obligatorio' })}
            />
            {createErrors.name && <ErrorMessage>{createErrors.name.message}</ErrorMessage>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-teal-500 text-white text-sm py-2 rounded hover:bg-teal-600 cursor-pointer"
              >
                Crear
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="flex-1 bg-slate-200 text-slate-700 text-sm py-2 rounded hover:bg-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <ul className="space-y-2">
          {workspaces?.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-8">No tienes workspaces aún</p>
          )}
          {workspaces?.map((ws) => (
            <li
              key={ws._id}
              onClick={() => setSelectedWorkspace(ws)}
              className={`flex justify-between items-center p-3 rounded border cursor-pointer transition-colors ${
                selectedWorkspace?._id === ws._id
                  ? 'bg-blue-900 text-white border-slate-800'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>
                <p className="font-semibold text-sm">{ws.name}</p>
                <p
                  className={`text-xs ${selectedWorkspace?._id === ws._id ? 'text-slate-300' : 'text-slate-400'}`}
                >
                  {ws.members.length} miembro{ws.members.length !== 1 ? 's' : ''}
                </p>
              </div>
              {ws.owner === user?._id && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setWorkspaceToDelete(ws._id)
                  }}
                  className={`p-1 rounded transition-colors cursor-pointer ${selectedWorkspace?._id === ws._id ? 'hover:bg-slate-700 text-slate-300 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'}`}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {selectedWorkspace ? (
        <div className="flex-1">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1 min-w-0 mr-4">
              {isEditingName ? (
                <form
                  className="flex flex-col gap-1"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!editNameValue.trim()) {
                      setEditNameError(true)
                      return
                    }
                    setEditNameError(false)
                    renameMutation.mutate({
                      workspaceId: selectedWorkspace._id,
                      name: editNameValue.trim()
                    })
                  }}
                >
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      type="text"
                      value={editNameValue}
                      onChange={(e) => {
                        setEditNameValue(e.target.value)
                        setEditNameError(false)
                      }}
                      className={`text-2xl font-black border-b-2 outline-none bg-transparent w-full ${editNameError ? 'border-red-400' : 'border-teal-400'}`}
                    />
                    <button
                      type="submit"
                      className="text-teal-500 hover:text-teal-600 shrink-0 cursor-pointer"
                    >
                      <CheckIcon className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingName(false)
                        setEditNameError(false)
                      }}
                      className="text-slate-400 hover:text-slate-600 shrink-0 cursor-pointer"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                  {editNameError && <ErrorMessage>El nombre es obligatorio</ErrorMessage>}
                </form>
              ) : (
                <div className="flex items-center gap-2 group">
                  <h2 className="text-2xl font-black">{selectedWorkspace.name}</h2>
                  {selectedWorkspace.owner === user?._id && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditNameValue(selectedWorkspace.name)
                        setIsEditingName(true)
                      }}
                      className="text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
              <p className="text-sm text-slate-500 mt-1">
                {selectedWorkspace.members.length} miembro
                {selectedWorkspace.members.length !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedWorkspace(null)
                setIsEditingName(false)
              }}
              className="text-slate-400 hover:text-slate-600 shrink-0 cursor-pointer"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded p-5 mb-5">
            <h3 className="font-bold text-slate-700 mb-4">Miembros</h3>
            <ul className="space-y-3">
              {selectedWorkspace.members.map((member) => (
                <li key={member._id} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{member.name}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {member._id === selectedWorkspace.owner && (
                      <span className="text-xs bg-indigo-50 text-indigo-500 border border-indigo-200 rounded px-2 py-0.5">
                        Propietario
                      </span>
                    )}
                    {selectedWorkspace.owner === user?._id &&
                      member._id !== selectedWorkspace.owner && (
                        <button
                          type="button"
                          onClick={() =>
                            removeMemberMutation.mutate({
                              workspaceId: selectedWorkspace._id,
                              userId: member._id
                            })
                          }
                          className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {selectedWorkspace.owner === user?._id && (
            <div className="bg-white border border-slate-200 rounded p-5">
              <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <UserPlusIcon className="h-5 w-5" />
                Agregar miembro
              </h3>
              <form
                onSubmit={handleFind((formData) =>
                  findMemberMutation.mutate({ workspaceId: selectedWorkspace._id, formData })
                )}
                className="flex gap-2 mb-4"
              >
                <input
                  type="email"
                  placeholder="Email del usuario"
                  className="flex-1 p-2 text-sm border border-gray-200 rounded"
                  {...registerFind('email', { required: true })}
                />
                <button
                  type="submit"
                  className="bg-slate-800 text-white text-sm px-4 py-2 rounded hover:bg-black transition-colors cursor-pointer"
                >
                  Buscar
                </button>
              </form>

              {foundMember && (
                <div className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded p-3">
                  <div>
                    <p className="text-sm font-medium">{foundMember.name}</p>
                    <p className="text-xs text-slate-400">{foundMember.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addMemberMutation.mutate({
                        workspaceId: selectedWorkspace._id,
                        id: foundMember._id
                      })
                    }
                    className="bg-teal-500 hover:bg-teal-600 text-white text-xs px-3 py-1.5 rounded transition-colors cursor-pointer"
                  >
                    Agregar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          <p>Selecciona un workspace para ver sus detalles</p>
        </div>
      )}
      <DeleteConfirmModal
        show={!!workspaceToDelete}
        onClose={() => setWorkspaceToDelete(null)}
        onConfirm={async () => {
          if (workspaceToDelete) await deleteMutation.mutateAsync(workspaceToDelete)
        }}
        title="Eliminar Workspace"
        description="Esta acción es permanente y no se puede deshacer."
      />
    </div>
  )
}
