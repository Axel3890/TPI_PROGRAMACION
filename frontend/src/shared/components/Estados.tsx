export function Skeleton() {
  return (
    <div role="status" aria-label="Cargando" className="skeleton">
      <span />
      <span />
      <span />
    </div>
  )
}
export function EstadoVacio({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>
}
export function EstadoError({ error }: { error: Error | null }) {
  return error ? (
    <p role="alert" className="error">
      {error.message}
    </p>
  ) : null
}
export function Paginacion({
  page,
  total,
  limit,
  cambiar,
}: {
  page: number
  total: number
  limit: number
  cambiar: (n: number) => void
}) {
  const paginas = Math.max(1, Math.ceil(total / limit))
  return (
    <nav className="pager" aria-label="Paginación">
      <button disabled={page === 0} onClick={() => cambiar(page - 1)}>
        Anterior
      </button>
      <span>
        Página {page + 1} de {paginas}
      </span>
      <button disabled={page + 1 >= paginas} onClick={() => cambiar(page + 1)}>
        Siguiente
      </button>
    </nav>
  )
}
