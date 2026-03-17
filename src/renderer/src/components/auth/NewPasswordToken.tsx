import { validateToken } from '@/api/AuthAPI'
import type { ConfirmToken } from '@/types/index'
import { PinInput, PinInputField } from '@chakra-ui/pin-input'
import { useMutation } from '@tanstack/react-query'
import { JSX } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'

type NewPasswordTokenProps = {
  token: ConfirmToken['token']
  setToken: React.Dispatch<React.SetStateAction<string>>
  setIsValidToken: React.Dispatch<React.SetStateAction<boolean>>
}

export default function NewPasswordToken({
  token,
  setToken,
  setIsValidToken
}: NewPasswordTokenProps) : JSX.Element {
  const handleChange = (token: ConfirmToken['token']): void => setToken(token)

  const { mutate } = useMutation({
    mutationFn: validateToken,
    onError: (error) => toast.error(error.message),
    onSuccess: (data) => {
      toast.success(data)
      setIsValidToken(true)
    }
  })

  const handleComplete = (token: ConfirmToken['token']): void => mutate({ token })

  return (
    <div className="space-y-6">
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
      <div className="text-center">
        <Link
          to="/auth/forgot-password"
          className="text-xs text-gray-500 hover:text-yellow-500 transition-colors"
        >
          ¿No recibiste el código? Solicitar uno nuevo
        </Link>
      </div>
    </div>
  )
}
