import { JSX } from 'react'

export default function Loading(): JSX.Element {
  return (
    <div className="fixed inset-0 bg-slate-100 flex flex-col items-center justify-center gap-2 z-50">
      <img
        src={`${import.meta.env.BASE_URL}COMPRES.svg`}
        alt="Logo"
        className="h-12 w-auto object-contain opacity-90"
      />

      <div className="relative w-10 h-10 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-slate-200"></div>
        <span className="loader absolute inset-0 text-blue-700"></span>
      </div>
      <p>Preparando...</p>
    </div>
  )
}
