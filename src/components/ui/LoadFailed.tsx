import { Button } from './Button'
import { Message } from './Message'

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Message title="Data gagal dimuat" action={<Button onClick={onRetry}>Muat ulang</Button>}>
        Progresmu tetap tersimpan di browser ini.
      </Message>
    </div>
  )
}
