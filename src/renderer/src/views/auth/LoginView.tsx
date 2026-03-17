import { useForm } from 'react-hook-form'
import type { UserLoginForm } from '@/types/index'
import { useMutation } from '@tanstack/react-query'
import ErrorMessage from '@/components/ErrorMessage'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '@/api/AuthAPI'
import { toast } from 'react-toastify'
import { JSX, useEffect } from 'react'
import { EnvelopeIcon, KeyIcon, ArrowRightStartOnRectangleIcon } from '@heroicons/react/24/outline'
import { BorderBeam } from '@/components/ui/border-beam'
import { PixelImage } from '@/components/ui/pixel-image'
import { TextAnimate } from '@/components/ui/text-animate'

export default function LoginView(): JSX.Element {
  const initialValues: UserLoginForm = { email: '', password: '' }

  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues: initialValues })

  useEffect(() => {
    if (localStorage.getItem('show_farewell')) {
      toast.info('Sesion Cerrada')
      localStorage.removeItem('show_farewell')
    }
  }, [])

  const { mutate, isPending, error } = useMutation({
    mutationFn: login,
    onError: (error) => toast.error(error.message),
    onSuccess: () => {
      localStorage.setItem('show_welcome', '1')
      navigate('/')
    }
  })

  const handleLogin = (formData: UserLoginForm): void => mutate(formData)

  if (error) {
    console.log(error)
  }

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="flex items-center">
        <div className="relative z-10 bg-white rounded-2xl shadow-2xl px-10 py-12 w-88 overflow-hidden">
          <div className="mb-4 md:mb-8">
            <img
              src={`${import.meta.env.BASE_URL}COMPRES.svg`}
              alt="Logo compres"
              className="md:hidden h-23 w-auto object-contain drop-shadow-lg "
            />

            <h2 className="inline-block w-full sm:w-auto text-center text-lg sm:text-2xl font-bold text-gray-800 sm:border-b-2 border-gray-800 sm:pb-1">
              Iniciar sesión
            </h2>
          </div>

          <form onSubmit={handleSubmit(handleLogin)} className="space-y-4" noValidate>
            <div>
              <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
                <EnvelopeIcon className="h-5 w-5 text-gray-600 shrink-0" />
                <div className="w-px h-4 bg-gray-600 shrink-0"></div>
                <input
                  type="email"
                  placeholder="Email Empresarial"
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent px-1"
                  {...register('email', {
                    required: 'El email es obligatorio',
                    pattern: {
                      value: /\S+@\S+\.\S+/,
                      message: 'Email no válido'
                    }
                  })}
                />
              </div>
              {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
            </div>

            <div>
              <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 gap-2 focus-within:border-yellow-500 transition-colors">
                <KeyIcon className="h-5 w-5 text-gray-600 shrink-0" />
                <div className="w-px h-4 bg-gray-600 shrink-0"></div>
                <input
                  type="password"
                  placeholder="Contraseña"
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent px-1"
                  {...register('password', {
                    required: 'La contraseña es obligatoria'
                  })}
                />
              </div>
              {errors.password && <ErrorMessage>{errors.password.message}</ErrorMessage>}
            </div>

            <div className="flex items-center justify-between text-sm pt-1">
              <Link
                to="/auth/forgot-password"
                className="font-bold underline text-gray-700 hover:text-yellow-500 transition-colors text-sm"
              >
                Olvide mi contraseña
              </Link>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-blue-700 hover:bg-yellow-300 text-white hover:text-black font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-2 cursor-pointer"
            >
              {isPending ? (
                <>
                  <span className="loader h-5 w-5"></span> Autenticando
                </>
              ) : (
                <>
                  <ArrowRightStartOnRectangleIcon className="h-5 w-5" /> Acceder
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/auth/register"
              className="text-xs text-gray-500 hover:text-yellow-500 transition-colors"
            >
              ¿No tienes cuenta? Registrarse
            </Link>
          </div>
          <BorderBeam
            duration={4}
            size={500}
            borderWidth={2}
            className="from-transparent via-yellow-300 to-yellow-200"
          />
        </div>

        <div
          className="hidden md:flex relative -ml-14 rounded-2xl overflow-hidden w-107.5 items-center justify-center 
          bg-linear-to-b from-black via-blue-800 to-blue-600"
        >
          {' '}
          <div className="relative text-center text-white space-y-4 px-8 pl-20 w-full py-44 backdrop-blur-2xl">
            <div className="flex justify-center mb-2 bg-white rounded-lg px-4  h-20 p-2 w-auto object-contain drop-shadow-lg">
              <PixelImage
                src={`${import.meta.env.BASE_URL}COMPRES.svg`}
                grid="8x8"
                grayscaleAnimation={false}
              />
            </div>
            <TextAnimate
              animation="slideLeft"
              as="h1"
              className="text-3xl font-bold tracking-widest"
              delay={2}
            >
              BIENVENIDO!
            </TextAnimate>
            <div className="justify-items-center">
              <p className="text-blue-100 text-sm">Comienza a administrar tus proyectos</p>
              <span className="flex  font-bold text-white text-sm">
                Iniciando sesion en el formulario
              </span>
            </div>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -300 1440 555"
            className="absolute bottom-0 left-0 w-full h-full"
            preserveAspectRatio="none"
          >
            <path
              fill="#ffffff"
              fillOpacity="1"
              d="M0,180C360,240 720,100 1440,150L1440,320L0,320Z"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
