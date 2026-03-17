import { JSX } from 'react'
import { Outlet } from 'react-router-dom'

export default function AuthLayout(): JSX.Element {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 400" className="w-full block">
          <path fill="#1d4ed8" fillOpacity="1" d="M0,390L720,280L1440,32L1440,400L720,400L0,400Z" />
        </svg>
      </div>

      <div className="relative flex-1 flex flex-col">
        <Outlet />
      </div>
    </div>
  )
}
