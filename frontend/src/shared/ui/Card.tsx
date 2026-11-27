import type { ReactNode } from 'react'
export function Card({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <aside className="box">
      <h2>{titulo}</h2>
      {children}
    </aside>
  )
}
