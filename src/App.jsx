import { useState, lazy, Suspense } from 'react'
import { AppProvider, useApp } from './contexts/AppContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Login from './modules/Login'

const Dashboard          = lazy(() => import('./modules/Dashboard'))
const Projeler           = lazy(() => import('./modules/Projeler'))
const Fizibilite         = lazy(() => import('./modules/Fizibilite'))
const MaliyetTakibi      = lazy(() => import('./modules/MaliyetTakibi'))
const SatisTahsilat      = lazy(() => import('./modules/SatisTahsilat'))
const NakitAkisi         = lazy(() => import('./modules/NakitAkisi'))
const Vergi              = lazy(() => import('./modules/Vergi'))
const Personel           = lazy(() => import('./modules/Personel'))
const Raporlar           = lazy(() => import('./modules/Raporlar'))
const Ayarlar            = lazy(() => import('./modules/Ayarlar'))
const KullaniciYonetimi  = lazy(() => import('./modules/KullaniciYonetimi'))
const Sunum              = lazy(() => import('./modules/Sunum'))
const YakindaGeliyor     = lazy(() => import('./modules/YakindaGeliyor'))

function IcerikAlani({ aktif }) {
  const { tema, TEMALAR } = useApp()
  const { yetkiVar } = useAuth()
  const t = TEMALAR[tema]

  const render = () => {
    if (aktif !== 'ayarlar' && aktif !== 'kullanicilar' && !yetkiVar(aktif)) {
      return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: t['--text-muted'], padding: 40 }}>
          <div style={{ fontSize: 48 }}>🔒</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'] }}>Erişim Yetkiniz Yok</div>
          <div style={{ fontSize: 14, color: t['--text-secondary'] }}>Bu modüle erişmek için yöneticinizle iletişime geçin.</div>
        </div>
      )
    }
    switch (aktif) {
      case 'dashboard':     return <Dashboard />
      case 'projeler':      return <Projeler />
      case 'fizibilite':    return <Fizibilite />
      case 'maliyet':       return <MaliyetTakibi />
      case 'satis':         return <SatisTahsilat />
      case 'nakit':         return <NakitAkisi />
      case 'vergi':         return <Vergi />
      case 'personel':      return <Personel />
      case 'raporlar':      return <Raporlar />
      case 'ayarlar':       return <Ayarlar />
      case 'kullanicilar':  return <KullaniciYonetimi />
      case 'sunum':         return <Sunum />
      default:              return <YakindaGeliyor modul={aktif} />
    }
  }

  return (
    <Suspense fallback={
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: t['--bg-page'], fontSize: 14, color: t['--text-muted'] }}>
        Yükleniyor…
      </div>
    }>
      {render()}
    </Suspense>
  )
}

function AppIci() {
  const [aktif, setAktif] = useState('dashboard')
  const { tema, TEMALAR, yukleniyor } = useApp()
  const t = TEMALAR[tema]

  if (yukleniyor) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100%', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>🏗</div>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>AlPROJECTS</div>
        <div style={{ fontSize: 13, color: '#94a3b8' }}>Veriler yükleniyor…</div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', width: '100%' }}>
      <Sidebar aktif={aktif} setAktif={setAktif} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: t['--bg-page'] }}>
        <TopBar aktif={aktif} setAktif={setAktif} />
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <IcerikAlani aktif={aktif} />
        </div>
      </div>
    </div>
  )
}

function AppGecis() {
  const { kullanici } = useAuth()
  if (!kullanici) return <Login />
  return (
    <AppProvider>
      <AppIci />
    </AppProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppGecis />
    </AuthProvider>
  )
}
