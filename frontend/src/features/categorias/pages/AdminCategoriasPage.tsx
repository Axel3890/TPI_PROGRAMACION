import { useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import type { Categoria } from '../types'
import { useCategoriasAdmin } from '../hooks/useCategorias'
import { Tabla } from '@/shared/components/Tabla'
import { Skeleton, EstadoError, EstadoVacio } from '@/shared/components/Estados'
import { Formulario } from '@/shared/ui/Formulario'
import { Modal } from '@/shared/ui/Modal'
export function AdminCategoriasPage() {
  const { listado, guardar, baja } = useCategoriasAdmin()
  const [editar, setEditar] = useState<Categoria | 'nueva' | null>(null)
  const abrir = (c: Categoria | 'nueva') => {
    guardar.reset()
    setEditar(c)
  }
  const columnas: ColumnDef<Categoria>[] = [
    { accessorKey: 'nombre', header: 'Nombre' },
    { accessorKey: 'descripcion', header: 'Descripción' },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="actions">
          <button onClick={() => abrir(row.original)}>Editar</button>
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
  const actual = editar === 'nueva' ? null : editar
  return (
    <section>
      <div className="heading">
        <h1>Categorías</h1>
        <button className="primary" onClick={() => abrir('nueva')}>
          Nueva categoría
        </button>
      </div>
      <EstadoError error={listado.error || baja.error} />
      {listado.isPending && <Skeleton />}
      {listado.data &&
        (listado.data.length ? (
          <Tabla titulo="Categorías" datos={listado.data} columnas={columnas} />
        ) : (
          <EstadoVacio>No hay categorías activas.</EstadoVacio>
        ))}
      {editar && (
        <Modal
          titulo={actual ? 'Editar categoría' : 'Nueva categoría'}
          cerrar={() => setEditar(null)}
          ocupado={guardar.isPending}
        >
          <Formulario
            inicial={{ nombre: actual?.nombre || '', descripcion: actual?.descripcion || '' }}
            campos={[
              { name: 'nombre', label: 'Nombre', requerido: true, min: 2, max: 100 },
              { name: 'descripcion', label: 'Descripción', tipo: 'textarea' },
            ]}
            enviar={async (d) => {
              await guardar.mutateAsync({
                id: actual?.id,
                datos: { nombre: d.nombre.trim(), descripcion: d.descripcion.trim() || null },
              })
              setEditar(null)
            }}
            boton="Guardar"
            ocupado={guardar.isPending}
            error={guardar.error}
          />
        </Modal>
      )}
    </section>
  )
}
