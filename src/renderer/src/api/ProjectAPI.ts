import {
  DashboardProjectData,
  dashboardProjectSchema,
  EditProjectData,
  editProjectSchema,
  projectSchema,
  type Project,
  type ProjectFormData
} from '@/types/index'
import api from '@/lib/axios'
import { isAxiosError } from 'axios'

export async function createProject(formData: ProjectFormData): Promise<string | undefined> {
  try {
    const { data } = await api.post<string>('/projects', formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function getProjects(): Promise<DashboardProjectData | undefined> {
  try {
    const { data } = await api.get('/projects')
    const response = dashboardProjectSchema.safeParse(data)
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

export async function getProjectById(id: Project['_id']): Promise<EditProjectData | undefined> {
  try {
    const { data } = await api.get(`projects/${id}`)
    const response = editProjectSchema.safeParse(data)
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

export async function getFullProject(id: Project['_id']): Promise<Project | undefined> {
  try {
    const { data } = await api.get(`projects/${id}`)
    const response = projectSchema.safeParse(data)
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

type ProjectAPIType = {
  projectId: Project['_id']
  formData: ProjectFormData
}

export async function updateProject({
  projectId,
  formData
}: ProjectAPIType): Promise<string | undefined> {
  try {
    const { data } = await api.put<string>(`/projects/${projectId}`, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw undefined
  }
}

export async function deleteProject(id: Project['_id']): Promise<string | undefined> {
  try {
    const { data } = await api.delete<string>(`projects/${id}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw undefined
  }
}
