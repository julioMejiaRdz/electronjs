import { Link } from 'react-router-dom'
import { PinInput, PinInputField } from '@chakra-ui/pin-input'
import { useMutation } from '@tanstack/react-query'
import { JSX, useState } from 'react'
import type { ConfirmToken } from '@/types/index'
import { confirmAccount } from '@/api/AuthAPI'
import { toast } from 'react-toastify'
import { BorderBeam } from '@/components/ui/border-beam'

export default function ConfirmAccountView(): JSX.Element {
  const [token, setToken] = useState<ConfirmToken['token']>('')

  const { mutate } = useMutation({
    mutationFn: confirmAccount,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => toast.success(data)
  })

  const handleChange = (token: ConfirmToken['token']): void => setToken(token)
  const handleComplete = (token: ConfirmToken['token']): void => mutate({ token })

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="relative bg-white rounded-2xl shadow-2xl px-10 py-12 w-96 overflow-hidden">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 inline-block border-b-2 border-gray-800 pb-1">
            Confirmar Cuenta
          </h2>
          <p className="text-sm text-gray-500 mt-3">
            Ingresa el código de 6 dígitos que recibiste por email.
          </p>
        </div>

        <form className="space-y-6">
          <div className="flex justify-center gap-3">
            <PinInput value={token} onChange={handleChange} onComplete={handleComplete}>
              <PinInputField className="w-11 h-11 rounded-lg border border-gray-200 text-center text-gray-700 text-lg font-semibold focus:outline-none focus:border-yellow-500 transition-colors" />
              <PinInputField className="w-11 h-11 rounded-lg border border-gray-200 text-center text-gray-700 text-lg font-semibold focus:outline-none focus:border-yellow-500 transition-colors" />
              <PinInputField className="w-11 h-11 rounded-lg border border-gray-200 text-center text-gray-700 text-lg font-semibold focus:outline-none focus:border-yellow-500 transition-colors" />
              <PinInputField className="w-11 h-11 rounded-lg border border-gray-200 text-center text-gray-700 text-lg font-semibold focus:outline-none focus:border-yellow-500 transition-colors" />
              <PinInputField className="w-11 h-11 rounded-lg border border-gray-200 text-center text-gray-700 text-lg font-semibold focus:outline-none focus:border-yellow-500 transition-colors" />
              <PinInputField className="w-11 h-11 rounded-lg border border-gray-200 text-center text-gray-700 text-lg font-semibold focus:outline-none focus:border-yellow-500 transition-colors" />
            </PinInput>
          </div>
        </form>

        <div className="mt-8 text-center">
          <Link
            to="/auth/request-code"
            className="text-xs text-gray-500 hover:text-yellow-500 transition-colors"
          >
            ¿No recibiste el código? Solicitar uno nuevo
          </Link>
        </div>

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
