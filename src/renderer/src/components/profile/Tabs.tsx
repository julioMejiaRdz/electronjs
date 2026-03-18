import { BellIcon, FingerPrintIcon, UserIcon } from '@heroicons/react/20/solid'
import { JSX } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const tabs = [
  { name: 'Mi Cuenta', href: '/profile', icon: UserIcon },
  { name: 'Cambiar Contraseña', href: '/profile/password', icon: FingerPrintIcon },
  { name: 'Notificaciones', href: '/profile/notifications', icon: BellIcon }
]

export default function Tabs(): JSX.Element {
  const navigate = useNavigate()
  const location = useLocation()
  const currentTab = tabs.find((tab) => tab.href === location.pathname)?.href ?? tabs[0].href

  return (
    <div className="mb-8">
      <div className="sm:hidden">
        <select
          className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400"
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => navigate(e.target.value)}
          value={currentTab}
        >
          {tabs.map((tab) => (
            <option value={tab.href} key={tab.name}>
              {tab.name}
            </option>
          ))}
        </select>
      </div>

      <div className=" hidden sm:flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.href
          return (
            <Link
              key={tab.name}
              to={tab.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon className={`h-4 w-4 ${isActive ? 'text-yellow-400' : 'text-slate-400'}`} />
              {tab.name}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
