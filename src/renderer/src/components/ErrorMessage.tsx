import type React from 'react'
import { JSX } from 'react'

export default function ErrorMessage({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <p className="flex items-center gap-1.5 text-xs font-medium text-red-500 mt-1">
      <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
        />
      </svg>
      {children}
    </p>
  )
}
