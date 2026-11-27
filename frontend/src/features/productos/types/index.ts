import type { Categoria } from '@/features/categorias/types'
export interface Producto {
  id: number
  categoria_id: number
  categoria: Categoria
  nombre: string
  descripcion: string | null
  precio_base: number
  imagen_url: string | null
  stock: number
  disponible: boolean
  activo: boolean
}
export type ProductoInput = Omit<Producto, 'id' | 'activo' | 'categoria'>
export type Stock = Pick<Producto, 'stock' | 'disponible'>
export interface Filtros {
  skip: number
  limit: number
  search?: string
  categoria_id?: number
  disponible?: boolean
}
