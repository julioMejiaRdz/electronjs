import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import ErrorMessage from '../ErrorMessage'
import type { TeamMemeberForm } from '@/types/index'
import { findUserByEmail } from '@/api/TeamAPI'
import SearchResult from './SearchResult'
import { JSX } from 'react'

export default function AddMemberForm(): JSX.Element {
  const initialValues: TeamMemeberForm = { email: '' }
  const params = useParams()
  const projectId = params.projectId!

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const mutation = useMutation({
    mutationFn: findUserByEmail
  })

  const handleSearchUser = (formData: TeamMemeberForm): void => {
    mutation.mutate({ projectId, formData })
  }

  const resetData = (): void => {
    reset()
    mutation.reset()
  }

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit(handleSearchUser)} noValidate>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="email">
            Email del usuario
          </label>
          <input
            id="email"
            type="text"
            placeholder="usuario@ejemplo.com"
            className={`w-full px-3 py-2.5 text-sm border rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition ${errors.email ? 'border-red-400' : 'border-slate-200'}`}
            {...register('email', {
              required: 'El email es obligatorio',
              pattern: {
                value: /\S+@\S+\.\S+/,
                message: 'Email no válido'
              }
            })}
          />
          {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors cursor-pointer"
        >
          {mutation.isPending ? 'Buscando...' : 'Buscar Usuario'}
        </button>
      </form>

      {mutation.error && (
        <p className="text-sm text-red-500 text-center mt-4">{mutation.error.message}</p>
      )}
      {mutation.data && (
        <div className="mt-4">
          <SearchResult user={mutation.data} projectId={projectId} reset={resetData} />
        </div>
      )}
    </>
  )
}
