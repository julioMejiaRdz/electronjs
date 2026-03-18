import api from '@/lib/axios'
import { isAxiosError } from 'axios'
import { z } from 'zod'
import { notificationSchema, type Notification } from '@/types/index'

export async function getNotifications(): Promise<Notification[]> {
  try {
    const { data } = await api.get('/notifications')
    return z.array(notificationSchema).parse(data)
  } catch (error) {
    if (isAxiosError(error) && error.response) throw new Error(error.response.data.error)
    throw error
  }
}

export async function getUnreadCount(): Promise<number> {
  try {
    const { data } = await api.get('/notifications/unread-count')
    return data.count
  } catch (error) {
    if (isAxiosError(error) && error.response) throw new Error(error.response.data.error)
    throw error
  }
}

export async function markAsRead(notificationId: string): Promise<string> {
  try {
    const { data } = await api.patch<string>(`/notifications/${notificationId}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) throw new Error(error.response.data.error)
    throw error
  }
}

export async function markAllAsRead(): Promise<string> {
  try {
    const { data } = await api.patch<string>('/notifications/read-all')
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) throw new Error(error.response.data.error)
    throw error
  }
}

export async function deleteNotification(notificationId: string): Promise<string> {
  try {
    const { data } = await api.delete<string>(`/notifications/${notificationId}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) throw new Error(error.response.data.error)
    throw error
  }
}

export async function deleteAllRead(): Promise<string> {
  try {
    const { data } = await api.delete<string>('/notifications/read')
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response) throw new Error(error.response.data.error)
    throw error
  }
}
