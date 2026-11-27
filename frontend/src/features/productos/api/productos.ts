import { api } from '@/shared/api/axiosInstance'
import type { Pagina } from '@/shared/api/queryClient'
import type { Filtros, Producto, ProductoInput, Stock } from '../types'
export const productosApi = {
  listar: async (params: Filtros) =>
    (await api.get<Pagina<Producto>>('/productos', { params })).data,
  guardar: async ({ id, datos }: { id?: number; datos: Partial<ProductoInput> }) =>
    id
      ? (await api.put<Producto>('/productos/' + id, datos)).data
      : (await api.post<Producto>('/productos', datos)).data,
  stock: async ({ id, datos }: { id: number; datos: Stock }) =>
    (await api.patch<Producto>('/productos/' + id + '/stock', datos)).data,
  baja: async (id: number) => {
    await api.delete('/productos/' + id)
  },
}
