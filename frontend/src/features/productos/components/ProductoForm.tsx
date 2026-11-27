import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { Formulario } from '@/shared/ui/Formulario'
import { Modal } from '@/shared/ui/Modal'
import { Skeleton, EstadoError } from '@/shared/components/Estados'
import { productosApi } from '../api/productos'
import type { Producto } from '../types'
export const disponibilidad = [
  { value: 'si', label: 'Disponible' },
  { value: 'no', label: 'No disponible' },
]
export function ProductoForm({ producto: p, cerrar }: { producto?: Producto; cerrar: () => void }) {
  const categorias = useCategorias()
  const cache = useQueryClient()
  const guardar = useMutation({
    mutationFn: productosApi.guardar,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['productos'] }),
  })
  const opciones = (categorias.data ?? []).map((c) => ({ value: String(c.id), label: c.nombre }))
  if (p && !p.categoria.activo)
    opciones.push({ value: String(p.categoria_id), label: p.categoria.nombre + ' (dada de baja)' })
  return (
    <Modal
      titulo={p ? 'Editar producto' : 'Nuevo producto'}
      cerrar={cerrar}
      ocupado={guardar.isPending}
    >
      <EstadoError error={categorias.error} />
      {categorias.isPending ? (
        <Skeleton />
      ) : (
        categorias.data && (
          <Formulario
            inicial={{
              nombre: p?.nombre ?? '',
              descripcion: p?.descripcion ?? '',
              categoria: p ? String(p.categoria_id) : '',
              precio: p ? String(p.precio_base) : '',
              stock: String(p?.stock ?? 0),
              disponible: p?.disponible === false ? 'no' : 'si',
              imagen: p?.imagen_url ?? '',
            }}
            campos={[
              { name: 'nombre', label: 'Nombre', requerido: true },
              {
                name: 'categoria',
                label: 'Categoría',
                tipo: 'select',
                requerido: true,
                opciones: [{ value: '', label: 'Elegir categoría' }, ...opciones],
              },
              { name: 'descripcion', label: 'Descripción', tipo: 'textarea' },
              {
                name: 'precio',
                label: 'Precio base ($)',
                tipo: 'number',
                requerido: true,
                min: 0,
                step: 'any',
              },
              { name: 'stock', label: 'Stock', tipo: 'number', requerido: true, min: 0, step: '1' },
              {
                name: 'disponible',
                label: 'Disponibilidad',
                tipo: 'select',
                opciones: disponibilidad,
              },
              { name: 'imagen', label: 'URL de imagen (opcional)', tipo: 'url' },
            ]}
            enviar={async (d) => {
              const datos = {
                nombre: d.nombre.trim(),
                descripcion: d.descripcion.trim() || null,
                precio_base: Number(d.precio),
                imagen_url: d.imagen.trim() || null,
                ...(Number(d.categoria) !== p?.categoria_id
                  ? { categoria_id: Number(d.categoria) }
                  : {}),
                ...(!p || Number(d.stock) !== p.stock ? { stock: Number(d.stock) } : {}),
                ...(!p || (d.disponible === 'si') !== p.disponible
                  ? { disponible: d.disponible === 'si' }
                  : {}),
              }
              await guardar.mutateAsync({ id: p?.id, datos })
              cerrar()
            }}
            boton="Guardar"
            ocupado={guardar.isPending}
            error={guardar.error}
          />
        )
      )}
    </Modal>
  )
}
