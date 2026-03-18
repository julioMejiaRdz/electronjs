import Tabs from '@/components/profile/Tabs'
import { JSX } from 'react'
import { Outlet } from 'react-router-dom'

export default function ProfileLayout(): JSX.Element {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <Tabs />
      <Outlet />
    </div>
  )
}
