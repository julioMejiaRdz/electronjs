import { JSX, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useParams } from 'react-router-dom'
import { TrashIcon } from '@heroicons/react/20/solid'
import { createComment, deleteComment, getProjectComments } from '@/api/CommentAPI'
import { useAuth } from '@/hooks/useAuth'
import type { CommentFormData } from '@/types/index'
import { formatDateTime, getUserAvatarColor } from '@/utils/utils'
import DeleteConfirmModal from '../DeleteConfirmModal'
import ErrorMessage from '../ErrorMessage'

export default function ProjectCommentsPanel(): JSX.Element {
  const { data: user } = useAuth()
  const params = useParams()
  const projectId = params.projectId!
  const queryClient = useQueryClient()
  const [isExpanded, setIsExpanded] = useState(false)
  const [deleteCommentId, setDeleteCommentId] = useState<string | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<CommentFormData>({
    defaultValues: { content: '' }
  })

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['comments', projectId],
    queryFn: () => getProjectComments({ projectId }),
    enabled: isExpanded
  })

  const createMutation = useMutation({
    mutationFn: createComment,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['comments', projectId] })
      toast.success(data)
      reset()
    }
  })

  const { mutateAsync: deleteCommentAsync } = useMutation({
    mutationFn: deleteComment,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['comments', projectId] })
      toast.success(data)
    }
  })

  const selectedComment = deleteCommentId ? comments.find((c) => c._id === deleteCommentId) : null

  const handleAdd = (formData: CommentFormData): void => {
    createMutation.mutate({ formData, projectId })
  }

  return (
    <>
      <DeleteConfirmModal
        show={!!deleteCommentId}
        onClose={() => setDeleteCommentId(null)}
        onConfirm={async () => {
          await deleteCommentAsync({ projectId, commentId: deleteCommentId! })
        }}
        title="Eliminar comentario"
        description={
          selectedComment
            ? `"${selectedComment.content.slice(0, 60)}${selectedComment.content.length > 60 ? '…' : ''}"`
            : 'Esta acción no se puede deshacer'
        }
      />
      <div className="mt-10 border-t border-slate-200 pt-8">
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
          Comentarios del proyecto
          {comments.length > 0 && (
            <span className="text-sm font-normal text-slate-400">({comments.length})</span>
          )}
        </button>

        {isExpanded && (
          <div className="space-y-6">
            {/* Form */}
            <form onSubmit={handleSubmit(handleAdd)} className="flex gap-3" noValidate>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Escribe un comentario..."
                  className={`w-full p-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${errors.content ? 'border-red-400' : 'border-gray-300'}`}
                  {...register('content', { required: 'El contenido es obligatorio' })}
                />
                {errors.content && <ErrorMessage>{errors.content.message}</ErrorMessage>}
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold px-5 py-3 rounded-lg text-sm transition-colors shrink-0 cursor-pointer"
              >
                Comentar
              </button>
            </form>

            {isLoading ? (
              <p className="text-sm text-slate-400 text-center py-4">Cargando comentarios...</p>
            ) : comments.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">
                Sin comentarios aún. ¡Sé el primero!
              </p>
            ) : (
              <ul className="space-y-3">
                {comments.map((comment) => (
                  <li
                    key={comment._id}
                    className="flex gap-3 items-start bg-white border border-slate-100 rounded-lg p-4"
                  >
                    <div
                      className={`w-8 h-8 rounded-full ${getUserAvatarColor(comment.createdBy._id)} text-white flex items-center justify-center font-bold text-sm uppercase shrink-0`}
                    >
                      {comment.createdBy.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-700">
                          {comment.createdBy.name}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatDateTime(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{comment.content}</p>
                    </div>
                    {user?._id === comment.createdBy._id && (
                      <button
                        type="button"
                        onClick={() => setDeleteCommentId(comment._id)}
                        className="text-slate-300 hover:text-red-500 transition-colors shrink-0 mt-0.5 cursor-pointer"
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
