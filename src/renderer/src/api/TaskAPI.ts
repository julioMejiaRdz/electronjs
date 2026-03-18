import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import { taskSchema, type Task, type TaskFormData } from '@/types/index'
import type { Project } from '@/types/index'

type TaskAPI = {
  formData: TaskFormData
  projectId: Project['_id']
  taskId: Task['_id']
  status: Task['status']
}

export async function createTask({
  formData,
  projectId
}: Pick<TaskAPI, 'formData' | 'projectId'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/tasks`
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function getTaskById({
  taskId,
  projectId
}: Pick<TaskAPI, 'taskId' | 'projectId'>): Promise<Task | undefined> {
  try {
    const url = `/projects/${projectId}/task/${taskId}`
    const { data } = await api(url)
    const response = taskSchema.safeParse(data)
    if (response.success) {
      return response.data
    }
    return undefined
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function updateTask({
  projectId,
  taskId,
  formData
}: Pick<TaskAPI, 'projectId' | 'taskId' | 'formData'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/task/${taskId}`
    const { data } = await api.put<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function deleteTask({
  taskId,
  projectId
}: Pick<TaskAPI, 'taskId' | 'projectId'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/task/${taskId}`
    const { data } = await api.delete<string>(url)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function updateStatus({
  projectId,
  taskId,
  status
}: Pick<TaskAPI, 'projectId' | 'taskId' | 'status'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/task/${taskId}/status`
    const { data } = await api.post<string>(url, { status })
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}
