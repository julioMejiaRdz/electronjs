import { isAxiosError } from 'axios'
import api from '@/lib/axios'
import type { UpdateCurrentUserPasswordForm, UserProfileForm } from '../types'

export async function updateProfile(formData: UserProfileForm): Promise<string | undefined> {
  try {
    const url = `/auth/profile`
    const { data } = await api.put<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function changePassword(
  formData: UpdateCurrentUserPasswordForm
): Promise<string | undefined> {
  try {
    const url = `/auth/update-password`
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}
