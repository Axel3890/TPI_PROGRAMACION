import axios from 'axios'
import { handleApiError } from './handleApiError'
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  withCredentials: true,
})
export function configurarSesion(expirar: () => void) {
  api.interceptors.response.use(
    (res) => res,
    (error: unknown) => {
      if (axios.isAxiosError<{ detail?: string }>(error)) {
        const ruta = error.config?.url
        if (
          (error.response?.status === 401 && ruta !== '/auth/token' && ruta !== '/auth/me') ||
          (error.response?.status === 400 &&
            error.response.data.detail === 'Cuenta de usuario desactivada')
        )
          expirar()
      }
      return Promise.reject(handleApiError(error))
    },
  )
}
