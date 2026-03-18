import { useForm } from 'react-hook-form'
import ErrorMessage from '@/components/ErrorMessage'
import type { UpdateCurrentUserPasswordForm } from '@/types/index'
import { useMutation } from '@tanstack/react-query'
import { changePassword } from '@/api/ProfileAPI'
import { toast } from 'react-toastify'
import { JSX } from 'react'

export default function ChangePasswordView(): JSX.Element {
  const initialValues: UpdateCurrentUserPasswordForm = {
    current_password: '',
    password: '',
    password_confirmation: ''
  }

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const password = watch('password')

  const { mutate } = useMutation({
    mutationFn: changePassword,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
    }
  })

  const handleChangePassword = (formData: UpdateCurrentUserPasswordForm): void => mutate(formData)

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
          <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Cambiar contraseña</h1>
          <p className="text-sm text-slate-400 mt-0.5">Elige una contraseña segura y única</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(handleChangePassword)}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm"
        noValidate
      >
        <div className="flex flex-col gap-1.5">
          <label
            className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
            htmlFor="current_password"
          >
            Contraseña actual
          </label>
          <input
            id="current_password"
            type="password"
            placeholder="Tu contraseña actual"
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
            {...register('current_password', {
              required: 'La contraseña actual es obligatoria'
            })}
          />
          {errors.current_password && (
            <ErrorMessage>{errors.current_password.message}</ErrorMessage>
          )}
        </div>

        <div className="border-t border-slate-100 pt-4 flex flex-col gap-1.5">
          <label
            className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
            htmlFor="password"
          >
            Nueva contraseña
          </label>
          <input
            id="password"
            type="password"
            placeholder="Mínimo 8 caracteres"
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
            {...register('password', {
              required: 'La nueva contraseña es obligatoria',
              minLength: {
                value: 8,
                message: 'Mínimo 8 caracteres'
              }
            })}
          />
          {errors.password && <ErrorMessage>{errors.password.message}</ErrorMessage>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
            htmlFor="password_confirmation"
          >
            Repetir contraseña
          </label>
          <input
            id="password_confirmation"
            type="password"
            placeholder="Repite la nueva contraseña"
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
            {...register('password_confirmation', {
              required: 'Este campo es obligatorio',
              validate: (value) => value === password || 'Las contraseñas no coinciden'
            })}
          />
          {errors.password_confirmation && (
            <ErrorMessage>{errors.password_confirmation.message}</ErrorMessage>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm cursor-pointer"
        >
          Actualizar contraseña
        </button>
      </form>
    </div>
  )
}
