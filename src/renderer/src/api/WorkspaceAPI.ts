import api from '@/lib/axios'
import { isAxiosError } from 'axios'
import {
  User,
  userSchema,
  workspaceSchema,
  workspacesSchema,
  type Workspace,
  type WorkspaceFormData,
  type WorkspaceMemberForm
} from '@/types/index'

export async function createWorkspace(formData: WorkspaceFormData): Promise<string | undefined> {
  try {
    const { data } = await api.post<string>('/workspaces', formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function getUserWorkspaces(): Promise<Workspace[] | undefined> {
  try {
    const { data } = await api.get('/workspaces')
    const response = workspacesSchema.safeParse(data)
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

export async function getWorkspaceById(id: Workspace['_id']): Promise<Workspace | undefined> {
  try {
    const { data } = await api.get(`/workspaces/${id}`)
    const response = workspaceSchema.safeParse(data)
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

export async function updateWorkspace({
  workspaceId,
  formData
}: {
  workspaceId: Workspace['_id']
  formData: WorkspaceFormData
}): Promise<string | undefined> {
  try {
    const { data } = await api.put<string>(`/workspaces/${workspaceId}`, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function deleteWorkspace(workspaceId: Workspace['_id']): Promise<string | undefined> {
  try {
    const { data } = await api.delete<string>(`/workspaces/${workspaceId}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function findWorkspaceMemberByEmail(
  workspaceId: Workspace['_id'],
  formData: WorkspaceMemberForm
): Promise<User | undefined> {
  try {
    const { data } = await api.post(`/workspaces/${workspaceId}/members/find`, formData)
    const result = userSchema.safeParse(data)
    if (result.success) {
      return result.data
    }
    return undefined
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function addWorkspaceMember(
  workspaceId: Workspace['_id'],
  id: string
): Promise<string | undefined> {
  try {
    const { data } = await api.post<string>(`/workspaces/${workspaceId}/members`, { id })
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function removeWorkspaceMember(
  workspaceId: Workspace['_id'],
  userId: string
): Promise<string | undefined> {
  try {
    const { data } = await api.delete<string>(`/workspaces/${workspaceId}/members/${userId}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}
