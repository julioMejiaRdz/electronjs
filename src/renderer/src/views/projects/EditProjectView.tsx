import { Navigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProjectById } from '@/api/ProjectAPI'
import EditProjectForm from '@/components/projects/EditProjectForm'
import { JSX } from 'react'
import Loading from '@renderer/components/Loading'

export default function EditProjectView(): JSX.Element | undefined {
  const params = useParams()
  const projectId = params.projectId!

  const { data, isLoading, isError } = useQuery({
    queryKey: ['editProject', { projectId }],
    queryFn: () => getProjectById(projectId)
  })

  if (isLoading) return <Loading />

  if (isError) return <Navigate to="/404" />

  if (!data) return
  return <EditProjectForm data={data} projectId={projectId} />
}
