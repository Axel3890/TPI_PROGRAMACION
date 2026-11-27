import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { entrar, perfil, salir } from '@/features/auth/api/auth'
import type { Usuario } from '@/features/auth/types'
import { queryClient } from '@/shared/api/queryClient'
interface Sesion {
  usuario: Usuario | null
  cargando: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
  limpiar: () => void
}
export const useAuthStore = create<Sesion>()(
  persist(
    (set, get) => ({
      usuario: null,
      cargando: true,
      limpiar: () => {
        set({ usuario: null, cargando: false })
        queryClient.removeQueries({
          predicate: (q) => ['pedidos', 'usuarios', 'resumen'].includes(String(q.queryKey[0])),
        })
      },
      login: async (username, password) => {
        await entrar(username, password)
        set({ usuario: await perfil(), cargando: false })
      },
      logout: async () => {
        await salir()
        get().limpiar()
      },
      checkSession: async () => {
        try {
          set({ usuario: await perfil() })
        } catch {
          get().limpiar()
        } finally {
          set({ cargando: false })
        }
      },
    }),
    { name: 'tpi-foodstore-sesion', partialize: ({ usuario }) => ({ usuario }) },
  ),
)
