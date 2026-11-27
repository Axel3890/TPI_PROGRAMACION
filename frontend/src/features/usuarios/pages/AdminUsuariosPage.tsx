import type { ColumnDef } from '@tanstack/react-table'
import type { Usuario } from '@/features/auth/types'
import { useAuthStore } from '@/store/authStore'
import { useUsuarios } from '../hooks/useUsuarios'
import { Tabla } from '@/shared/components/Tabla'
import { EstadoError, EstadoVacio, Skeleton } from '@/shared/components/Estados'
export function AdminUsuariosPage() {
  const { listado, cambiar } = useUsuarios()
  const id = useAuthStore((s) => s.usuario?.id)
  const cols: ColumnDef<Usuario>[] = [
    { accessorKey: 'username', header: 'Usuario' },
    { accessorKey: 'full_name', header: 'Nombre' },
    { accessorKey: 'email', header: 'Email' },
    { accessorKey: 'role', header: 'Rol' },
    { header: 'Estado', accessorFn: (u) => (u.disabled ? 'Desactivado' : 'Activo') },
    {
      id: 'accion',
      header: 'Acción',
      cell: ({ row: { original: u } }) =>
        u.id === id ? (
          'Tu cuenta'
        ) : (
          <button
            disabled={cambiar.isPending}
            onClick={() => cambiar.mutate({ id: u.id, activar: u.disabled })}
          >
            {u.disabled ? 'Activar' : 'Desactivar'}
          </button>
        ),
    },
  ]
  return (
    <section>
      <h1>Usuarios</h1>
      <EstadoError error={listado.error || cambiar.error} />
      {listado.isPending && <Skeleton />}
      {listado.data &&
        (listado.data.length ? (
          <Tabla datos={listado.data} columnas={cols} titulo="Usuarios" />
        ) : (
          <EstadoVacio>No hay usuarios.</EstadoVacio>
        ))}
    </section>
  )
}
