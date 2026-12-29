import { useCallback, useEffect, useState } from 'react'

type State<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T }

/** Memuat data dan mengabaikan hasil lama saat `key` berubah atau komponen dilepas. */
export function useAsync<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    load().then(
      (data) => active && setState({ status: 'ready', data }),
      () => active && setState({ status: 'error' }),
    )
    return () => {
      active = false
    }
    // `load` sengaja tidak dilacak; identitas data ditentukan oleh `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { state, reload }
}
