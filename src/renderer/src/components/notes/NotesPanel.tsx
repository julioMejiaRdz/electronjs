import { JSX, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useLocation, useParams } from 'react-router-dom'
import { TrashIcon } from '@heroicons/react/20/solid'
import { createNote, deleteNote } from '@/api/NotesAPI'
import { useAuth } from '@/hooks/useAuth'
import type { Task, NoteFormData } from '@/types/index'
import { formatDateTime, getUserAvatarColor } from '@/utils/utils'
import DeleteConfirmModal from '../DeleteConfirmModal'
import ErrorMessage from '../ErrorMessage'

type NotesPanelProps = {
  notes: Task['notes']
  canAddNotes: boolean
}

export default function NotesPanel({ notes, canAddNotes }: NotesPanelProps): JSX.Element {
  const { data: user } = useAuth()
  const params = useParams()
  const projectId = params.projectId!
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)
  const taskId = queryParams.get('viewTask')!
  const queryClient = useQueryClient()

  const [isExpanded, setIsExpanded] = useState(false)
  const [deleteNoteId, setDeleteNoteId] = useState<string | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<NoteFormData>({
    defaultValues: { content: '' }
  })

  const createMutation = useMutation({
    mutationFn: createNote,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(data)
      reset()
    }
  })

  const { mutateAsync: deleteNoteAsync } = useMutation({
    mutationFn: deleteNote,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(data)
    }
  })

  const selectedNote = deleteNoteId ? notes.find((n) => n._id === deleteNoteId) : null

  const handleAdd = (formData: NoteFormData): void => {
    createMutation.mutate({ formData, projectId, taskId })
  }

  return (
    <>
      <DeleteConfirmModal
        show={!!deleteNoteId}
        onClose={() => setDeleteNoteId(null)}
        onConfirm={async () => {
          await deleteNoteAsync({ projectId, taskId, noteId: deleteNoteId! })
        }}
        title="Eliminar nota"
        description={
          selectedNote
            ? `"${selectedNote.content.slice(0, 60)}${selectedNote.content.length > 60 ? '…' : ''}"`
            : 'Esta acción no se puede deshacer'
        }
      />

      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors mb-3 cursor-pointer"
      >
        <svg
          className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        Notas
        {notes.length > 0 && (
          <span className="text-xs font-normal text-slate-400">({notes.length})</span>
        )}
      </button>

      {isExpanded && (
        <div className="space-y-4">
          {canAddNotes && (
            <form onSubmit={handleSubmit(handleAdd)} className="flex gap-3" noValidate>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Escribe una nota..."
                  className={`w-full p-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${errors.content ? 'border-red-400' : 'border-gray-300'}`}
                  {...register('content', { required: 'El contenido de la nota es obligatorio' })}
                />
                {errors.content && <ErrorMessage>{errors.content.message}</ErrorMessage>}
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold px-4 py-3 rounded-lg text-sm transition-colors shrink-0 cursor-pointer"
              >
                Agregar
              </button>
            </form>
          )}

          {notes.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin notas aún.</p>
          ) : (
            <ul className="space-y-3">
              {notes.map((note) => (
                <li
                  key={note._id}
                  className="flex gap-3 items-start bg-white border border-slate-100 rounded-lg p-4"
                >
                  <div
                    className={`w-8 h-8 rounded-full ${getUserAvatarColor(note.createdBy._id)} text-white flex items-center justify-center font-bold text-sm uppercase shrink-0`}
                  >
                    {note.createdBy.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-700">
                        {note.createdBy.name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDateTime(note.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{note.content}</p>
                  </div>
                  {user?._id === note.createdBy._id && (
                    <button
                      type="button"
                      onClick={() => setDeleteNoteId(note._id)}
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
    </>
  )
}
