import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

interface Props {
  open: boolean
  answered: number
  doubtful: number
  empty: number
  onClose: () => void
  onConfirm: () => void
}

export function FinishDialog({ open, answered, doubtful, empty, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title="Selesaikan try out?">
      <dl className="mt-4 divide-y divide-slate-200">
        {([['Terjawab', answered], ['Masih ragu-ragu', doubtful], ['Belum dijawab', empty]] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between py-2">
            <dt className="text-slate-600">{k}</dt>
            <dd className="font-semibold">{v} soal</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-slate-600">
        {empty > 0
          ? `${empty} soal yang kosong bernilai 0. Jawaban salah tidak mengurangi nilai, jadi lebih baik tetap diisi.`
          : 'Setelah selesai, jawaban tidak bisa diubah lagi.'}
      </p>
      <div className="mt-5 flex justify-end gap-2.5">
        <Button variant="secondary" onClick={onClose}>Periksa lagi</Button>
        <Button onClick={onConfirm}>Selesaikan</Button>
      </div>
    </Dialog>
  )
}
