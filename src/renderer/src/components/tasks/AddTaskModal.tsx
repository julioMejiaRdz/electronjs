import { Fragment, JSX } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import TaskForm from './TaskForm'
import type { TaskFormData } from '@/types/index'
import { createTask } from '@/api/TaskAPI'
import { toast } from 'react-toastify'

export default function AddTaskModal(): JSX.Element {
  const navigate = useNavigate()

  /** Leer Si modal existe **/
  const locations = useLocation()
  const queryParams = new URLSearchParams(locations.search)
  const modalTask = queryParams.get('newTask')
  const show = modalTask ? true : false

  /** Obtener projectId */

  const params = useParams()
  const projectId = params.projectId!

  const initialValues: TaskFormData = {
    name: '',
    description: '',
    priority: 'medium',
    dueDate: ''
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const queryClient = useQueryClient()

  const { mutate } = useMutation({
    mutationFn: createTask,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', { projectId }] })
      toast.success(data)
      reset()
      navigate(locations.pathname, { replace: true })
    }
  })
  const handleCreateTask = (formData: TaskFormData): void => {
    const data = {
      formData,
      projectId
    }
    mutate(data)
  }

  return (
    <>
      <Transition appear show={show} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          onClose={() => navigate(locations.pathname, { replace: true })}
        >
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
                <DialogPanel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <div>
                      <DialogTitle as="h3" className="text-lg font-bold text-slate-800">
                        Nueva Tarea
                      </DialogTitle>
                      <p className="text-sm text-slate-400 mt-0.5">
                        Completa el formulario para agregar una tarea
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(locations.pathname, { replace: true })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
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
                    className="p-6 space-y-4"
                    onSubmit={handleSubmit(handleCreateTask)}
                    noValidate
                  >
                    <TaskForm register={register} errors={errors} />
                    <button
                      type="submit"
                      className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Guardar Tarea
                    </button>
                  </form>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}
