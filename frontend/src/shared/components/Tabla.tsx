import {
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { Paginacion } from './Estados'
interface Props<T> {
  datos: T[]
  columnas: ColumnDef<T>[]
  titulo: string
  paginar?: boolean
}
export function Tabla<T>({ datos, columnas, titulo, paginar = true }: Props<T>) {
  const tabla = useReactTable({
    data: datos,
    columns: columnas,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: paginar ? getPaginationRowModel() : undefined,
    initialState: { pagination: { pageIndex: 0, pageSize: 8 } },
  })
  return (
    <>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">{titulo}</caption>
          <thead>
            {tabla.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {tabla.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                {r.getVisibleCells().map((c) => (
                  <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paginar && datos.length > 8 && (
        <Paginacion
          page={tabla.getState().pagination.pageIndex}
          total={datos.length}
          limit={8}
          cambiar={tabla.setPageIndex}
        />
      )}
    </>
  )
}
