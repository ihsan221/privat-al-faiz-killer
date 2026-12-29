export function Explanation({ children }: { children: string }) {
  return (
    <div className="mt-4 rounded-xl bg-blue-50 p-5">
      <h3 className="text-lg font-bold">Pembahasan</h3>
      <p className="mt-1 max-w-prose leading-relaxed text-slate-700">{children}</p>
    </div>
  )
}
