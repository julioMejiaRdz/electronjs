import { isAxiosError } from 'axios'
import type { Resource, ResourceFormData, Project } from '../types'
import api from '@/lib/axios'
import { z } from 'zod'
import { resourceSchema } from '@/types/index'

type ResourceAPIType = {
  formData: ResourceFormData
  projectId: Project['_id']
  resourceId: Resource['_id']
}

export async function createResource({
  formData,
  projectId
}: Pick<ResourceAPIType, 'formData' | 'projectId'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/resources`
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function getProjectResources({
  projectId
}: Pick<ResourceAPIType, 'projectId'>): Promise<Resource[] | undefined> {
  try {
    const url = `/projects/${projectId}/resources`
    const { data } = await api.get(url)
    const result = z.array(resourceSchema).safeParse(data)
    if (result.success) return result.data
    throw new Error('Error al obtener recursos')
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function deleteResource({
  projectId,
  resourceId
}: Pick<ResourceAPIType, 'projectId' | 'resourceId'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/resources/${resourceId}`
    const { data } = await api.delete<string>(url)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}
