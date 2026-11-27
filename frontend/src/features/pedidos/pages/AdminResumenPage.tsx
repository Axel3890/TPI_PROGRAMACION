import { useResumenPedidos } from '../hooks/usePedidos'
import { Skeleton, EstadoError } from '@/shared/components/Estados'
import { precio } from '@/shared/ui/precio'
export function AdminResumenPage() {
  const resumen = useResumenPedidos()
  const d = resumen.data
  return (
    <section>
      <h1>Resumen del negocio</h1>
      <EstadoError error={resumen.error} />
      {resumen.isPending && <Skeleton />}
      {d && (
        <dl className="metrics">
          {[
            ['Pedidos de hoy', d.pedidos_hoy],
            ['Ingresos por entregas', precio(d.ingresos_entregados)],
            ['Pendientes', d.pendientes],
            ['En preparación', d.en_preparacion],
            ['Entregados', d.entregados],
            ['Cancelados', d.cancelados],
          ].map(([k, v]) => (
            <div className="box" key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
