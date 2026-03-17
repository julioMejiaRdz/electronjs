import { useForm } from 'react-hook-form'
import type { UserRegistrationForm } from '@/types/index'
import ErrorMessage from '@/components/ErrorMessage'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createAccount } from '@/api/AuthAPI'
import { toast } from 'react-toastify'
import { EnvelopeIcon, UserIcon, KeyIcon, UserPlusIcon } from '@heroicons/react/24/outline'
import { BorderBeam } from '@/components/ui/border-beam'
import { JSX } from 'react'

export default function RegisterView(): JSX.Element {
  const initialValues: UserRegistrationForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  }

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm<UserRegistrationForm>({ defaultValues: initialValues })

  const { mutate } = useMutation({
    mutationFn: createAccount,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      reset()
    }
  })

  const password = watch('password')
  const handleRegister = (formData: UserRegistrationForm): void => mutate(formData)

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="relative bg-white rounded-2xl shadow-2xl px-10 py-12 w-96 overflow-hidden">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 inline-block border-b-2 border-gray-800 pb-1">
            Crear Cuenta
          </h2>
        </div>

        <form onSubmit={handleSubmit(handleRegister)} className="space-y-4" noValidate>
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

          <div>
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
              <UserIcon className="h-5 w-5 text-gray-600 shrink-0" />
              <div className="w-px h-4 bg-blue-600 shrink-0"></div>
              <input
                type="text"
                placeholder="Nombre completo"
                className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent px-1"
                {...register('name', { required: 'El nombre es obligatorio' })}
              />
            </div>
            {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
          </div>

          <div>
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
              <KeyIcon className="h-5 w-5 text-gray-600 shrink-0" />
              <div className="w-px h-4 bg-blue-600 shrink-0"></div>
              <input
                type="password"
                placeholder="Contraseña (mín. 8 caracteres)"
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
                  validate: (value) => value === password || 'Las contraseñas no coinciden'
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
            <UserPlusIcon className="h-5 w-5" />
            Registrarme
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/auth/login"
            className="text-xs text-gray-500 hover:text-yellow-500 transition-colors"
          >
            ¿Ya tienes cuenta? Iniciar Sesión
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
