import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Producto } from '@/features/productos/types'
interface Item {
  producto_id: number
  nombre: string
  precio_unitario: number
  cantidad: number
}
interface Carrito {
  items: Item[]
  agregar: (producto: Producto) => void
  quitar: (id: number) => void
  cambiarCantidad: (id: number, cantidad: number) => void
  vaciar: () => void
  total: () => number
}
export const useCartStore = create<Carrito>()(
  persist(
    (set, get) => ({
      items: [],
      agregar: (p) =>
        set(({ items }) => {
          const actual = items.find((i) => i.producto_id === p.id)
          if (!p.disponible || (actual?.cantidad ?? 0) >= p.stock) return { items }
          if (!actual)
            return {
              items: [
                ...items,
                {
                  producto_id: p.id,
                  nombre: p.nombre,
                  precio_unitario: p.precio_base,
                  cantidad: 1,
                },
              ],
            }
          return {
            items: items.map((i) =>
              i === actual ? { ...i, cantidad: i.cantidad + 1, precio_unitario: p.precio_base } : i,
            ),
          }
        }),
      quitar: (id) => set(({ items }) => ({ items: items.filter((i) => i.producto_id !== id) })),
      cambiarCantidad: (id, cantidad) => {
        if (Number.isSafeInteger(cantidad) && cantidad >= 1)
          set(({ items }) => ({
            items: items.map((i) => (i.producto_id === id ? { ...i, cantidad } : i)),
          }))
      },
      vaciar: () => set({ items: [] }),
      total: () => get().items.reduce((s, i) => s + i.precio_unitario * i.cantidad, 0),
    }),
    { name: 'tpi-foodstore-carrito', partialize: ({ items }) => ({ items }) },
  ),
)
