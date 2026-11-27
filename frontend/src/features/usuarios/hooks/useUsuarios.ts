import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usuariosApi } from '../api/usuarios'
export function useUsuarios() {
  const cache = useQueryClient()
  const listado = useQuery({ queryKey: ['usuarios'], queryFn: usuariosApi.listar })
  const cambiar = useMutation({
    mutationFn: usuariosApi.cambiar,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['usuarios'] }),
  })
  return { listado, cambiar }
}
