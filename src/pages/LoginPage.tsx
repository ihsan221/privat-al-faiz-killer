import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAccount } from '../components/auth/account'
import { LoginForm } from '../components/auth/LoginForm'
import { Participant } from '../components/home/Participant'
import { Button } from '../components/ui/Button'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { supabase } from '../services/supabase/client'

/** Hanya alamat di dalam aplikasi ini yang boleh dituju. */
const safeTarget = (to: string | null) => (to && /^\/(?![/\\])/.test(to) ? to : '/progres')

function NameForm({ onEnter }: { onEnter: (name: string) => void }) {
  const [error, setError] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get('nama')).trim()
    if (name) onEnter(name)
    else setError('Isi namamu dulu.')
  }
  return (
    <>
      <h1 className="text-4xl font-bold">Masuk ke ruanganmu</h1>
      <p className="mt-2 text-lg text-slate-700">Dashboard, skor, dan soal yang kamu tandai ada di dalam.</p>
      <form onSubmit={submit} noValidate className="mt-7">
        <label htmlFor="nama" className="font-semibold">Nama panggilan</label>
        <input
          id="nama"
          name="nama"
          maxLength={24}
          autoComplete="given-name"
          autoFocus
          aria-invalid={!!error}
          aria-describedby={error ? 'galat-nama' : 'info-nama'}
          className="field mt-1.5 !h-12 w-full px-3.5 !text-lg"
        />
        {error && <p id="galat-nama" role="alert" className="mt-1.5 font-medium text-rose-800">{error}</p>}
        <Button type="submit" className="mt-4 w-full !py-3 !text-base">Masuk ke dashboard</Button>
      </form>
      <p id="info-nama" className="mt-4 text-sm text-slate-600">
        Tidak perlu kata sandi. Nama dan progresmu hanya tersimpan di browser ini, jadi jangan dipakai di komputer umum.
      </p>
    </>
  )
}

export default function LoginPage() {
  useDocumentTitle('Masuk')
  const { status, enter } = useAccount()
  const [params] = useSearchParams()
  if (status === 'masuk') return <Navigate to={safeTarget(params.get('ke'))} replace />

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_46%]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Link to="/" className="flex min-h-11 items-center gap-2.5 self-start text-xl font-bold">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          Ruang SKD
        </Link>
        <main className="m-auto w-full max-w-md py-10">
          {supabase ? <LoginForm client={supabase} /> : <NameForm onEnter={enter} />}
        </main>
      </div>
      <div aria-hidden className="relative hidden overflow-hidden bg-sun lg:block">
        <div className="absolute inset-x-0 bottom-0 h-[38%] border-t-8 border-blue-950 bg-blue-300" />
        <svg viewBox="0 0 700 900" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-full w-full">
          <Participant x={190} y={560} scale={1.35} hair="hijab" skin="#c98d63" desk />
          <Participant x={530} y={560} scale={1.35} hair="ikal" skin="#a86f49" desk />
          <Participant x={360} y={730} scale={1.75} hair="kosong" desk />
        </svg>
      </div>
    </div>
  )
}
