import type { NoteFormData } from '@/types/index'
import { useForm } from 'react-hook-form'
import ErrorMessage from '../ErrorMessage'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createNote } from '@/api/NotesAPI'
import { toast } from 'react-toastify'
import { useLocation, useParams } from 'react-router-dom'
import { JSX } from 'react'

export default function AddNoteForm(): JSX.Element {
  const initialValues: NoteFormData = {
    content: ''
  }

  const params = useParams()
  const location = useLocation()
  const projectId = params.projectId!
  const queryParams = new URLSearchParams(location.search)
  const taskId = queryParams.get('viewTask')!
  const queryClient = useQueryClient()

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const { mutate } = useMutation({
    mutationFn: createNote,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      toast.success(data)
      reset()
    }
  })

  const handleAddNote = (formData: NoteFormData): void => {
    const data = {
      formData,
      projectId,
      taskId
    }
    mutate(data)
  }

  return (
    <form onSubmit={handleSubmit(handleAddNote)} className="space-y-3" noValidate>
      <div className="flex flex-col gap-2">
        <label className="font-bold" htmlFor="content">
          Crear Nota
        </label>
        <input
          id="content"
          type="text"
          placeholder="Contenido de la nota"
          className="w-full p-3 border border-gray-300 "
          {...register('content', { required: 'El contenido de la nota es obligatorio' })}
        />
        {errors.content && <ErrorMessage>{errors.content.message}</ErrorMessage>}
      </div>
      <input
        type="submit"
        value="Crear Nota"
        className="bg-teal-500 hover:bg-teal-600 w-full p-2 text-white font-black cursor-pointer"
      />
    </form>
  )
}
