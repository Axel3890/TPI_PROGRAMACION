import { Modal } from '@/shared/ui/Modal'
import { BadgeEstado } from '@/shared/ui/BadgeEstado'
import { precio } from '@/shared/ui/precio'
import { EstadoError, Skeleton } from '@/shared/components/Estados'
import { useDetallePedido } from '../hooks/usePedidos'
export function DetallePedido({ id, cerrar }: { id: number; cerrar: () => void }) {
  const pedido = useDetallePedido(id)
  const p = pedido.data
  return (
    <Modal titulo={'Pedido #' + id} cerrar={cerrar}>
      <EstadoError error={pedido.error} />
      {pedido.isPending && <Skeleton />}
      {p && (
        <>
          <BadgeEstado estado={p.estado} />
          <dl>
            <dt>Dirección de entrega</dt>
            <dd>{p.direccion_entrega}</dd>
            <dt>Forma de pago</dt>
            <dd>{p.forma_pago === 'EFECTIVO' ? 'Efectivo' : 'Transferencia'}</dd>
            {p.notas && (
              <>
                <dt>Notas</dt>
                <dd>{p.notas}</dd>
              </>
            )}
          </dl>
          {p.items.map((i) => (
            <div className="pair" key={i.producto_id}>
              <div>
                <strong>{i.nombre_producto}</strong>
                <br />
                <small>
                  {i.cantidad} × {precio(i.precio_unitario)}
                </small>
              </div>
              <b>{precio(i.subtotal)}</b>
            </div>
          ))}
          <p className="pair total">
            <strong>Total</strong>
            <strong>{precio(p.total)}</strong>
          </p>
        </>
      )}
    </Modal>
  )
}
