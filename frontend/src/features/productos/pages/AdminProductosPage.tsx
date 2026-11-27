import { useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useProductosAdmin } from '../hooks/useProductos'
import { disponibilidad, ProductoForm } from '../components/ProductoForm'
import type { Producto } from '../types'
import { Modal } from '@/shared/ui/Modal'
import { Formulario } from '@/shared/ui/Formulario'
import { precio } from '@/shared/ui/precio'
import { Tabla } from '@/shared/components/Tabla'
import { Skeleton, EstadoVacio, EstadoError } from '@/shared/components/Estados'
export function AdminProductosPage() {
  const { listado, stock, baja } = useProductosAdmin()
  const [editar, setEditar] = useState<Producto | 'nuevo' | null>(null)
  const [ajuste, setAjuste] = useState<Producto | null>(null)
  const cols: ColumnDef<Producto>[] = [
    { accessorKey: 'nombre', header: 'Producto' },
    { header: 'Categoría', accessorFn: (p) => p.categoria.nombre },
    { header: 'Precio', accessorFn: (p) => precio(p.precio_base) },
    { accessorKey: 'stock', header: 'Stock' },
    { header: 'Disponible', accessorFn: (p) => (p.disponible ? 'Sí' : 'No') },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="actions">
          <button onClick={() => setEditar(row.original)}>Editar</button>
          <button
            onClick={() => {
              stock.reset()
              setAjuste(row.original)
            }}
          >
            Stock
          </button>
          <button
            disabled={baja.isPending}
            onClick={() => {
              if (window.confirm('¿Dar de baja ' + row.original.nombre + '?'))
                baja.mutate(row.original.id)
            }}
          >
            Dar de baja
          </button>
        </div>
      ),
    },
  ]
  return (
    <section>
      <div className="heading">
        <h1>Productos</h1>
        <button className="primary" onClick={() => setEditar('nuevo')}>
          Nuevo producto
        </button>
      </div>
      <EstadoError error={listado.error || baja.error} />
      {listado.isPending && <Skeleton />}
      {listado.data &&
        (listado.data.length ? (
          <Tabla datos={listado.data} columnas={cols} titulo="Productos" />
        ) : (
          <EstadoVacio>No hay productos activos.</EstadoVacio>
        ))}
      {editar && (
        <ProductoForm
          producto={editar === 'nuevo' ? undefined : editar}
          cerrar={() => setEditar(null)}
        />
      )}
      {ajuste && (
        <Modal
          titulo={'Stock de ' + ajuste.nombre}
          cerrar={() => setAjuste(null)}
          ocupado={stock.isPending}
        >
          <Formulario
            inicial={{ stock: String(ajuste.stock), disponible: ajuste.disponible ? 'si' : 'no' }}
            campos={[
              { name: 'stock', label: 'Stock', tipo: 'number', min: 0, step: '1', requerido: true },
              {
                name: 'disponible',
                label: 'Disponibilidad',
                tipo: 'select',
                opciones: disponibilidad,
              },
            ]}
            enviar={async (d) => {
              await stock.mutateAsync({
                id: ajuste.id,
                datos: { stock: Number(d.stock), disponible: d.disponible === 'si' },
              })
              setAjuste(null)
            }}
            boton="Actualizar stock"
            ocupado={stock.isPending}
            error={stock.error}
          />
        </Modal>
      )}
    </section>
  )
}
