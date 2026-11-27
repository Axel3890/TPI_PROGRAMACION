import { useState } from 'react'
import { useProductos } from '../hooks/useProductos'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { ProductoCard } from '../components/ProductoCard'
import { Skeleton, EstadoError, EstadoVacio, Paginacion } from '@/shared/components/Estados'
export function CatalogoPage() {
  const [page, setPage] = useState(0)
  const [search, buscar] = useState('')
  const [categoria, filtrar] = useState('')
  const categorias = useCategorias()
  const limit = 6
  const productos = useProductos({
    skip: page * limit,
    limit,
    search: search.trim() || undefined,
    categoria_id: categoria ? Number(categoria) : undefined,
  })
  return (
    <section>
      <h1>Catálogo</h1>
      <div className="filters">
        <label>
          Buscar producto
          <input
            type="search"
            placeholder="Nombre del producto"
            value={search}
            onChange={(e) => {
              buscar(e.target.value)
              setPage(0)
            }}
          />
        </label>
        <label>
          Categoría
          <select
            value={categoria}
            onChange={(e) => {
              filtrar(e.target.value)
              setPage(0)
            }}
          >
            <option value="">Todas las categorías</option>
            {categorias.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      <EstadoError error={categorias.error} />
      <EstadoError error={productos.error} />
      {productos.isPending && <Skeleton />}
      {productos.data && (
        <>
          {productos.data.items.length ? (
            <div className="catalog-grid">
              {productos.data.items.map((p) => (
                <ProductoCard key={p.id} producto={p} />
              ))}
            </div>
          ) : (
            <EstadoVacio>No hay productos para esta búsqueda.</EstadoVacio>
          )}
          {(page > 0 || productos.data.total > limit) && (
            <Paginacion page={page} limit={limit} total={productos.data.total} cambiar={setPage} />
          )}
        </>
      )}
    </section>
  )
}
