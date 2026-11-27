import { useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { estados, etiqueta, type Estado, type Pedido } from '../types'
import { usePedidos, useAccionesPedido } from '../hooks/usePedidos'
import { DetallePedido } from '../components/DetallePedido'
import { Tabla } from '@/shared/components/Tabla'
import { EstadoError, Skeleton, EstadoVacio, Paginacion } from '@/shared/components/Estados'
import { precio } from '@/shared/ui/precio'
import { BadgeEstado } from '@/shared/ui/BadgeEstado'
export function PedidosPage({ admin = false }: { admin?: boolean }) {
  const [page, setPage] = useState(0)
  const [estado, setEstado] = useState<Estado>()
  const [detalle, setDetalle] = useState<number | null>(null)
  const listado = usePedidos(page, estado, !admin)
  const { cambiar, cancelar } = useAccionesPedido()
  const pendiente = cambiar.isPending || cancelar.isPending
  function anular(p: Pedido) {
    if (!window.confirm('¿Cancelar el pedido #' + p.id + ' y restituir el stock?')) return
    if (admin) cambiar.mutate({ id: p.id, estado: 'CANCELADO' })
    else cancelar.mutate(p.id)
  }
  const columnas: ColumnDef<Pedido>[] = [
    { header: 'Pedido', accessorFn: (p) => '#' + p.id },
    {
      header: 'Fecha',
      accessorFn: (p) =>
        new Date(
          p.created_at.endsWith('Z') || /[+-]\d\d:\d\d$/.test(p.created_at)
            ? p.created_at
            : p.created_at + 'Z',
        ).toLocaleString('es-AR'),
    },
    ...(admin ? [{ header: 'Cliente', accessorKey: 'usuario_id' }] : []),
    { header: 'Estado', cell: ({ row }) => <BadgeEstado estado={row.original.estado} /> },
    { header: 'Total', accessorFn: (p) => precio(p.total) },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row: { original: p } }) => (
        <div className="actions">
          <button onClick={() => setDetalle(p.id)}>Ver detalle</button>
          {admin && (p.estado === 'PENDIENTE' || p.estado === 'EN_PREPARACION') && (
            <button
              disabled={pendiente}
              onClick={() =>
                cambiar.mutate({
                  id: p.id,
                  estado: p.estado === 'PENDIENTE' ? 'EN_PREPARACION' : 'ENTREGADO',
                })
              }
            >
              {p.estado === 'PENDIENTE' ? 'Preparar' : 'Entregar'}
            </button>
          )}
          {(p.estado === 'PENDIENTE' || (admin && p.estado === 'EN_PREPARACION')) && (
            <button disabled={pendiente} onClick={() => anular(p)}>
              Cancelar
            </button>
          )}
        </div>
      ),
    },
  ]
  return (
    <section>
      <h1>{admin ? 'Pedidos' : 'Mis pedidos'}</h1>
      {admin && (
        <label className="filter-one">
          Estado
          <select
            value={estado || ''}
            onChange={(e) => {
              setEstado(estados.find((s) => s === e.target.value))
              setPage(0)
            }}
          >
            <option value="">Todos los estados</option>
            {estados.map((s) => (
              <option key={s} value={s}>
                {etiqueta[s]}
              </option>
            ))}
          </select>
        </label>
      )}
      <EstadoError error={listado.error || cambiar.error || cancelar.error} />
      {listado.isPending && <Skeleton />}
      {listado.data && (
        <>
          {listado.data.items.length ? (
            <Tabla
              datos={listado.data.items}
              columnas={columnas}
              titulo="Listado de pedidos"
              paginar={false}
            />
          ) : (
            <EstadoVacio>No hay pedidos para mostrar.</EstadoVacio>
          )}
          {(page > 0 || listado.data.total > 10) && (
            <Paginacion page={page} total={listado.data.total} limit={10} cambiar={setPage} />
          )}
        </>
      )}
      {detalle !== null && <DetallePedido id={detalle} cerrar={() => setDetalle(null)} />}
    </section>
  )
}
