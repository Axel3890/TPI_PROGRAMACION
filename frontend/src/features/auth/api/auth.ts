import { api } from '@/shared/api/axiosInstance'
import type { Usuario, Registro } from '../types'
export async function entrar(username: string, password: string) {
  await api.post('/auth/token', new URLSearchParams({ username, password }))
}
export async function perfil() {
  return (await api.get<Usuario>('/auth/me')).data
}
export async function registrar(datos: Registro) {
  return (await api.post<Usuario>('/auth/register', datos)).data
}
export async function salir() {
  await api.post('/auth/logout')
}
