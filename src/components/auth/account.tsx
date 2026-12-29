import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../../services/supabase/client'

const NAME_KEY = 'ruang-skd:nama'

interface Account {
  status: 'memuat' | 'keluar' | 'masuk'
  /** Berbeda untuk tiap akun, supaya data halaman dimuat ulang saat akun berganti. */
  id: string
  name: string
  /** Hanya dipakai tanpa Supabase: cukup nama, disimpan di browser ini. */
  enter: (name: string) => void
  leave: () => Promise<void>
}

const AccountContext = createContext<Account | null>(null)

const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

const writeName = (name: string) => {
  try {
    if (name) localStorage.setItem(NAME_KEY, name)
    else localStorage.removeItem(NAME_KEY)
  } catch {
    // Penyimpanan diblokir: nama tetap berlaku selama tab ini terbuka.
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [person, setPerson] = useState<{ id: string; name: string } | null | undefined>(() => {
    if (supabase) return undefined
    const name = readName()
    return name ? { id: 'lokal', name } : null
  })

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      // Token diperbarui berkala; abaikan jika orangnya sama supaya CAT tidak termuat ulang.
      setPerson((prev) => (prev && prev.id === user?.id ? prev : user ? { id: user.id, name: user.email?.split('@')[0] ?? 'Peserta' } : null))
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value = useMemo<Account>(() => ({
    status: person === undefined ? 'memuat' : person ? 'masuk' : 'keluar',
    id: person?.id ?? '',
    name: person?.name ?? '',
    enter: (name) => {
      writeName(name)
      setPerson({ id: 'lokal', name })
    },
    leave: async () => {
      if (supabase) await supabase.auth.signOut({ scope: 'local' })
      else writeName('')
      setPerson(null)
    },
  }), [person])

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount() {
  const account = useContext(AccountContext)
  if (!account) throw new Error('useAccount harus dipakai di dalam AccountProvider')
  return account
}
