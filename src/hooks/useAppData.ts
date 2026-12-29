import { repository } from '../services'
import { useAsync } from './useAsync'

/** Katalog dan data pengguna, dipakai hampir semua halaman. */
export function useAppData() {
  return useAsync(async () => {
    const [catalog, user] = await Promise.all([repository.getCatalog(), repository.getUserData()])
    return { catalog, user }
  }, 'app-data')
}
