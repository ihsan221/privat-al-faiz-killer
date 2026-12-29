import { useState } from 'react'
import { supabase } from '../../services/supabase/client'
import { dismissLocalProgress, importLocalProgress, readLocalProgress } from '../../services/supabase/importLocal'
import { Button } from '../ui/Button'

/** Tawaran memindahkan progres lama dari browser ke akun. */
export function ImportBanner({ onImported }: { onImported: () => void }) {
  const [progress, setProgress] = useState(() => (supabase ? readLocalProgress() : null))
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  if (!supabase || !progress) return null
  const client = supabase

  const run = async () => {
    setState('busy')
    try {
      await importLocalProgress(client)
      setProgress(null)
      onImported()
    } catch {
      setState('failed')
    }
  }

  return (
    <section className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-semibold">Pindahkan progres dari browser ini?</h2>
        <p className="mt-0.5 text-slate-600">
          {state === 'failed'
            ? 'Belum berhasil dipindahkan. Data di browser masih utuh, silakan coba lagi.'
            : `Ada ${progress.attempts.length} hasil try out, ${progress.drillLogs.length} jawaban drill, dan ${progress.bookmarks.length} tanda soal.`}
        </p>
      </div>
      <div className="flex shrink-0 gap-2.5">
        <Button disabled={state === 'busy'} onClick={() => void run()}>Pindahkan</Button>
        <Button
          variant="secondary"
          disabled={state === 'busy'}
          onClick={() => {
            dismissLocalProgress()
            setProgress(null)
          }}
        >
          Lewati
        </Button>
      </div>
    </section>
  )
}
