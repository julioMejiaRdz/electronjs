import { Fragment, JSX } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { checkPassword } from '@/api/AuthAPI'
import ErrorMessage from './ErrorMessage'
import type { CheckPasswordForm } from '@/types/index'

type DeleteConfirmModalProps = {
  show: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  title?: string
  description?: string
}

export default function DeleteConfirmModal({
  show,
  onClose,
  onConfirm,
  title = 'Eliminar',
  description = 'Esta acción no se puede deshacer'
}: DeleteConfirmModalProps): JSX.Element {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CheckPasswordForm>({
    defaultValues: { password: '' }
  })

  const checkPasswordMutation = useMutation({
    mutationFn: checkPassword,
    onError: (error) => toast.error(error.message)
  })

  const handleForm = async (formData: CheckPasswordForm): Promise<void> => {
    await checkPasswordMutation.mutateAsync(formData)
    await onConfirm()
    reset()
    onClose()
  }

  const handleClose = (): void => {
    reset()
    onClose()
  }

  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <DialogPanel className="w-full max-w-sm transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <div>
                    <DialogTitle as="h3" className="text-lg font-bold text-slate-800">
                      {title}
                    </DialogTitle>
                    <p className="text-sm text-slate-400 mt-0.5">{description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <form
                  className="px-6 py-5 space-y-4"
                  onSubmit={handleSubmit(handleForm)}
                  noValidate
                >
                  <p className="text-sm text-slate-600">
                    Confirma la eliminación ingresando tu{' '}
                    <span className="font-semibold text-slate-800">contraseña</span>.
                  </p>
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
                      htmlFor="delete-confirm-password"
                    >
                      Contraseña
                    </label>
                    <input
                      id="delete-confirm-password"
                      type="password"
                      placeholder="Tu contraseña de acceso"
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent transition"
                      {...register('password', {
                        required: 'La contraseña es obligatoria'
                      })}
                    />
                    {errors.password && <ErrorMessage>{errors.password.message}</ErrorMessage>}
                  </div>
                  <button
                    type="submit"
                    disabled={checkPasswordMutation.isPending}
                    className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm cursor-pointer"
                  >
                    {checkPasswordMutation.isPending ? 'Verificando...' : 'Confirmar eliminación'}
                  </button>
                </form>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
