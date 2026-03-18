import { isAxiosError } from 'axios'
import type { Comment, CommentFormData, Project } from '../types'
import api from '@/lib/axios'
import { z } from 'zod'
import { commentSchema } from '@/types/index'

type CommentAPIType = {
  formData: CommentFormData
  projectId: Project['_id']
  commentId: Comment['_id']
}

export async function createComment({
  formData,
  projectId
}: Pick<CommentAPIType, 'formData' | 'projectId'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/comments`
    const { data } = await api.post<string>(url, formData)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function getProjectComments({
  projectId
}: Pick<CommentAPIType, 'projectId'>): Promise<Comment[] | undefined> {
  try {
    const url = `/projects/${projectId}/comments`
    const { data } = await api.get(url)
    const result = z.array(commentSchema).safeParse(data)
    if (result.success) return result.data
    throw new Error('Error al obtener comentarios')
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}

export async function deleteComment({
  projectId,
  commentId
}: Pick<CommentAPIType, 'projectId' | 'commentId'>): Promise<string | undefined> {
  try {
    const url = `/projects/${projectId}/comments/${commentId}`
    const { data } = await api.delete<string>(url)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
}
