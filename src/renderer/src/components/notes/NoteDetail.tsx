import { deleteNote } from '@/api/NotesAPI'
import { useAuth } from '@/hooks/useAuth'
import type { Note } from '@/types/index'
import { formatDate, getUserAvatarColor } from '@/utils/utils'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { JSX, useMemo } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

type NoteDetailProps = {
  note: Note
}

export default function NoteDetail({ note }: NoteDetailProps): JSX.Element {
  const { data, isLoading } = useAuth()

  const params = useParams()
  const projectId = params.projectId!
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)
  const taskId = queryParams.get('viewTask')!
  const queryClient = useQueryClient()

  const canDelete = useMemo(() => data!._id === note.createdBy._id, [data, note])

  const { mutate } = useMutation({
    mutationFn: deleteNote,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      toast.success(data)
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
    }
  })

  if (isLoading) return <div>Cargando...</div>

  return (
    <div className="flex gap-3 items-start py-3">
      <span
        className={`w-7 h-7 rounded-full ${getUserAvatarColor(note.createdBy._id)} text-white flex items-center justify-center font-bold text-xs uppercase shrink-0 mt-0.5`}
      >
        {note.createdBy.name[0]}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">{note.createdBy.name}</span>
          <span className="text-xs text-slate-400">{formatDate(note.createdAt)}</span>
        </div>
        <p className="text-sm text-slate-600 mt-0.5">{note.content}</p>
      </div>
      {canDelete && (
        <button
          type="button"
          className="text-slate-300 hover:text-red-500 transition-colors shrink-0 mt-0.5 cursor-pointer"
          onClick={() => mutate({ projectId, taskId, noteId: note._id })}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      )}
    </div>
  )
}
