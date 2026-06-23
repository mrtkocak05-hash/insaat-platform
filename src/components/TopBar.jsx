import { useState, useRef, useEffect } from 'react'
import { useApp } from '../contexts/AppContext'
import { useAuth } from '../contexts/AuthContext'
import { ROL_TANIMLARI } from '../store/roller'

const MODUL_ADLARI = {
  dashboard: 'Dashboard', projeler: 'Projeler', fizibilite: 'Fizibilite',
  maliyet: 'Maliyet Takibi', satis: 'Satış & Tahsilat', nakit: 'Nakit Akışı',
  vergi: 'Vergi', personel: 'Personel', raporlar: 'Raporlar',
  ayarlar: 'Ayarlar', kullanicilar: 'Kullanıcı Yönetimi',
}

export default function TopBar({ aktif, setAktif }) {
  const { veri, aktifProjeId, setAktifProje, aktifProje, tema, TEMALAR } = useApp()
  const { kullanici, cikisYap, yoneticiMi } = useAuth()
  const t = TEMALAR[tema]
  const rol = kullanici ? ROL_TANIMLARI[kullanici.rol] : null
  const [menuAcik, setMenuAcik] = useState(false)
  const menuRef = useRef(null)

  // Dışarı tıklanınca menüyü kapat
  useEffect(() => {
    function handler(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuAcik(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function git(modul) {
    setAktif(modul)
    setMenuAcik(false)
  }

  return (
    <div style={{ ...s.bar, background: t['--sb-bg'], borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Sol: Modül adı */}
      <div style={{ ...s.modul, color: '#fff' }}>
        {MODUL_ADLARI[aktif] || aktif}
      </div>

      {/* Orta: Proje seçici */}
      <div style={s.ortaGrup}>
        <label style={{ ...s.seciciLabel, color: t['--sb-text'] }}>Aktif Proje:</label>
        <select
          value={aktifProjeId || ''}
          onChange={e => setAktifProje(e.target.value)}
          style={{ ...s.secici, borderColor: 'rgba(255,255,255,0.15)', color: '#fff', background: 'rgba(255,255,255,0.08)' }}
        >
          <option value="hepsi" style={{ background: '#1e3a5f' }}>Tüm Projeler (Konsolide)</option>
          {veri.projeler.map(p => (
            <option key={p.id} value={p.id} style={{ background: '#1e3a5f' }}>{p.ad}</option>
          ))}
        </select>

        {aktifProje && aktifProjeId !== 'hepsi' && (
          <span style={{
            ...s.badge,
            background: aktifProje.durum === 'aktif' ? 'rgba(22,163,74,0.3)' : 'rgba(255,255,255,0.1)',
            color: aktifProje.durum === 'aktif' ? '#86efac' : 'rgba(255,255,255,0.6)',
          }}>
            {aktifProje.durum === 'aktif' ? 'Aktif' : 'Tamamlandı'}
          </span>
        )}
      </div>

      {/* Sağ: Tarih + kullanıcı dropdown */}
      <div style={s.sagGrup}>
        <span style={{ ...s.tarih, color: t['--sb-text'] }}>
          {new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
        </span>

        {kullanici && (
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuAcik(!menuAcik)}
              style={{ ...s.kullaniciBtn, background: menuAcik ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)', borderColor: 'rgba(255,255,255,0.15)' }}
            >
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: rol?.renk || t['--accent'], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>
                {rol?.ikon || '👤'}
              </div>
              <div style={{ lineHeight: 1.3, textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>{kullanici.ad}</div>
                <div style={{ fontSize: 10, color: t['--sb-text'] }}>{rol?.label || kullanici.rol}</div>
              </div>
              <span style={{ fontSize: 10, color: t['--sb-text'], marginLeft: 2 }}>{menuAcik ? '▲' : '▼'}</span>
            </button>

            {/* Dropdown */}
            {menuAcik && (
              <div style={{ ...s.dropdown, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
                {/* Kullanıcı başlığı */}
                <div style={{ padding: '10px 14px 8px', borderBottom: `1px solid ${t['--border']}` }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: t['--text-primary'] }}>{kullanici.ad}</div>
                  <div style={{ fontSize: 11, color: t['--text-muted'], marginTop: 1 }}>{kullanici.kullaniciAdi} · {rol?.label}</div>
                </div>

                {/* Menü öğeleri */}
                <div style={{ padding: '6px 0' }}>
                  <DropdownItem ikon="⚙️" label="Ayarlar" onClick={() => git('ayarlar')} t={t} />
                  {yoneticiMi() && (
                    <DropdownItem ikon="👥" label="Kullanıcı Yönetimi" onClick={() => git('kullanicilar')} t={t} />
                  )}
                </div>

                <div style={{ borderTop: `1px solid ${t['--border']}`, padding: '6px 0' }}>
                  <DropdownItem ikon="🚪" label="Çıkış Yap" onClick={cikisYap} t={t} tehlikeli />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function DropdownItem({ ikon, label, onClick, t, tehlikeli }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '8px 14px', border: 'none',
        background: hover ? t['--bg-page'] : 'transparent',
        cursor: 'pointer', fontSize: 13,
        color: tehlikeli ? '#dc2626' : t['--text-primary'],
        fontWeight: 500, textAlign: 'left',
      }}
    >
      <span style={{ fontSize: 15 }}>{ikon}</span>
      {label}
    </button>
  )
}

const s = {
  bar:         { display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', height: 56, flexShrink: 0 },
  modul:       { fontSize: 16, fontWeight: 700, minWidth: 160 },
  ortaGrup:    { flex: 1, display: 'flex', alignItems: 'center', gap: 10 },
  seciciLabel: { fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' },
  secici:      { padding: '6px 12px', borderRadius: 8, border: '1px solid', background: '#f8fafc', fontSize: 13, fontWeight: 500, outline: 'none', cursor: 'pointer', maxWidth: 280 },
  badge:       { fontSize: 11, fontWeight: 600, padding: '2px 10px', borderRadius: 20 },
  sagGrup:     { display: 'flex', alignItems: 'center', gap: 14 },
  tarih:       { fontSize: 12 },
  kullaniciBtn:{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px', borderRadius: 8, border: '1px solid', cursor: 'pointer', transition: 'background 0.15s' },
  dropdown:    { position: 'absolute', top: 'calc(100% + 6px)', right: 0, width: 220, borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 500 },
}
