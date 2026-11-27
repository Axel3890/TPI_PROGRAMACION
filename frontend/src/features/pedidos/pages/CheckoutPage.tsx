import { Card } from '@/shared/ui/Card'
import { Link, useNavigate } from 'react-router-dom'
import { Formulario } from '@/shared/ui/Formulario'
import { precio } from '@/shared/ui/precio'
import { useCartStore } from '@/store/cartStore'
import { useAccionesPedido } from '../hooks/usePedidos'
import { EstadoVacio } from '@/shared/components/Estados'
export function CheckoutPage() {
  const { items, total, vaciar } = useCartStore()
  const { crear } = useAccionesPedido()
  const navigate = useNavigate()
  return (
    <section>
      <h1>Confirmar pedido</h1>
      {!items.length ? (
        <>
          <EstadoVacio>El carrito está vacío.</EstadoVacio>
          <Link to="/">Volver al catálogo</Link>
        </>
      ) : (
        <div className="order-layout">
          <div className="box">
            <Formulario
              inicial={{ direccion: '', pago: 'EFECTIVO', notas: '' }}
              campos={[
                {
                  name: 'direccion',
                  label: 'Dirección de entrega',
                  requerido: true,
                  min: 5,
                  max: 200,
                  autoComplete: 'street-address',
                },
                {
                  name: 'pago',
                  label: 'Forma de pago',
                  tipo: 'select',
                  opciones: [
                    { value: 'EFECTIVO', label: 'Efectivo' },
                    { value: 'TRANSFERENCIA', label: 'Transferencia' },
                  ],
                },
                { name: 'notas', label: 'Notas para la entrega (opcional)', tipo: 'textarea' },
              ]}
              enviar={async (d) => {
                await crear.mutateAsync({
                  items: items.map(({ producto_id, cantidad }) => ({ producto_id, cantidad })),
                  forma_pago: d.pago === 'EFECTIVO' ? 'EFECTIVO' : 'TRANSFERENCIA',
                  direccion_entrega: d.direccion.trim(),
                  notas: d.notas.trim() || null,
                })
                vaciar()
                navigate('/mis-pedidos', { replace: true })
              }}
              ocupado={crear.isPending}
              error={crear.error}
              boton="Confirmar pedido"
            />
          </div>
          <Card titulo="Tu pedido">
            {items.map((i) => (
              <p className="pair" key={i.producto_id}>
                <span>
                  {i.cantidad} × {i.nombre}
                </span>
                <b>{precio(i.cantidad * i.precio_unitario)}</b>
              </p>
            ))}
            <p className="pair total">
              <strong>Total</strong>
              <strong>{precio(total())}</strong>
            </p>
          </Card>
        </div>
      )}
    </section>
  )
}
