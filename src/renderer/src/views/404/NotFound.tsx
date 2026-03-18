import { Link } from 'react-router-dom'
import { HomeIcon } from '@heroicons/react/24/outline'
import { BorderBeam } from '@/components/ui/border-beam'
import { JSX } from 'react'

export default function NotFound(): JSX.Element {
  return (
    <div className="min-h-screen bg-slate-200 flex items-center justify-center p-8">
      <div className="relative bg-white rounded-2xl shadow-2xl px-10 py-14 w-88 overflow-hidden text-center">
        <span></span>
        <p className="text-8xl font-black text-red-600 leading-none">404</p>
        <div className="mt-4 mb-6">
          <h1 className="text-xl font-bold text-slate-800">Página no encontrada</h1>
          <p className="text-sm text-slate-500 mt-2">
            La página que buscas no existe o fue eliminada.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 w-full justify-center py-2.5 px-4 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-yellow-300 hover:text-black transition-colors duration-200 cursor-pointer"
        >
          <HomeIcon className="h-4 w-4" />
          Ir al inicio
        </Link>
        <BorderBeam
          duration={4}
          size={500}
          borderWidth={2}
          className="from-transparent via-yellow-300 to-yellow-200"
        />
      </div>
    </div>
  )
}
