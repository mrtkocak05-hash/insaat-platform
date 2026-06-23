import { useApp } from '../contexts/AppContext'
import { useAuth } from '../contexts/AuthContext'
import { ROL_TANIMLARI } from '../store/roller'

const MENU = [
  { id: 'dashboard',    ikon: '📊', label: 'Dashboard' },
  { id: 'projeler',     ikon: '📁', label: 'Projeler' },
  { id: 'fizibilite',   ikon: '📐', label: 'Fizibilite' },
  { id: 'maliyet',      ikon: '💰', label: 'Maliyet Takibi' },
  { id: 'satis',        ikon: '🏠', label: 'Satış & Tahsilat' },
  { id: 'nakit',        ikon: '💵', label: 'Nakit Akışı' },
  { id: 'vergi',        ikon: '📋', label: 'Vergi' },
  { id: 'personel',     ikon: '👷', label: 'Personel' },
  { id: 'raporlar',     ikon: '📈', label: 'Raporlar' },
  { id: 'sunum',        ikon: '🎬', label: 'Sunum' },
]

const ALT_MENU = [
  { id: 'kullanicilar', ikon: '👥', label: 'Kullanıcı Yönetimi', sadecYonetici: true },
  { id: 'ayarlar',      ikon: '⚙️',  label: 'Ayarlar' },
]

export default function Sidebar({ aktif, setAktif }) {
  const { tema, TEMALAR } = useApp()
  const { yetkiVar, yoneticiMi } = useAuth()
  const t = TEMALAR[tema]

  const gorunurMenu = MENU.filter(item => yetkiVar(item.id))

  return (
    <div style={{ ...s.sidebar, background: t['--sb-bg'] }}>
      {/* Logo — tıklanınca dashboard'a git */}
      <button
        onClick={() => setAktif('dashboard')}
        style={s.logoBtn}
      >
        <div style={{ ...s.logoIkon, background: '#f97316', padding: 7, boxShadow: '0 3px 12px rgba(249,115,22,0.4)' }}>
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
            <rect x="4" y="14" width="24" height="16" rx="1.5" fill="white" opacity="0.95"/>
            <polygon points="2,14 16,3 30,14" fill="white" opacity="0.85"/>
            <rect x="7" y="17" width="5" height="4" rx="0.8" fill="#f97316" opacity="0.6"/>
            <rect x="14" y="17" width="5" height="4" rx="0.8" fill="#f97316" opacity="0.6"/>
            <rect x="21" y="17" width="4" height="4" rx="0.8" fill="#f97316" opacity="0.6"/>
            <rect x="7" y="24" width="5" height="4" rx="0.8" fill="#f97316" opacity="0.6"/>
            <rect x="21" y="24" width="4" height="4" rx="0.8" fill="#f97316" opacity="0.6"/>
            <rect x="13" y="23" width="6" height="7" rx="0.8" fill="#f97316" opacity="0.7"/>
          </svg>
        </div>
        <div>
          <div style={{ ...s.logoAd, color: '#fff' }}>AlPROJECTS</div>
          <div style={{ ...s.logoAlt, color: t['--sb-text'] }}>Proje Yönetimi</div>
        </div>
      </button>

      {/* Menü */}
      <nav style={s.nav}>
        {gorunurMenu.map(item => {
          const aktifMi = aktif === item.id
          return (
            <button
              key={item.id}
              onClick={() => setAktif(item.id)}
              style={{
                ...s.item,
                background: aktifMi ? t['--sb-aktif-bg'] : 'transparent',
                borderLeft: aktifMi ? `3px solid ${t['--sb-aktif-border']}` : '3px solid transparent',
                color: aktifMi ? t['--sb-text-aktif'] : t['--sb-text'],
              }}
              onMouseEnter={e => { if (!aktifMi) e.currentTarget.style.background = t['--sb-hover'] }}
              onMouseLeave={e => { if (!aktifMi) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={s.itemIkon}>{item.ikon}</span>
              <span style={s.itemLabel}>{item.label}</span>
            </button>
          )
        })}

        {/* Ayırıcı */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '8px 12px' }} />

        {ALT_MENU.filter(item => !item.sadecYonetici || yoneticiMi()).map(item => {
          const aktifMi = aktif === item.id
          return (
            <button
              key={item.id}
              onClick={() => setAktif(item.id)}
              style={{
                ...s.item,
                background: aktifMi ? t['--sb-aktif-bg'] : 'transparent',
                borderLeft: aktifMi ? `3px solid ${t['--sb-aktif-border']}` : '3px solid transparent',
                color: aktifMi ? t['--sb-text-aktif'] : t['--sb-text'],
              }}
              onMouseEnter={e => { if (!aktifMi) e.currentTarget.style.background = t['--sb-hover'] }}
              onMouseLeave={e => { if (!aktifMi) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={s.itemIkon}>{item.ikon}</span>
              <span style={s.itemLabel}>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Alt: imza */}
      <div style={{ ...s.alt, borderTop: '1px solid rgba(255,255,255,0.08)', padding: '12px 16px' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Murat KOÇAK</div>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 3, lineHeight: 1.6 }}>
          CPA · CFO · İç Denetçi
        </div>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', marginTop: 4 }}>v1.0 · AlPROJECTS</div>
      </div>
    </div>
  )
}

const s = {
  sidebar:  { width: 220, minWidth: 220, height: '100vh', display: 'flex', flexDirection: 'column', userSelect: 'none' },
  logoBtn:  { display: 'flex', alignItems: 'center', gap: 10, padding: '18px 16px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', width: '100%', textAlign: 'left', transition: 'background 0.15s' },
  logoIkon: { width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 },
  logoAd:   { fontSize: 15, fontWeight: 700, lineHeight: 1.2 },
  logoAlt:  { fontSize: 11, marginTop: 1 },
  nav:      { flex: 1, padding: '8px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' },
  item:     { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8, border: 'none', textAlign: 'left', width: '100%', fontSize: 13, fontWeight: 500, transition: 'background 0.15s', cursor: 'pointer' },
  itemIkon: { fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 },
  itemLabel:{ flex: 1 },
  alt:      { flexShrink: 0 },
}
