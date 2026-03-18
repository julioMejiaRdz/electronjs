import { JSX, useEffect } from 'react'
import { Link, Outlet, Navigate } from 'react-router-dom'
import 'react-toastify/ReactToastify.css'
import Logo from '@/components/Logo'
import NavMenu from '@/components/NavMenu'
import { useAuth } from '@/hooks/useAuth'
import Loading from '@/components/Loading'
import NotificationPanel from '@/components/NotificationPanel'
import socket from '@/lib/socket'

export default function AppLayout(): JSX.Element | undefined {
  const { data, isError, isLoading } = useAuth()

  // Conecta el socket cuando el usuario está autenticado
  // y lo desconecta cuando cierra sesión o abandona el layout
  useEffect(() => {
    socket.connect()
    return () => {
      socket.disconnect()
    }
  }, [])

  if (isLoading) return <Loading />

  if (isError) {
    return <Navigate to="/auth/login" />
  }

  if (!data) return
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-blue-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-20">
              <Link to={'/'}>
                <Logo />
              </Link>
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  to="/"
                  className="text-white border border-yellow-300 hover:text-black hover:bg-yellow-300 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Proyectos
                </Link>
                <Link
                  to="/workspaces"
                  className="text-white border border-yellow-300 hover:text-black hover:bg-yellow-300 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Workspaces
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-5">
              <Link to={'/profile/notifications'}>
                <NotificationPanel />
              </Link>
              <NavMenu name={data.name} id={data._id} />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Outlet />
      </main>
      <footer className="bg-blue-900 border-t border-slate-700 py-4">
        <p className="text-center text-white text-sm">
          © {new Date().getFullYear()} Gestión de proyectos
        </p>
      </footer>
    </div>
  )
}
