import { useEffect, useRef, type ReactNode } from 'react'

/** Memakai <dialog> bawaan browser: fokus terkunci dan Esc sudah ditangani. */
export function Dialog({
  open, onClose, title, children, placement = 'center',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  placement?: 'center' | 'bottom'
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={
        placement === 'bottom'
          ? 'mx-0 mb-0 mt-auto max-h-[80vh] w-full max-w-none rounded-t-3xl border-t-2 border-blue-500 p-0 text-slate-900'
          : 'w-[calc(100%-2rem)] max-w-md rounded-3xl p-0 text-slate-900 border-2 border-blue-500'
      }
    >
      <div className="p-5 sm:p-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
