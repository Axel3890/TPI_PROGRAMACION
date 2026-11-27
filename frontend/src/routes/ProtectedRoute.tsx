import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Skeleton } from '@/shared/components/Estados'
export function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const { usuario, cargando } = useAuthStore()
  const { pathname } = useLocation()
  if (cargando) return <Skeleton />
  if (!usuario) return <Navigate replace to="/login" state={{ desde: pathname }} />
  if (admin && usuario.role !== 'admin') return <Navigate replace to="/unauthorized" />
  return <Outlet />
}
