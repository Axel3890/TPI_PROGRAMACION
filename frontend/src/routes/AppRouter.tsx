import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from '@/shared/layout/MainLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { LoginPage, RegisterPage, UnauthorizedPage } from '@/features/auth/pages/Acceso'
import { CatalogoPage } from '@/features/productos/pages/CatalogoPage'
import { CarritoPage } from '@/features/pedidos/pages/CarritoPage'
import { CheckoutPage } from '@/features/pedidos/pages/CheckoutPage'
import { PedidosPage } from '@/features/pedidos/pages/PedidosPage'
import { AdminResumenPage } from '@/features/pedidos/pages/AdminResumenPage'
import { AdminProductosPage } from '@/features/productos/pages/AdminProductosPage'
import { AdminCategoriasPage } from '@/features/categorias/pages/AdminCategoriasPage'
import { AdminUsuariosPage } from '@/features/usuarios/pages/AdminUsuariosPage'
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<CatalogoPage />} />
          <Route path="carrito" element={<CarritoPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="unauthorized" element={<UnauthorizedPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="mis-pedidos" element={<PedidosPage key="cliente" />} />
          </Route>
          <Route path="admin" element={<ProtectedRoute admin />}>
            <Route index element={<Navigate to="resumen" replace />} />
            <Route path="resumen" element={<AdminResumenPage />} />
            <Route path="categorias" element={<AdminCategoriasPage />} />
            <Route path="productos" element={<AdminProductosPage />} />
            <Route path="pedidos" element={<PedidosPage key="admin" admin />} />
            <Route path="usuarios" element={<AdminUsuariosPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
