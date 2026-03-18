import ProfileForm from '@/components/profile/ProfileForm'
import { useAuth } from '@/hooks/useAuth'
import Loading from '@renderer/components/Loading'
import { JSX } from 'react'

export default function ProfileView(): JSX.Element | undefined {
  const { data, isLoading } = useAuth()

  if (isLoading) return <Loading />

  if (!data) return
  return (
    <>
      <ProfileForm data={data}></ProfileForm>
    </>
  )
}
