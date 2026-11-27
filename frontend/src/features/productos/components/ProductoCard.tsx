import { useCartStore } from '@/store/cartStore'
import { precio } from '@/shared/ui/precio'
import type { Producto } from '../types'
export function ProductoCard({ producto: p }: { producto: Producto }) {
  const agregar = useCartStore((s) => s.agregar)
  const cantidad = useCartStore((s) => s.items.find((i) => i.producto_id === p.id)?.cantidad ?? 0)
  return (
    <article className="product">
      {p.imagen_url && <img src={p.imagen_url} alt={p.nombre} loading="lazy" />}
      <div className="product-body">
        <small>{p.categoria.nombre}</small>
        <h2>{p.nombre}</h2>
        {p.descripcion && <p>{p.descripcion}</p>}
        <div className="product-foot">
          <strong>{precio(p.precio_base)}</strong>
          <button disabled={!p.disponible || cantidad >= p.stock} onClick={() => agregar(p)}>
            {!p.disponible
              ? 'No disponible'
              : p.stock === 0
                ? 'Sin stock'
                : cantidad >= p.stock
                  ? 'Stock en carrito'
                  : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </article>
  )
}
