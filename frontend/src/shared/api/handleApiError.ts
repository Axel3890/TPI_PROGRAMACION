import axios from 'axios'
interface Detalle {
  detail?: string | { loc: (string | number)[]; msg: string }[]
}
export function handleApiError(error: unknown): Error {
  if (!axios.isAxiosError<Detalle>(error))
    return error instanceof Error ? error : new Error('Ocurrió un error.')
  const detail = error.response?.data?.detail
  if (typeof detail === 'string') return new Error(detail)
  if (Array.isArray(detail))
    return new Error(detail.map((d) => d.loc.slice(1).join('.') + ': ' + d.msg).join('. '))
  return new Error(
    error.response ? 'No se pudo completar la operación.' : 'No se pudo conectar con el servidor.',
  )
}
