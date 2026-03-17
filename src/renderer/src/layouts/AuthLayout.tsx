import { JSX } from 'react'
import { Outlet } from 'react-router-dom'

export default function AuthLayout(): JSX.Element {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 400" className="w-full block">
          <path
            fill="#1d4ed8"
            fillOpacity="1"
            d="M0,90L0,133.3C240,501,480,260,720,234.7C960,224,1200,128,1320,80L1440,32L1440,400L1320,400C1200,400,960,400,720,400C480,400,240,400,120,400L0,400Z"
          />
        </svg>
      </div>

      <div className="relative flex-1 flex flex-col">
        <Outlet />
      </div>
    </div>
  )
}
