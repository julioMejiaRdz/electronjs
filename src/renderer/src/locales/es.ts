export const statusTranslations: { [key: string]: string } = {
  pending: 'Pendiente',
  onHold: 'En Espera',
  inProgress: 'En Progreso',
  underReview: 'En Revision',
  completed: 'Completado'
}

export const priorityTranslations: { [key: string]: string } = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  urgent: 'Urgente'
}

export const notificationTypeTranslations: { [key: string]: string } = {
  task_assigned: 'Te asignaron una tarea',
  task_status_changed: 'Cambió el estado de una tarea',
  project_team_added: 'Te agregaron a un proyecto',
  project_team_removed: 'Te removieron de un proyecto',
  task_note_added: 'Nueva nota en una tarea',
  project_resource_added: 'Nuevo recurso en el proyecto',
  project_comment_added: 'Nuevo comentario en el proyecto',
  workspace_member_added: 'Te agregaron a un workspace',
  workspace_member_removed: 'Te removieron de un workspace',
  task_created: 'Nueva tarea creada en tu proyecto',
  project_member_joined: 'Un colaborador se unió a tu proyecto'
}

export const teamRoleTranslations: { [key: string]: string } = {
  backend_dev: 'Desarrollador Backend',
  frontend_dev: 'Desarrollador Frontend',
  fullstack_dev: 'Desarrollador Full Stack',
  observer: 'Stakeholder',
  generic: 'Otro'
}

export const projectStatusTranslations: { [key: string]: string } = {
  planning: 'Planificación',
  active: 'Activo',
  on_hold: 'En Pausa',
  completed: 'Completado',
  cancelled: 'Cancelado'
}
