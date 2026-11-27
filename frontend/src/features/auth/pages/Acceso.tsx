import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { registrar } from '../api/auth'
import { Formulario } from '@/shared/ui/Formulario'
import { useAuthStore } from '@/store/authStore'
export function LoginPage() {
  const { login, usuario, cargando } = useAuthStore()
  const navigate = useNavigate()
  const desde = useLocation().state?.desde
  const destino =
    typeof desde === 'string' && desde.startsWith('/') && !desde.startsWith('//') ? desde : '/'
  const acceso = useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      login(username.trim(), password),
  })
  if (!cargando && usuario) return <Navigate to={destino} replace />
  return (
    <section className="form-panel">
      <h1>Iniciar sesión</h1>
      <Formulario
        inicial={{ username: '', password: '' }}
        campos={[
          { name: 'username', label: 'Usuario', requerido: true, autoComplete: 'username' },
          {
            name: 'password',
            label: 'Contraseña',
            tipo: 'password',
            requerido: true,
            autoComplete: 'current-password',
          },
        ]}
        enviar={async (datos) => {
          await acceso.mutateAsync(datos)
          navigate(destino, { replace: true })
        }}
        boton="Ingresar"
        error={acceso.error}
        ocupado={acceso.isPending || cargando}
      />
      <Link to="/register" state={{ desde: destino }}>
        Crear cuenta
      </Link>
    </section>
  )
}
export function RegisterPage() {
  const navigate = useNavigate()
  const state = useLocation().state
  const alta = useMutation({ mutationFn: registrar })
  return (
    <section className="form-panel">
      <h1>Crear cuenta</h1>
      <Formulario
        inicial={{ full_name: '', username: '', email: '', password: '' }}
        campos={[
          { name: 'full_name', label: 'Nombre completo', requerido: true, autoComplete: 'name' },
          { name: 'username', label: 'Usuario', requerido: true, autoComplete: 'username' },
          { name: 'email', label: 'Email', tipo: 'email', requerido: true, autoComplete: 'email' },
          {
            name: 'password',
            label: 'Contraseña (mínimo 8 caracteres)',
            tipo: 'password',
            min: 8,
            requerido: true,
            autoComplete: 'new-password',
          },
        ]}
        enviar={async (d) => {
          await alta.mutateAsync({
            ...d,
            full_name: d.full_name.trim(),
            username: d.username.trim(),
            email: d.email.trim(),
          })
          navigate('/login', { replace: true, state })
        }}
        boton="Registrarme"
        ocupado={alta.isPending}
        error={alta.error}
      />
      <Link to="/login" state={state}>
        Ya tengo cuenta
      </Link>
    </section>
  )
}
export function UnauthorizedPage() {
  return (
    <section>
      <h1>Acceso denegado</h1>
      <p>Tu cuenta no tiene permisos para esta sección.</p>
      <Link to="/">Volver al catálogo</Link>
    </section>
  )
}
