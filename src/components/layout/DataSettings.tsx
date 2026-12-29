import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { repository } from '../../services'
import { supabase } from '../../services/supabase/client'
import { useAccount } from '../auth/account'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

/** Tindakan yang mengganti atau menutup data, dipisah dari alur belajar. */
export function DataSettings() {
  const { name, leave } = useAccount()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const close = () => {
    setOpen(false)
    setConfirming(false)
  }
  const reset = async () => {
    await repository.resetToSeed?.()
    window.location.assign('/progres')
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Akun ${name}`}
        title="Akun dan data"
        onClick={() => setOpen(true)}
        className="grid h-11 w-11 place-items-center"
      >
        <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-pencil font-semibold uppercase text-white">{name.charAt(0)}</span>
      </button>
      <Dialog open={open} onClose={close} title={confirming ? 'Ganti progres dengan data contoh?' : `Masuk sebagai ${name}`}>
        {confirming ? (
          <>
            <p className="mt-2 text-slate-600">
              Semua hasil try out, sesi berjalan, jawaban drill, dan soal yang kamu tandai di browser ini akan hilang. Ini tidak bisa dibatalkan.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="secondary" onClick={() => setConfirming(false)}>Batal</Button>
              <Button variant="danger" onClick={() => void reset()}>Ganti progres</Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-slate-600">
              {supabase ? 'Progresmu tersimpan di akun.' : 'Progresmu tersimpan di browser ini saja dan tidak ikut ke perangkat lain.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-between gap-2.5">
              {repository.resetToSeed && (
                <Button variant="secondary" onClick={() => setConfirming(true)}>Kembalikan data contoh</Button>
              )}
              <Button variant="secondary" onClick={() => void leave().then(() => navigate('/'))}>Keluar</Button>
              <Button onClick={close}>Tutup</Button>
            </div>
          </>
        )}
      </Dialog>
    </>
  )
}
