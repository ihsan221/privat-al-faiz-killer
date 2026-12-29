import { Fragment } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageSkeleton } from '../ui/Skeleton'
import { useAccount } from './account'

/** Halaman pribadi hanya terbuka setelah masuk; tujuan semula diingat. */
export function RequireAccount() {
  const { status, id } = useAccount()
  const { pathname, search } = useLocation()
  if (status === 'memuat') return <PageSkeleton />
  if (status === 'keluar') return <Navigate to={`/masuk?ke=${encodeURIComponent(pathname + search)}`} replace />
  return <Fragment key={id}><Outlet /></Fragment>
}
