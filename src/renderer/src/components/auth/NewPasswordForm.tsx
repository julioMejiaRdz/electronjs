import type { ConfirmToken, NewPasswordForm } from '../../types'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import ErrorMessage from '@/components/ErrorMessage'
import { updatePasswordWithToken } from '@/api/AuthAPI'
import { toast } from 'react-toastify'
import { KeyIcon, CheckIcon } from '@heroicons/react/24/outline'
import { JSX } from 'react'

export default function NewPasswordForm({ token }: ConfirmToken): JSX.Element {
  const navigate = useNavigate()
  const initialValues: NewPasswordForm = { password: '', password_confirmation: '' }
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const { mutate } = useMutation({
    mutationFn: updatePasswordWithToken,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      reset()
      navigate('/auth/login')
    }
  })

  const handleNewPassword = (formData: NewPasswordForm): void => mutate({ formData, token })
  const password = watch('password')

  return (
    <form onSubmit={handleSubmit(handleNewPassword)} className="space-y-4" noValidate>
      <div>
        <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
          <KeyIcon className="h-5 w-5 text-gray-600 shrink-0" />
          <div className="w-px h-4 bg-blue-600 shrink-0"></div>
          <input
            type="password"
            placeholder="Nueva contraseña (mín. 8 caracteres)"
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent px-1"
            {...register('password', {
              required: 'La contraseña es obligatoria',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' }
            })}
          />
        </div>
        {errors.password && <ErrorMessage>{errors.password.message}</ErrorMessage>}
      </div>

      <div>
        <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
          <KeyIcon className="h-5 w-5 text-gray-600 shrink-0" />
          <div className="w-px h-4 bg-blue-600 shrink-0"></div>
          <input
            type="password"
            placeholder="Repetir contraseña"
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent px-1"
            {...register('password_confirmation', {
              required: 'Confirmar contraseña es obligatorio',
              validate: (value): string | boolean => value === password || 'Las contraseñas no coinciden'
            })}
          />
        </div>
        {errors.password_confirmation && (
          <ErrorMessage>{errors.password_confirmation.message}</ErrorMessage>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-blue-900 hover:bg-yellow-300 text-white hover:text-black font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-2 cursor-pointer"
      >
        <CheckIcon className="h-5 w-5" />
        Establecer Contraseña
      </button>
    </form>
  )
}
