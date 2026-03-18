import type { FieldErrors, UseFormGetValues, UseFormRegister } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import ErrorMessage from '../ErrorMessage'
import type { ProjectFormData } from '../../types'
import { projectStatusTranslations } from '@/locales/es'
import { getUserWorkspaces } from '@/api/WorkspaceAPI'
import { JSX } from 'react'

type ProjectFormProps = {
  errors: FieldErrors<ProjectFormData>
  register: UseFormRegister<ProjectFormData>
  getValues: UseFormGetValues<ProjectFormData>
  isEditing?: boolean
}

const inputClass =
  'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:border-transparent transition'
const labelClass = 'block text-sm font-semibold text-slate-700 mb-1.5'

export default function ProjectForm({
  errors,
  register,
  getValues,
  isEditing = false
}: ProjectFormProps): JSX.Element {
  const { data: workspaces } = useQuery({
    queryKey: ['workspaces'],
    queryFn: getUserWorkspaces
  })

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="projectName" className={labelClass}>
          Nombre del Proyecto
        </label>
        <input
          id="projectName"
          className={`${inputClass} ${errors.projectName ? 'border-red-400 focus:ring-red-400' : ''}`}
          type="text"
          placeholder="Nombre del Proyecto"
          {...register('projectName', {
            required: 'El título del proyecto es obligatorio'
          })}
        />
        {errors.projectName && <ErrorMessage>{errors.projectName.message}</ErrorMessage>}
      </div>

      <div>
        <label htmlFor="clientName" className={labelClass}>
          Nombre del Cliente
        </label>
        <input
          id="clientName"
          className={`${inputClass} ${errors.clientName ? 'border-red-400 focus:ring-red-400' : ''}`}
          type="text"
          placeholder="Nombre del Cliente"
          {...register('clientName', {
            required: 'El nombre del cliente es obligatorio'
          })}
        />
        {errors.clientName && <ErrorMessage>{errors.clientName.message}</ErrorMessage>}
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Descripción
        </label>
        <textarea
          id="description"
          rows={3}
          className={`${inputClass} resize-none ${errors.description ? 'border-red-400 focus:ring-red-400' : ''}`}
          placeholder="Describe el objetivo y alcance del proyecto..."
          {...register('description', {
            required: 'Una descripción del proyecto es obligatoria'
          })}
        />
        {errors.description && <ErrorMessage>{errors.description.message}</ErrorMessage>}
      </div>

      {isEditing && (
        <div>
          <label htmlFor="status" className={labelClass}>
            Estado del Proyecto
          </label>
          <select id="status" className={inputClass} {...register('status')}>
            {Object.entries(projectStatusTranslations).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.status && <ErrorMessage>{errors.status.message}</ErrorMessage>}
        </div>
      )}

      <div>
        <label htmlFor="workspace" className={labelClass}>
          Workspace{' '}
        </label>
        <select id="workspace" className={inputClass} {...register('workspace')}>
          <option value="">Sin workspace</option>
          {workspaces?.map((ws) => (
            <option key={ws._id} value={ws._id}>
              {ws.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className={labelClass}>
            Fecha Inicio <span className="text-slate-400 font-normal">(opcional)</span>
          </label>
          <input id="startDate" type="date" className={inputClass} {...register('startDate')} />
        </div>
        <div>
          <label htmlFor="endDate" className={labelClass}>
            Fecha Fin <span className="text-slate-400 font-normal">(opcional)</span>
          </label>
          <input
            id="endDate"
            type="date"
            className={`${inputClass} ${errors.endDate ? 'border-red-400 focus:ring-red-400' : ''}`}
            {...register('endDate', {
              validate: (endDate): string | boolean => {
                const startDate = getValues('startDate')
                if (startDate && endDate && endDate < startDate) {
                  return 'La fecha de fin no puede ser anterior a la fecha de inicio'
                }
                return true
              }
            })}
          />
          {errors.endDate && <ErrorMessage>{errors.endDate.message}</ErrorMessage>}
        </div>
      </div>
    </div>
  )
}
