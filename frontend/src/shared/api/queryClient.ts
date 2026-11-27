import { QueryClient } from '@tanstack/react-query'
export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
export interface Pagina<T> {
  total: number
  items: T[]
}
