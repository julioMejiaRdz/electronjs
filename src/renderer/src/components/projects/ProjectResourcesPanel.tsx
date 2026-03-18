import { JSX, useState } from 'react'
import DeleteConfirmModal from '../DeleteConfirmModal'
import ErrorMessage from '../ErrorMessage'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useParams } from 'react-router-dom'
import { TrashIcon, LinkIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/20/solid'
import { createResource, deleteResource, getProjectResources } from '@/api/ResourceAPI'
import { useAuth } from '@/hooks/useAuth'
import type { ResourceFormData } from '@/types/index'
import { formatDateTime, getUserAvatarColor } from '@/utils/utils'

export default function ProjectResourcesPanel(): JSX.Element {
  const { data: user } = useAuth()
  const params = useParams()
  const projectId = params.projectId!
  const queryClient = useQueryClient()
  const [isExpanded, setIsExpanded] = useState(false)
  const [deleteResourceId, setDeleteResourceId] = useState<string | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<ResourceFormData>({
    defaultValues: { title: '', url: '' }
  })

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources', projectId],
    queryFn: () => getProjectResources({ projectId }),
    enabled: isExpanded
  })

  const createMutation = useMutation({
    mutationFn: createResource,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['resources', projectId] })
      toast.success(data)
      reset()
    }
  })

  const { mutateAsync: deleteResourceAsync } = useMutation({
    mutationFn: deleteResource,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['resources', projectId] })
      toast.success(data)
    }
  })

  const selectedResource = deleteResourceId
    ? resources.find((r) => r._id === deleteResourceId)
    : null

  const handleAdd = (formData: ResourceFormData): void => {
    createMutation.mutate({ formData, projectId })
  }

  return (
    <>
      <DeleteConfirmModal
        show={!!deleteResourceId}
        onClose={() => setDeleteResourceId(null)}
        onConfirm={async () => {
          await deleteResourceAsync({ projectId, resourceId: deleteResourceId! })
        }}
        title="Eliminar recurso"
        description={
          selectedResource ? `"${selectedResource.title}"` : 'Esta acción no se puede deshacer'
        }
      />
      <div className="mt-6 border-t border-slate-200 pt-8">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-xl font-bold text-slate-700 hover:text-slate-900 transition-colors mb-4 cursor-pointer"
        >
          <svg
            className={`h-5 w-5 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Recursos del proyecto
          {resources.length > 0 && (
            <span className="text-sm font-normal text-slate-400">({resources.length})</span>
          )}
        </button>

        {isExpanded && (
          <div className="space-y-6">
            {/* Form */}
            <form
              onSubmit={handleSubmit(handleAdd)}
              className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3"
              noValidate
            >
              <div>
                <input
                  type="text"
                  placeholder="Nombre del recurso"
                  className={`w-full p-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${errors.title ? 'border-red-400' : 'border-gray-300'}`}
                  {...register('title', { required: 'El nombre es obligatorio' })}
                />
                {errors.title && <ErrorMessage>{errors.title.message}</ErrorMessage>}
              </div>
              <div>
                <input
                  type="url"
                  placeholder="https://..."
                  className={`w-full p-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${errors.url ? 'border-red-400' : 'border-gray-300'}`}
                  {...register('url', {
                    required: 'La URL es obligatoria',
                    pattern: {
                      value: /^https?:\/\/.+/,
                      message: 'Debe ser una URL válida (https://...)'
                    }
                  })}
                />
                {errors.url && <ErrorMessage>{errors.url.message}</ErrorMessage>}
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold px-5 py-3 rounded-lg text-sm transition-colors shrink-0 cursor-pointer"
              >
                Agregar
              </button>
            </form>

            {/* List */}
            {isLoading ? (
              <p className="text-sm text-slate-400 text-center py-4">Cargando recursos...</p>
            ) : resources.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">
                Sin recursos aún. Agrega el primer enlace.
              </p>
            ) : (
              <ul className="space-y-2">
                {resources.map((resource) => (
                  <li
                    key={resource._id}
                    className="flex items-center gap-3 bg-white border border-slate-100 rounded-lg p-3"
                  >
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center">
                        <LinkIcon className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800 truncate group"
                      >
                        {resource.title}
                        <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                      <p className="text-xs text-slate-400 truncate">{resource.url}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className={`w-4 h-4 rounded-full ${getUserAvatarColor(resource.createdBy._id)} text-white flex items-center justify-center text-[9px] font-bold shrink-0`}
                        >
                          {resource.createdBy.name[0].toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400">
                          {resource.createdBy.name} · {formatDateTime(resource.createdAt)}
                        </span>
                      </div>
                    </div>
                    {user?._id === resource.createdBy._id && (
                      <button
                        type="button"
                        onClick={() => setDeleteResourceId(resource._id)}
                        className="text-slate-300 hover:text-red-500 transition-colors shrink-0 cursor-pointer"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  )
}
