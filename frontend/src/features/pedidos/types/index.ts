export const estados = ['PENDIENTE', 'EN_PREPARACION', 'ENTREGADO', 'CANCELADO'] as const
export type Estado = (typeof estados)[number]
export const etiqueta: Record<Estado, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}
export type Pago = 'EFECTIVO' | 'TRANSFERENCIA'
export interface Linea {
  producto_id: number
  cantidad: number
  nombre_producto: string
  precio_unitario: number
  subtotal: number
}
export interface PedidoCreate {
  items: Pick<Linea, 'producto_id' | 'cantidad'>[]
  forma_pago: Pago
  direccion_entrega: string
  notas: string | null
}
export interface Pedido extends Omit<PedidoCreate, 'items'> {
  id: number
  usuario_id: number
  estado: Estado
  created_at: string
  updated_at: string
  total: number
  items: Linea[]
}
export interface Resumen {
  pendientes: number
  en_preparacion: number
  entregados: number
  cancelados: number
  pedidos_hoy: number
  ingresos_entregados: number
}
