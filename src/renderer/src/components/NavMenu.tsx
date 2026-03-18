import { Fragment, JSX } from 'react'
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from '@headlessui/react'
import {
  ChevronDownIcon,
  UserCircleIcon,
  ArrowRightStartOnRectangleIcon,
  UserIcon
} from '@heroicons/react/20/solid'
import { Link, useNavigate } from 'react-router-dom'
import type { User } from '../types'
import { useQueryClient } from '@tanstack/react-query'
import { getUserAvatarColor } from '@/utils/utils'

type NavMenuProps = {
  name: User['name']
  id: User['_id']
}

export default function NavMenu({ name, id }: NavMenuProps): JSX.Element {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const logout = (): void => {
    localStorage.removeItem('AUTH_TOKEN')
    queryClient.removeQueries({ queryKey: ['user'] })
    localStorage.setItem('show_farewell', '1')
    navigate('/auth/login')
  }

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <Menu as="div" className="relative">
      <MenuButton className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 hover:bg-yellow-300 transition-colors group">
        <div
          className={`w-8 h-8 rounded-full ${getUserAvatarColor(id)} flex items-center justify-center text-white text-sm font-bold shrink-0`}
        >
          {initials}
        </div>
        <span className="hidden md:block text-sm font-medium text-white group-hover:text-black transition-colors">
          {name}
        </span>
        <ChevronDownIcon className="hidden md:block h-4 w-4 text-white group-hover:text-black transition-colors" />
      </MenuButton>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <MenuItems className="absolute right-0 mt-2 w-52 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black/5 focus:outline-none divide-y divide-slate-100">
          <div className="px-4 py-3 flex items-center gap-2">
            <UserIcon className="h-7 w-7 border border-gray-300 rounded-2xl p-1" />
            <p className="text-sm font-semibold text-slate-800 truncate">{name}</p>
          </div>
          <div className="py-1">
            <MenuItem>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-yellow-100 transition-colors"
              >
                <UserCircleIcon className="h-4 w-4 text-slate-400" />
                Mi Perfil
              </Link>
            </MenuItem>
            <MenuItem>
              <Link
                to="/"
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors md:hidden"
              >
                Proyectos
              </Link>
            </MenuItem>
            <MenuItem>
              <Link
                to="/workspaces"
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors md:hidden"
              >
                Workspaces
              </Link>
            </MenuItem>
          </div>
          <div className="py-1">
            <MenuItem>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <ArrowRightStartOnRectangleIcon className="h-4 w-4" />
                Cerrar Sesión
              </button>
            </MenuItem>
          </div>
        </MenuItems>
      </Transition>
    </Menu>
  )
}
