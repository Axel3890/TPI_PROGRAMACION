import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoriasApi } from '../api/categorias'
export function useCategorias() {
  return useQuery({ queryKey: ['categorias'], queryFn: categoriasApi.listar })
}
export function useCategoriasAdmin() {
  const cache = useQueryClient()
  const actualizar = () =>
    Promise.all(
      ['categorias', 'productos'].map((key) => cache.invalidateQueries({ queryKey: [key] })),
    )
  return {
    listado: useCategorias(),
    guardar: useMutation({ mutationFn: categoriasApi.guardar, onSuccess: actualizar }),
    baja: useMutation({ mutationFn: categoriasApi.baja, onSuccess: actualizar }),
  }
}
