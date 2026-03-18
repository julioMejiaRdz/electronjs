import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import type { TaskFormData } from '@/types/index'
import { priorityTranslations } from '@/locales/es'
import ErrorMessage from '../ErrorMessage'
import { JSX } from 'react'

type TaskFormProps = {
  errors: FieldErrors<TaskFormData>
  register: UseFormRegister<TaskFormData>
}

const inputClass =
  'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:border-transparent transition'
const labelClass = 'block text-sm font-semibold text-slate-700 mb-1.5'

export default function TaskForm({ errors, register }: TaskFormProps): JSX.Element {
  return (
    <div className="space-y-4">
      <div>
        <label className={labelClass} htmlFor="name">
          Nombre de la tarea
        </label>
        <input
          id="name"
          type="text"
          placeholder="Ingresa el nombre de esta tarea..."
          className={inputClass}
          {...register('name', {
            required: 'El nombre de la tarea es obligatorio'
          })}
        />
        {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
      </div>

      <div>
        <label className={labelClass} htmlFor="description">
          Descripción
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="Describe el objetivo de esta tarea..."
          className={inputClass}
          {...register('description', {
            required: 'La descripción de la tarea es obligatoria'
          })}
        />
        {errors.description && <ErrorMessage>{errors.description.message}</ErrorMessage>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="priority">
            Prioridad
          </label>
          <select
            id="priority"
            className={inputClass}
            {...register('priority', { required: 'La prioridad es obligatoria' })}
          >
            {Object.entries(priorityTranslations).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.priority && <ErrorMessage>{errors.priority.message}</ErrorMessage>}
        </div>

        <div>
          <label className={labelClass} htmlFor="dueDate">
            Fecha de finalización
          </label>
          <input id="dueDate" type="date" className={inputClass} {...register('dueDate')} />
        </div>
      </div>
    </div>
  )
}
