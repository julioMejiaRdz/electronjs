import { JSX } from 'react'
import { Outlet } from 'react-router-dom'

export default function AuthLayout(): JSX.Element {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-[#1d4ed8]" />

      <div className="absolute left-0 right-0" style={{ bottom: 'calc(25% - 40px)' }}>
        <svg
          className="w-full block"
          style={{ height: '90px' }}
          viewBox="30 30 160 30"
          preserveAspectRatio="none"
        >
          <defs>
            <path
              id="w"
              d="M -160 40 Q -130.66666666666666 24 -101.33333333333334 40 Q -72 56 -42.66666666666667 40 Q -13.33333333333334 24 15.999999999999993 40 Q 45.33333333333333 56 74.66666666666666 40 Q 103.99999999999999 24 133.33333333333331 40 Q 162.66666666666666 56 192 40 L 192 80 L -160 80 Z"
            />
          </defs>
          <g>
            <use href="#w" x="48" y="0" fill="#1d4ed8" opacity="1" />
          </g>
        </svg>
      </div>

      <div className="relative flex-1 flex flex-col">
        <Outlet />
      </div>
    </div>
  )
}
