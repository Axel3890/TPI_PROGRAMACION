import { Input } from './Input'
import { Button } from './Button'
import { useForm } from '@tanstack/react-form'
import { EstadoError } from '@/shared/components/Estados'
export interface Campo<K extends string> {
  name: K
  label: string
  tipo?: 'email' | 'password' | 'number' | 'select' | 'textarea' | 'url'
  opciones?: { value: string; label: string }[]
  requerido?: boolean
  min?: number
  max?: number
  step?: string
  autoComplete?: string
}
interface Props<K extends string> {
  inicial: Record<K, string>
  campos: Campo<K>[]
  enviar: (datos: Record<K, string>) => Promise<unknown>
  boton: string
  error?: Error | null
  ocupado?: boolean
}
export function Formulario<K extends string>({
  inicial,
  campos,
  enviar,
  boton,
  error,
  ocupado,
}: Props<K>) {
  const form = useForm({
    defaultValues: { valores: inicial },
    onSubmit: async ({ value }) => {
      try {
        await enviar(value.valores)
      } catch {
      }
    },
  })
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        void form.handleSubmit()
      }}
    >
      <fieldset disabled={ocupado}>
        <form.Field
          name="valores"
          validators={{
            onSubmit: ({ value }) => {
              const datos = value as Record<K, string>
              for (const c of campos) {
                const dato = c.tipo === 'password' ? datos[c.name] : datos[c.name].trim()
                if (c.requerido && !dato) return 'Completá el campo ' + c.label + '.'
                if (c.tipo !== 'number' && c.min && dato.length < c.min)
                  return c.label + ': ingresá al menos ' + c.min + ' caracteres.'
              }
              return undefined
            },
          }}
        >
          {(field) => (
            <>
              {campos.map((c) => {
                const props = {
                  name: c.name,
                  value: (field.state.value as Record<K, string>)[c.name],
                  required: c.requerido,
                  onBlur: field.handleBlur,
                  onChange: (
                    e: React.ChangeEvent<
                      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
                    >,
                  ) => field.handleChange({ ...field.state.value, [c.name]: e.target.value }),
                }
                return (
                  <label key={c.name}>
                    {c.label}
                    {c.tipo === 'select' ? (
                      <select {...props}>
                        {c.opciones?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : c.tipo === 'textarea' ? (
                      <textarea {...props} minLength={c.min} maxLength={c.max} rows={3} />
                    ) : (
                      <Input
                        {...props}
                        type={c.tipo ?? 'text'}
                        min={c.tipo === 'number' ? c.min : undefined}
                        max={c.tipo === 'number' ? c.max : undefined}
                        step={c.step}
                        autoComplete={c.autoComplete}
                        minLength={c.tipo !== 'number' ? c.min : undefined}
                        maxLength={c.tipo !== 'number' ? c.max : undefined}
                      />
                    )}
                  </label>
                )
              })}
              {field.state.meta.errors.map((msg) => (
                <p key={msg} role="alert" className="error">
                  {msg}
                </p>
              ))}
            </>
          )}
        </form.Field>
      </fieldset>
      <EstadoError error={error ?? null} />
      <Button type="submit" principal disabled={ocupado}>
        {ocupado ? 'Guardando…' : boton}
      </Button>
    </form>
  )
}
