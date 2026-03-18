import { Fragment, JSX } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Project, Task, TaskFormData } from '@/types/index'
import { useForm } from 'react-hook-form'
import TaskForm from './TaskForm'
import { updateTask } from '@/api/TaskAPI'
import { getProjectTeam } from '@/api/TeamAPI'
import { toast } from 'react-toastify'

type EditTaskModalProps = {
  data: Task
  projectId: Project['_id']
  taskId: Task['_id']
  isManager: boolean
  userId: string
}

export default function EditTaskModal({
  projectId,
  taskId,
  data,
  isManager,
  userId
}: EditTaskModalProps): JSX.Element {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const canReassign = isManager || data.assignee?._id === userId

  const { data: teamMembers } = useQuery({
    queryKey: ['projectTeam', projectId],
    queryFn: () => getProjectTeam(projectId),
    enabled: canReassign
  })

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<TaskFormData>({
    defaultValues: {
      name: data.name,
      description: data.description,
      priority: data.priority,
      dueDate: data.dueDate ? data.dueDate.split('T')[0] : '',
      assignee: data.assignee?._id ?? null
    }
  })

  const { mutate } = useMutation({
    mutationFn: updateTask,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', { projectId }] })
      queryClient.invalidateQueries({ queryKey: ['task', taskId] })
      navigate({ search: '' }, { replace: true })
      toast.success(data)
    }
  })

  const handleEditTask = (formData: TaskFormData): void => {
    mutate({
      projectId,
      taskId,
      formData: {
        ...formData,
        assignee: formData.assignee || null
      }
    })
  }

  return (
    <Transition appear show={true} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        onClose={() => {
          navigate({ search: '' }, { replace: true })
        }}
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
                      Editar Tarea
                    </DialogTitle>
                    <p className="text-sm text-slate-400 mt-0.5">Modifica los datos de la tarea</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ search: '' }, { replace: true })}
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
                <form className="p-6 space-y-4" onSubmit={handleSubmit(handleEditTask)} noValidate>
                  <TaskForm register={register} errors={errors} />

                  {canReassign && teamMembers && (
                    <div>
                      <label
                        className="block text-sm font-semibold text-slate-700 mb-1.5"
                        htmlFor="assignee"
                      >
                        Asignado a
                      </label>
                      <select
                        id="assignee"
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
                        {...register('assignee')}
                      >
                        <option value="">Sin asignar</option>
                        {teamMembers.map((member) => (
                          <option key={member._id} value={member._id}>
                            {member.name} ({member.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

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
  )
}
