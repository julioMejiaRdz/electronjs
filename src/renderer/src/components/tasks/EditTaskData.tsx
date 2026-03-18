import { getTaskById } from '@/api/TaskAPI'
import { useQuery } from '@tanstack/react-query'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import EditTaskModal from './EditTaskModal'
import { JSX } from 'react'

type EditTaskDataProps = {
  isManager: boolean
  userId: string
}

export default function EditTaskData({
  isManager,
  userId
}: EditTaskDataProps): JSX.Element | undefined {
  const params = useParams()
  const projectId = params.projectId!

  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)

  const taskId = queryParams.get('editTask')!

  const { data, isLoading, isError } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => getTaskById({ taskId, projectId }),
    enabled: !!taskId
  })

  if (isLoading) return <div>Cargando...</div>

  if (isError) return <Navigate to={'/404'} />

  if (data)
    return (
      <EditTaskModal
        data={data}
        projectId={projectId}
        taskId={taskId}
        isManager={isManager}
        userId={userId}
      />
    )
  return
}
