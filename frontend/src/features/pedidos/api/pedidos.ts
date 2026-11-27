import { api } from '@/shared/api/axiosInstance'
import type { Pagina } from '@/shared/api/queryClient'
import type { Estado, Pedido, PedidoCreate, Resumen } from '../types'
export const pedidosApi = {
  listar: async (skip: number, limit: number, estado?: Estado, propios = false) =>
    (await api.get<Pagina<Pedido>>('/pedidos', { params: { skip, limit, estado, propios } })).data,
  detalle: async (id: number) => (await api.get<Pedido>('/pedidos/' + id)).data,
  crear: async (datos: PedidoCreate) => (await api.post<Pedido>('/pedidos', datos)).data,
  cambiar: async ({ id, estado }: { id: number; estado: Estado }) =>
    (await api.patch<Pedido>('/pedidos/' + id + '/estado', { estado })).data,
  cancelar: async (id: number) => (await api.patch<Pedido>('/pedidos/' + id + '/cancelar')).data,
  resumen: async () => (await api.get<Resumen>('/pedidos/resumen')).data,
}
