import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import type { RequestConfirmationCodeForm } from '../../types'
import ErrorMessage from '@/components/ErrorMessage'
import { requestConfirmationCode } from '@/api/AuthAPI'
import { toast } from 'react-toastify'
import { EnvelopeIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { BorderBeam } from '@/components/ui/border-beam'
import { JSX } from 'react'

export default function RequestNewCodeView(): JSX.Element {
  const initialValues: RequestConfirmationCodeForm = { email: '' }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const { mutate } = useMutation({
    mutationFn: requestConfirmationCode,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      reset()
    }
  })

  const handleRequestCode = (formData: RequestConfirmationCodeForm): void => mutate(formData)

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="relative bg-white rounded-2xl shadow-2xl px-10 py-12 w-96 overflow-hidden">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 inline-block border-b-2 border-gray-800 pb-1">
            Nuevo Código
          </h2>
          <p className="text-sm text-gray-500 mt-3">
            Ingresa tu email para recibir un nuevo código de confirmación.
          </p>
        </div>

        <form onSubmit={handleSubmit(handleRequestCode)} className="space-y-4" noValidate>
          <div>
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
              <EnvelopeIcon className="h-5 w-5 text-gray-600 shrink-0" />
              <div className="w-px h-4 bg-blue-600 shrink-0"></div>
              <input
                type="email"
                placeholder="Email de registro"
                className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent px-1"
                {...register('email', {
                  required: 'El email es obligatorio',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Email no válido' }
                })}
              />
            </div>
            {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-900 hover:bg-yellow-300 text-white hover:text-black font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-2 cursor-pointer"
          >
            <ArrowPathIcon className="h-5 w-5" />
            Enviar Código
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-2 text-center">
          <Link
            to="/auth/login"
            className="text-xs text-gray-500 hover:text-yellow-500 transition-colors"
          >
            ¿Ya tienes cuenta? Iniciar Sesión
          </Link>
          <Link
            to="/auth/forgot-password"
            className="text-xs text-gray-500 hover:text-yellow-500 transition-colors"
          >
            ¿Olvidaste tu contraseña? Recuperar
          </Link>
        </div>

        <BorderBeam
          duration={4}
          size={500}
          borderWidth={2}
          className="from-transparent via-yellow-300 to-yellow-200"
        />
      </div>
    </div>
  )
}
