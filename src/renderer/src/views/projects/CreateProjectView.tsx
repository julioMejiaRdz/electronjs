import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { ChevronLeftIcon } from '@heroicons/react/20/solid'
import ProjectForm from '@/components/projects/ProjectForm'
import type { ProjectFormData } from '@/types/index'
import { createProject } from '@/api/ProjectAPI'
import { JSX } from 'react'

export default function CreateProjectView(): JSX.Element {
  const navigate = useNavigate()
  const initialValues: ProjectFormData = {
    projectName: '',
    clientName: '',
    description: '',
    status: 'planning',
    workspace: '',
    startDate: '',
    endDate: ''
  }

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  const { mutate, isPending } = useMutation({
    mutationFn: createProject,
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      toast.success(data)
      navigate('/')
    }
  })

  const handleForm = (data: ProjectFormData): void => mutate(data)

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
        <h1 className="text-3xl font-black text-slate-800">Crear Proyecto</h1>
        <p className="text-slate-500 mt-1">Completa los datos para registrar un nuevo proyecto</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        <form onSubmit={handleSubmit(handleForm)} noValidate className="space-y-6">
          <ProjectForm errors={errors} register={register} getValues={getValues} />

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            {isPending ? 'Creando...' : 'Crear Proyecto'}
          </button>
        </form>
      </div>
    </div>
  )
}
