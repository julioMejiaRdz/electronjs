import NewPasswordToken from '@/components/auth/NewPasswordToken'
import NewPasswordForm from '@/components/auth/NewPasswordForm'
import { JSX, useState } from 'react'
import type { ConfirmToken } from '@/types/index'
import { BorderBeam } from '@/components/ui/border-beam'

export default function NewPasswordView(): JSX.Element {
  const [token, setToken] = useState<ConfirmToken['token']>('')
  const [isValidToken, setIsValidToken] = useState(false)

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="relative bg-white rounded-2xl shadow-2xl px-10 py-12 w-96 overflow-hidden">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 inline-block border-b-2 border-gray-800 pb-1">
            Nueva Contraseña
          </h2>
          <p className="text-sm text-gray-500 mt-3">
            {!isValidToken
              ? 'Ingresa el código que recibiste por email.'
              : 'Establece tu nueva contraseña.'}
          </p>
        </div>

        {!isValidToken ? (
          <NewPasswordToken token={token} setToken={setToken} setIsValidToken={setIsValidToken} />
        ) : (
          <NewPasswordForm token={token} />
        )}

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
