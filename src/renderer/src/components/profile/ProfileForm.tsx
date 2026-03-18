import { useForm } from 'react-hook-form'
import ErrorMessage from '../ErrorMessage'
import type { User, UserProfileForm } from '@/types/index'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile } from '@/api/ProfileAPI'
import { toast } from 'react-toastify'
import { getUserAvatarColor } from '@/utils/utils'
import { JSX } from 'react'

type ProfileFormData = {
  data: User
}

export default function ProfileForm({ data }: ProfileFormData): JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<UserProfileForm>({ defaultValues: data })

  const queryClient = useQueryClient()

  const { mutate } = useMutation({
    mutationFn: updateProfile,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      toast.success(data)
      queryClient.invalidateQueries({ queryKey: ['user'] })
    }
  })

  const handleEditProfile = (formData: UserProfileForm): void => mutate(formData)

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div
          className={`w-14 h-14 rounded-full ${getUserAvatarColor(data._id)} flex items-center justify-center text-white text-xl font-bold shrink-0`}
        >
          {data.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Mi Perfil</h1>
          <p className="text-sm text-slate-400 mt-0.5">Actualiza tu información personal</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(handleEditProfile)}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm"
        noValidate
      >
        <div className="flex flex-col gap-1.5">
          <label
            className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
            htmlFor="name"
          >
            Nombre
          </label>
          <input
            id="name"
            type="text"
            placeholder="Tu nombre completo"
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
            {...register('name', {
              required: 'El nombre es obligatorio'
            })}
          />
          {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
            htmlFor="email"
          >
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            placeholder="tu@email.com"
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-gray-100 text-gray-500 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
            {...register('email', {
              required: 'El e-mail es obligatorio',
              pattern: {
                value: /\S+@\S+\.\S+/,
                message: 'E-mail no válido'
              }
            })}
            disabled
          />
          {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
        </div>

        <button
          type="submit"
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm cursor-pointer"
        >
          Guardar cambios
        </button>
      </form>
    </div>
  )
}
