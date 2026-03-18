import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import {
  teamMembersSchema,
  User,
  userSchema,
  type Project,
  type TeamMemeber,
  type TeamMemeberForm,
  type TeamRole
} from '../types'

export async function findUserByEmail({
  formData,
  projectId
}: {
  formData: TeamMemeberForm
  projectId: Project['_id']
}): Promise<User | undefined> {
  try {
    const url = `/projects/${projectId}/team/find`
    const { data } = await api.post(url, formData)
    const response = userSchema.safeParse(data)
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

export async function addUserToProject({
  id,
  projectId,
  role
}: {
  id: TeamMemeber['_id']
  projectId: Project['_id']
  role: TeamRole
}): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/team`
    const { data } = await api.post<string>(url, { id, role })
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function updateMemberRole({
  userId,
  projectId,
  role
}: {
  userId: TeamMemeber['_id']
  projectId: Project['_id']
  role: TeamRole
}): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/team/${userId}/role`
    const { data } = await api.patch<string>(url, { role })
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function getProjectTeam(
  projectId: Project['_id']
): Promise<TeamMemeber[] | undefined> {
  try {
    const url = `/projects/${projectId}/team`
    const { data } = await api(url)
    const response = teamMembersSchema.safeParse(data)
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

export async function deleteUserToProject({
  userId,
  projectId
}: {
  userId: TeamMemeber['_id']
  projectId: Project['_id']
}): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/team/${userId}`
    const { data } = await api.delete<string>(url)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}
