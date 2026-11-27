import { api } from '@/shared/api/axiosInstance'
import type { Categoria, CategoriaInput } from '../types'
export const categoriasApi = {
  listar: async () => (await api.get<Categoria[]>('/categorias')).data,
  guardar: async ({ id, datos }: { id?: number; datos: CategoriaInput }) =>
    id
      ? (await api.put<Categoria>('/categorias/' + id, datos)).data
      : (await api.post<Categoria>('/categorias', datos)).data,
  baja: async (id: number) => {
    await api.delete('/categorias/' + id)
  },
}
