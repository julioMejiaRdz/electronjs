import { z } from 'zod'

/** Auth & Users */

export const authSchema = z.object({
  name: z.string(),
  email: z.email(),
  current_password: z.string(),
  password: z.string(),
  password_confirmation: z.string(),
  token: z.string()
})

export type Auth = z.infer<typeof authSchema>
export type UserLoginForm = Pick<Auth, 'email' | 'password'>
export type UserRegistrationForm = Pick<
  Auth,
  'name' | 'email' | 'password' | 'password_confirmation'
>
export type ConfirmToken = Pick<Auth, 'token'>
export type RequestConfirmationCodeForm = Pick<Auth, 'email'>
export type ForgotPasswordForm = Pick<Auth, 'email'>
export type NewPasswordForm = Pick<Auth, 'password' | 'password_confirmation'>
export type UpdateCurrentUserPasswordForm = Pick<
  Auth,
  'password' | 'password_confirmation' | 'current_password'
>
export type CheckPasswordForm = Pick<Auth, 'password'>
/** Users */
export const userSchema = authSchema
  .pick({
    name: true,
    email: true
  })
  .extend({
    _id: z.string()
  })

export type User = z.infer<typeof userSchema>
export type UserProfileForm = Pick<User, 'email' | 'name'>

/** Resource */
export const resourceSchema = z.object({
  _id: z.string(),
  title: z.string(),
  url: z.string(),
  createdBy: userSchema,
  project: z.string(),
  createdAt: z.string()
})

export type Resource = z.infer<typeof resourceSchema>
export type ResourceFormData = Pick<Resource, 'title' | 'url'>

/** Comment */
export const commentSchema = z.object({
  _id: z.string(),
  content: z.string(),
  createdBy: userSchema,
  project: z.string(),
  createdAt: z.string()
})

export type Comment = z.infer<typeof commentSchema>
export type CommentFormData = Pick<Comment, 'content'>

/** Note */
export const noteSchema = z.object({
  _id: z.string(),
  content: z.string(),
  createdBy: userSchema,
  task: z.string(),
  createdAt: z.string()
})

export type Note = z.infer<typeof noteSchema>
export type NoteFormData = Pick<Note, 'content'>

/**Tasks */
export const taskStatusSchema = z.enum([
  'pending',
  'onHold',
  'inProgress',
  'underReview',
  'completed'
])
export type TaskStatus = z.infer<typeof taskStatusSchema>

export const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])
export type TaskPriority = z.infer<typeof taskPrioritySchema>

export const taskSchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string(),
  project: z.string(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  dueDate: z.string().nullable().optional(),
  createdBy: userSchema,
  assignee: userSchema.nullable().optional(),
  completedBy: z.array(
    z.object({
      _id: z.string(),
      user: userSchema,
      status: taskStatusSchema,
      type: z.enum(['status', 'assignment']).optional(),
      assignedTo: userSchema.nullable().optional()
    })
  ),
  notes: z.array(
    noteSchema.extend({
      createdBy: userSchema
    })
  ),
  createdAt: z.string(),
  updatedAt: z.string()
})

export const taskProjectSchema = taskSchema.pick({
  _id: true,
  name: true,
  description: true,
  status: true,
  priority: true,
  dueDate: true,
  createdBy: true,
  assignee: true
})

export type Task = z.infer<typeof taskSchema>

export type TaskFormData = {
  name: string
  description: string
  priority: TaskPriority
  dueDate?: string | null
  assignee?: string | null
}

export type TaskProject = z.infer<typeof taskProjectSchema>

/** Workspaces */
export const workspaceSchema = z.object({
  _id: z.string(),
  name: z.string(),
  owner: z.string(),
  members: z.array(userSchema)
})

export const workspaceSummarySchema = z.object({
  _id: z.string(),
  name: z.string()
})

export const workspacesSchema = z.array(workspaceSchema)

export type Workspace = z.infer<typeof workspaceSchema>
export type WorkspaceSummary = z.infer<typeof workspaceSummarySchema>
export type WorkspaceFormData = Pick<Workspace, 'name'>
export type WorkspaceMemberForm = { email: string }

/**Team roles — defined here so projectSchema can reference it */
export const teamRoleSchema = z.enum([
  'backend_dev',
  'frontend_dev',
  'fullstack_dev',
  'observer',
  'generic'
])
export type TeamRole = z.infer<typeof teamRoleSchema>

/** Projects */
export const projectStatusSchema = z.enum([
  'planning',
  'active',
  'on_hold',
  'completed',
  'cancelled'
])
export type ProjectStatus = z.infer<typeof projectStatusSchema>

export const projectSchema = z.object({
  _id: z.string(),
  projectName: z.string(),
  clientName: z.string(),
  description: z.string(),
  status: projectStatusSchema,
  workspace: workspaceSummarySchema.nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  manager: userSchema.shape._id,
  tasks: z.array(taskProjectSchema),
  team: z.array(z.object({ user: z.string(), role: teamRoleSchema }))
})

export const taskSummarySchema = z.object({
  _id: z.string(),
  status: taskStatusSchema,
  dueDate: z.string().nullable().optional()
})

export type TaskSummary = z.infer<typeof taskSummarySchema>

export const dashboardProjectSchema = z.array(
  projectSchema
    .pick({
      _id: true,
      projectName: true,
      clientName: true,
      description: true,
      status: true,
      workspace: true
    })
    .extend({
      manager: userSchema,
      tasks: z.array(taskSummarySchema)
    })
)

export type DashboardProjectData = z.infer<typeof dashboardProjectSchema>

export const editProjectSchema = projectSchema.pick({
  projectName: true,
  clientName: true,
  description: true,
  status: true,
  workspace: true,
  startDate: true,
  endDate: true
})

export type Project = z.infer<typeof projectSchema>
export type ProjectDetail = z.infer<typeof projectSchema>
export type EditProjectData = z.infer<typeof editProjectSchema>
export type ProjectFormData = {
  projectName: string
  clientName: string
  description: string
  status: ProjectStatus
  workspace?: string | null
  startDate?: string | null
  endDate?: string | null
}

/** Notifications */
export const notificationTypeSchema = z.enum([
  'task_assigned',
  'task_status_changed',
  'project_team_added',
  'project_team_removed',
  'task_note_added',
  'project_resource_added',
  'project_comment_added',
  'workspace_member_added',
  'workspace_member_removed',
  'task_created',
  'project_member_joined'
])

export const notificationSchema = z.object({
  _id: z.string(),
  sender: z.object({ _id: z.string(), name: z.string() }), // populate solo devuelve _id y name
  type: notificationTypeSchema,
  project: z.object({ _id: z.string(), projectName: z.string() }).nullable().optional(),
  task: z.object({ _id: z.string(), name: z.string() }).nullable().optional(),
  workspace: z.object({ _id: z.string(), name: z.string() }).nullable().optional(),
  read: z.boolean(),
  createdAt: z.string()
})

export type NotificationType = z.infer<typeof notificationTypeSchema>
export type Notification = z.infer<typeof notificationSchema>

/**Team */
export const teamMemberSchema = userSchema
  .pick({
    name: true,
    email: true,
    _id: true
  })
  .extend({
    role: teamRoleSchema
  })

export const teamMembersSchema = z.array(teamMemberSchema)
export type TeamMemeber = z.infer<typeof teamMemberSchema>
export type TeamMemeberForm = Pick<TeamMemeber, 'email'>
