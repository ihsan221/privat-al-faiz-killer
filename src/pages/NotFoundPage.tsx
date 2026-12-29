import { ButtonLink } from '../components/ui/Button'
import { Message } from '../components/ui/Message'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Halaman tidak ditemukan')
  return (
    <div className="wrap py-10">
      <Message as="h1" title="Halaman tidak ditemukan" action={<ButtonLink to="/">Ke Beranda</ButtonLink>}>
        Alamatnya mungkin salah atau datanya sudah dihapus.
      </Message>
    </div>
  )
}
