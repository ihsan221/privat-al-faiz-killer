import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AccountProvider } from './components/auth/account'
import { RequireAccount } from './components/auth/RequireAccount'
import { AppShell } from './components/layout/AppShell'
import { PageSkeleton } from './components/ui/Skeleton'
import { NotFoundPage } from './pages/NotFoundPage'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const QuestionBankPage = lazy(() => import('./pages/QuestionBankPage'))
const PackagesPage = lazy(() => import('./pages/PackagesPage'))
const TryoutPage = lazy(() => import('./pages/TryoutPage'))
const DrillPage = lazy(() => import('./pages/DrillPage'))
const ResultsPage = lazy(() => import('./pages/ResultsPage'))
const ResultPage = lazy(() => import('./pages/ResultPage'))

/** Tautan lama bank soal dialihkan ke halamannya sendiri. */
function PackagesRoute() {
  const params = new URLSearchParams(useLocation().search)
  if (params.get('tampilan') !== 'soal') return <PackagesPage />
  params.delete('tampilan')
  return <Navigate to={`/soal?${params}`} replace />
}

export default function App() {
  return (
    <AccountProvider>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/masuk" element={<LoginPage />} />
          <Route element={<RequireAccount />}>
            <Route element={<AppShell />}>
              <Route path="/packages" element={<PackagesRoute />} />
              <Route path="/soal" element={<QuestionBankPage />} />
              <Route path="/progres" element={<DashboardPage />} />
              <Route path="/drill" element={<DrillPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/results/:id" element={<ResultPage />} />
            </Route>
            {/* CAT memakai layar penuh tanpa navigasi utama. */}
            <Route path="/tryout/:id" element={<TryoutPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AccountProvider>
  )
}
