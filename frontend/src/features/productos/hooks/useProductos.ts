import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productosApi } from '../api/productos'
import type { Filtros } from '../types'
export function useProductos(filtros: Filtros) {
  return useQuery({ queryKey: ['productos', filtros], queryFn: () => productosApi.listar(filtros) })
}
export function useProductosAdmin() {
  const cache = useQueryClient()
  const actualizar = () => cache.invalidateQueries({ queryKey: ['productos'] })
  const listado = useQuery({
    queryKey: ['productos', 'administracion'],
    queryFn: async () => {
      const pagina = await productosApi.listar({ skip: 0, limit: 100 })
      const productos = [...pagina.items]
      for (let skip = 100; skip < pagina.total; skip += 100)
        productos.push(...(await productosApi.listar({ skip, limit: 100 })).items)
      return productos
    },
  })
  return {
    listado,
    stock: useMutation({ mutationFn: productosApi.stock, onSuccess: actualizar }),
    baja: useMutation({ mutationFn: productosApi.baja, onSuccess: actualizar }),
  }
}
