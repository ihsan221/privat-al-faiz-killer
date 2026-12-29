import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'ghost' | 'marked' | 'danger'

const base =
  'btn inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-[15px] font-bold disabled:cursor-not-allowed disabled:opacity-45'

const variants: Record<Variant, string> = {
  primary: 'btn-utama',
  secondary: '[--sisi:theme(colors.blue.300)] border border-blue-400 bg-white text-blue-950 hover:border-blue-700 hover:bg-blue-50',
  ghost: 'text-blue-800 hover:bg-blue-50',
  marked: '[--sisi:#c98f00] border border-sun-deep bg-sun text-blue-950 hover:bg-[#ffd75c]',
  danger: '[--sisi:theme(colors.rose.300)] border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100',
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }>(
  function Button({ variant = 'primary', className = '', ...props }, ref) {
    return <button ref={ref} type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />
  },
)

export function ButtonLink({ variant = 'primary', className = '', ...props }: LinkProps & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />
}
