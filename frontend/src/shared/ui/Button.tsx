import type { ButtonHTMLAttributes } from 'react'
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { principal?: boolean }
export function Button({ principal, className = '', type = 'button', ...props }: Props) {
  return (
    <button
      {...props}
      type={type}
      className={[principal ? 'primary' : '', className].filter(Boolean).join(' ')}
    />
  )
}
