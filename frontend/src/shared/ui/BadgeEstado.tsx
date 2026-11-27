import { etiqueta, type Estado } from '@/features/pedidos/types'
export function BadgeEstado({ estado }: { estado: Estado }) {
  return <span className={'badge ' + estado.toLowerCase()}>{etiqueta[estado]}</span>
}
