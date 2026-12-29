import type { AuthError, SupabaseClient } from '@supabase/supabase-js'
import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email atau kata sandi salah.',
  email_not_confirmed: 'Email belum dikonfirmasi. Buka tautan yang dikirim ke kotak masukmu.',
  user_already_exists: 'Email ini sudah terdaftar. Silakan masuk.',
  weak_password: 'Kata sandi terlalu lemah. Pakai yang lebih panjang.',
  signup_disabled: 'Pendaftaran akun baru sedang ditutup.',
  over_email_send_rate_limit: 'Terlalu banyak email dikirim. Coba lagi satu jam lagi.',
}

const messageFor = (error: AuthError) =>
  MESSAGES[error.code ?? ''] ?? 'Tidak bisa terhubung ke server. Periksa koneksimu, lalu coba lagi.'

const inputClass = 'mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3'

export function LoginForm({ client }: { client: SupabaseClient }) {
  const [mode, setMode] = useState<'masuk' | 'daftar'>('masuk')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isLogin = mode === 'masuk'

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const credentials = { email: String(form.get('email')).trim(), password: String(form.get('password')) }
    setBusy(true)
    setError('')
    setNotice('')
    const { data, error: failure } = isLogin
      ? await client.auth.signInWithPassword(credentials)
      : await client.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin } })
    setBusy(false)
    if (failure) setError(messageFor(failure))
    else if (!data.session) {
      setNotice('Akun dibuat. Buka tautan konfirmasi di emailmu, lalu masuk di sini.')
      setMode('masuk')
    }
  }

  return (
    <>
      <h1 className="text-4xl font-bold">{isLogin ? 'Masuk' : 'Buat akun'}</h1>
      <p className="mt-1.5 text-slate-600">Progresmu tersimpan di akun dan bisa dibuka dari perangkat mana pun.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        <label className="block font-medium">
          Kata sandi
          <input
            name="password"
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            aria-describedby={isLogin ? undefined : 'syarat-sandi'}
            className={inputClass}
          />
          {!isLogin && <span id="syarat-sandi" className="mt-1 block text-sm font-normal text-slate-600">Minimal 8 karakter.</span>}
        </label>
        <div aria-live="polite">
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-rose-900">{error}</p>}
          {notice && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">{notice}</p>}
        </div>
        <Button type="submit" disabled={busy} className="!min-h-11 w-full">
          {isLogin ? (busy ? 'Sedang masuk' : 'Masuk') : busy ? 'Membuat akun' : 'Buat akun'}
        </Button>
      </form>
      <p className="mt-5 text-slate-600">
        {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
        <button
          type="button"
          onClick={() => {
            setMode(isLogin ? 'daftar' : 'masuk')
            setError('')
          }}
          className="font-semibold text-blue-700 underline underline-offset-4"
        >
          {isLogin ? 'Buat akun' : 'Masuk'}
        </button>
      </p>
    </>
  )
}
