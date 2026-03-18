import { Link, useNavigate } from 'react-router-dom'
import ProjectForm from './ProjectForm'
import type { EditProjectData, Project, ProjectFormData } from '@/types/index'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProject } from '@/api/ProjectAPI'
import { toast } from 'react-toastify'
import { ChevronLeftIcon } from '@heroicons/react/20/solid'
import { JSX } from 'react'

type EditProjectFormProps = {
  data: EditProjectData
  projectId: Project['_id']
}

export default function EditProjectForm({ data, projectId }: EditProjectFormProps): JSX.Element {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<ProjectFormData>({
    defaultValues: {
      projectName: data.projectName,
      clientName: data.clientName,
      description: data.description,
      status: data.status,
      workspace: data.workspace?._id ?? '',
      startDate: data.startDate ? data.startDate.split('T')[0] : '',
      endDate: data.endDate ? data.endDate.split('T')[0] : ''
    }
  })

  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: updateProject,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['editProject', { projectId }] })
      toast.success(data)
      navigate('/')
    }
  })

  const handleForm = (formData: ProjectFormData): void => {
    mutate({ projectId, formData })
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors mb-6"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        Mis Proyectos
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-800">Editar Proyecto</h1>
        <p className="text-slate-500 mt-1">Modifica los datos del proyecto</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        <form onSubmit={handleSubmit(handleForm)} noValidate className="space-y-6">
          <ProjectForm errors={errors} register={register} getValues={getValues} isEditing={true} />

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            {isPending ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </form>
      </div>
    </div>
  )
}
