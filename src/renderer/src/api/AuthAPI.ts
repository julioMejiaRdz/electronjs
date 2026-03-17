import { isAxiosError } from 'axios'
import {
  userSchema,
  type CheckPasswordForm,
  type ConfirmToken,
  type ForgotPasswordForm,
  type NewPasswordForm,
  type RequestConfirmationCodeForm,
  type UserLoginForm,
  type UserRegistrationForm
} from '../types'
import api from '@/lib/axios'
import { throwError } from '../utils/utils'

export async function createAccount(formData: UserRegistrationForm): Promise<string | undefined> {
  try {
    const url = '/auth/create-account'
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function confirmAccount(formData: ConfirmToken): Promise<string | undefined> {
  try {
    const url = '/auth/confirm-account'
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function requestConfirmationCode(
  formData: RequestConfirmationCodeForm
): Promise<string | undefined> {
  try {
    const url = '/auth/request-code'
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function login(formData: UserLoginForm): Promise<string | undefined> {
  try {
    const url = '/auth/login'
    const { data } = await api.post<string>(url, formData)
    localStorage.setItem('AUTH_TOKEN', data)
    return data
  } catch (error) {
    if (isAxiosError(error)) {
      if (error.response) {
        throw new Error(error.response.data.error)
      }
      if (error.message === 'Network Error') {
        throwError()
      }
    }
    return undefined
  }
}

export async function forgotPassword(formData: ForgotPasswordForm): Promise<string | undefined> {
  try {
    const url = '/auth/forgot-password'
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function validateToken(formData: ConfirmToken): Promise<string | undefined> {
  try {
    const url = '/auth/validate-token'
    const { data } = await api.post(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function updatePasswordWithToken({
  formData,
  token
}: {
  formData: NewPasswordForm
  token: ConfirmToken['token']
}): Promise<string | undefined> {
  try {
    const url = `/auth/update-password/${token}`
    const { data } = await api.post(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function getUser(): Promise<{ name: string; email: string; _id: string } | undefined> {
  try {
    const url = '/auth/user'
    const { data } = await api(url)
    const response = userSchema.safeParse(data)
    if (response.success) {
      return response.data
    }
    return undefined
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}

export async function checkPassword(formData: CheckPasswordForm): Promise<string | undefined> {
  try {
    const url = 'auth/check-password'
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    return undefined
  }
}
