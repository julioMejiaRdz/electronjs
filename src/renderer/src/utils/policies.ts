import type { Project, TeamMemeber, User, TaskProject } from '@/types/index'

export const isManager = (managerId: Project['_id'], userId: TeamMemeber['_id']): boolean =>
  managerId === userId

export const isTaskCreator = (task: TaskProject, userId: User['_id']): boolean =>
  task.createdBy._id === userId

export const isTaskAssignee = (task: TaskProject, userId: User['_id']): boolean =>
  task.assignee?._id === userId
