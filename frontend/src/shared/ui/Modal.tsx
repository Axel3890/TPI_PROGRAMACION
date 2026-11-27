import { useEffect, useRef, type ReactNode } from 'react'
export function Modal({
  titulo,
  cerrar,
  ocupado,
  children,
}: {
  titulo: string
  cerrar: () => void
  ocupado?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="titulo-modal"
      onCancel={(e) => {
        e.preventDefault()
        if (!ocupado) cerrar()
      }}
    >
      <div className="heading">
        <h2 id="titulo-modal">{titulo}</h2>
        <button disabled={ocupado} aria-label="Cerrar" onClick={cerrar}>
          Cerrar
        </button>
      </div>
      {children}
    </dialog>
  )
}
