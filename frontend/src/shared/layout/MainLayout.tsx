import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { EstadoError } from '@/shared/components/Estados'
const secciones = [
  ['resumen', 'Resumen'],
  ['categorias', 'Categorías'],
  ['productos', 'Productos'],
  ['pedidos', 'Pedidos'],
  ['usuarios', 'Usuarios'],
]
export function MainLayout() {
  const { usuario, cargando, logout } = useAuthStore()
  const cantidad = useCartStore((s) => s.items.reduce((n, i) => n + i.cantidad, 0))
  const navigate = useNavigate()
  const cerrar = useMutation({ mutationFn: logout, onSuccess: () => navigate('/login') })
  const panel = useLocation().pathname.startsWith('/admin/')
  return (
    <>
      <header>
        <nav className="top">
          <Link className="brand" to="/">
            Food Store
          </Link>
          <NavLink to="/" end>
            Catálogo
          </NavLink>
          <NavLink to="/carrito">Carrito ({cantidad})</NavLink>
          {!cargando && usuario && <NavLink to="/mis-pedidos">Mis pedidos</NavLink>}
          {!cargando && usuario?.role === 'admin' && (
            <NavLink to="/admin/resumen">Administración</NavLink>
          )}
          <div className="account">
            {!cargando &&
              (usuario ? (
                <>
                  <span>
                    {usuario.full_name} · {usuario.role}
                  </span>
                  <button disabled={cerrar.isPending} onClick={() => cerrar.mutate()}>
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <Link to="/login">Ingresar</Link>
              ))}
          </div>
        </nav>
        {panel && !cargando && usuario?.role === 'admin' && (
          <nav className="subnav" aria-label="Administración">
            {secciones.map(([ruta, nombre]) => (
              <NavLink key={ruta} to={'/admin/' + ruta}>
                {nombre}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main>
        <EstadoError error={cerrar.error} />
        <Outlet />
      </main>
    </>
  )
}
