import { getUser } from '@/api/AuthAPI'
import { useQuery } from '@tanstack/react-query'

interface AuthHookReturn {
  data: { name: string; email: string; _id: string } | undefined
  isError: boolean
  isLoading: boolean
}

export const useAuth = (): AuthHookReturn => {
  const { data, isError, isLoading } = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
    retry: false,
    refetchOnWindowFocus: false
  })

  return { data, isError, isLoading }
}
