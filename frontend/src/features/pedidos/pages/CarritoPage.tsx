import { Card } from '@/shared/ui/Card'
import { Link } from 'react-router-dom'
import { useCartStore } from '@/store/cartStore'
import { precio } from '@/shared/ui/precio'
import { EstadoVacio } from '@/shared/components/Estados'
export function CarritoPage() {
  const { items, cambiarCantidad, quitar, total } = useCartStore()
  return (
    <section>
      <h1>Carrito</h1>
      {!items.length ? (
        <>
          <EstadoVacio>Tu carrito está vacío.</EstadoVacio>
          <Link to="/">Ver catálogo</Link>
        </>
      ) : (
        <div className="order-layout">
          <div className="list">
            {items.map((i) => (
              <article key={i.producto_id} className="line">
                <div>
                  <h2>{i.nombre}</h2>
                  <small>{precio(i.precio_unitario)} por unidad</small>
                </div>
                <label>
                  Cantidad
                  <input
                    aria-label={'Cantidad de ' + i.nombre}
                    type="number"
                    min="1"
                    step="1"
                    value={i.cantidad}
                    onChange={(e) => cambiarCantidad(i.producto_id, Number(e.target.value))}
                  />
                </label>
                <strong>{precio(i.precio_unitario * i.cantidad)}</strong>
                <button onClick={() => quitar(i.producto_id)}>Quitar</button>
              </article>
            ))}
          </div>
          <Card titulo="Total">
            <p className="amount">{precio(total())}</p>
            <Link className="btn primary" to="/checkout">
              Continuar al checkout
            </Link>
          </Card>
        </div>
      )}
    </section>
  )
}
