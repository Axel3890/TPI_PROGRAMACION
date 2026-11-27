import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { pedidosApi } from '../api/pedidos'
import { useAuthStore } from '@/store/authStore'
import type { Estado } from '../types'
export function usePedidos(page: number, estado?: Estado, propios = false) {
  const id = useAuthStore((s) => s.usuario?.id)
  return useQuery({
    queryKey: ['pedidos', id, propios, page, estado],
    queryFn: () => pedidosApi.listar(page * 10, 10, estado, propios),
  })
}
export function useDetallePedido(id: number) {
  const usuario = useAuthStore((s) => s.usuario?.id)
  return useQuery({
    queryKey: ['pedidos', usuario, 'detalle', id],
    queryFn: () => pedidosApi.detalle(id),
  })
}
export function useResumenPedidos() {
  return useQuery({ queryKey: ['resumen'], queryFn: pedidosApi.resumen })
}
export function useAccionesPedido() {
  const cache = useQueryClient()
  const actualizar = () =>
    Promise.all(
      ['pedidos', 'productos', 'resumen'].map((key) =>
        cache.invalidateQueries({ queryKey: [key] }),
      ),
    )
  return {
    crear: useMutation({ mutationFn: pedidosApi.crear, onSuccess: actualizar }),
    cancelar: useMutation({ mutationFn: pedidosApi.cancelar, onSuccess: actualizar }),
    cambiar: useMutation({ mutationFn: pedidosApi.cambiar, onSuccess: actualizar }),
  }
}
