import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { girisYap } = useAuth()
  const [form, setForm] = useState({ kullaniciAdi: '', sifre: '' })
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [sifreGoster, setSifreGoster] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.kullaniciAdi || !form.sifre) {
      setHata('Kullanıcı adı ve şifre gereklidir.')
      return
    }
    setHata('')
    setYukleniyor(true)
    const sonuc = await girisYap(form.kullaniciAdi, form.sifre)
    if (!sonuc.basari) {
      setHata(sonuc.hata)
      setYukleniyor(false)
    }
  }

  return (
    <div style={s.sayfa}>
      {/* Sol panel */}
      <div style={s.sol}>
        {/* Arka plan dekor */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 80, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />

        <div style={s.solIc}>
          <div style={s.logo}>
            <div style={{ ...s.logoIkon, background: '#f97316', padding: 7, boxShadow: '0 4px 16px rgba(249,115,22,0.5)' }}>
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
              <div style={s.logoAd}>AlPROJECTS</div>
              <div style={s.logoAlt}>Proje Yönetimi</div>
            </div>
          </div>

          <div style={s.slogan}>
            İnşaat projelerinizi<br />
            <span style={{ color: '#86efac' }}>akıllıca</span> yönetin.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 40 }}>
            {[
              { ikon: '🏗', baslik: 'Proje & Maliyet Takibi',   alt: 'Tüm harcamaları anlık izleyin' },
              { ikon: '🏠', baslik: 'Satış & Daire Yönetimi',   alt: 'Görsel bina planı ile satış takibi' },
              { ikon: '📊', baslik: 'Finansal Raporlar',         alt: 'Nakit akışı ve fizibilite analizi' },
            ].map((item, i) => (
              <div key={i} style={s.ozellik}>
                <div style={s.ozellikIkon}>{item.ikon}</div>
                <div>
                  <div style={s.ozellikBaslik}>{item.baslik}</div>
                  <div style={s.ozellikAlt}>{item.alt}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={s.solAlt}>v1.0 · AlPROJECTS</div>
      </div>

      {/* Sağ panel — form */}
      <div style={s.sag}>
        <div style={s.formKutu}>
          <div style={s.formBaslik}>Giriş Yap</div>
          <div style={s.formAlt}>Hesabınıza erişmek için bilgilerinizi girin</div>

          <form onSubmit={handleSubmit} style={{ marginTop: 28 }}>
            <div style={s.fg}>
              <label style={s.lbl}>Kullanıcı Adı</label>
              <div style={s.inputSarici}>
                <span style={s.inputIkon}>👤</span>
                <input
                  style={s.inp}
                  value={form.kullaniciAdi}
                  onChange={e => setForm({ ...form, kullaniciAdi: e.target.value })}
                  placeholder="kullanici_adi"
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div style={{ ...s.fg, marginTop: 16 }}>
              <label style={s.lbl}>Şifre</label>
              <div style={s.inputSarici}>
                <span style={s.inputIkon}>🔒</span>                <input
                  style={{ ...s.inp, paddingRight: 44 }}
                  type={sifreGoster ? 'text' : 'password'}
                  value={form.sifre}
                  onChange={e => setForm({ ...form, sifre: e.target.value })}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setSifreGoster(!sifreGoster)}
                  style={s.sifreBtn}
                >
                  {sifreGoster ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {hata && (
              <div style={s.hata}>
                ⚠ {hata}
              </div>
            )}

            <button
              type="submit"
              disabled={yukleniyor}
              style={{ ...s.girisBtn, opacity: yukleniyor ? 0.7 : 1 }}
            >
              {yukleniyor ? 'Giriş yapılıyor…' : 'Giriş Yap'}
            </button>
          </form>

          <div style={s.ipucu}>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>Demo: </span>
            <span style={{ fontSize: 11, color: '#64748b' }}>admin / admin123</span>
          </div>
        </div>
      </div>
    </div>
  )
}

const s = {
  sayfa:        { display: 'flex', height: '100vh', width: '100%', fontFamily: "'Inter', sans-serif" },

  // Sol panel
  sol:          { width: 420, background: 'linear-gradient(160deg,#0d2e1a 0%,#1a5c35 60%,#145228 100%)', display: 'flex', flexDirection: 'column', position: 'relative', flexShrink: 0, overflow: 'hidden' },
  solIc:        { flex: 1, padding: '48px 40px 32px' },
  logo:         { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 },
  logoIkon:     { width: 46, height: 46, borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logoAd:       { fontSize: 19, fontWeight: 800, color: '#fff', letterSpacing: '0.3px' },
  logoAlt:      { fontSize: 12, color: '#86efac', marginTop: 1, opacity: 0.85 },
  slogan:       { fontSize: 28, fontWeight: 700, color: '#fff', lineHeight: 1.4 },
  ozellik:      { display: 'flex', alignItems: 'flex-start', gap: 12 },
  ozellikIkon:  { fontSize: 18, width: 36, height: 36, background: 'rgba(255,255,255,0.10)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  ozellikBaslik:{ fontSize: 13, fontWeight: 600, color: '#fff' },
  ozellikAlt:   { fontSize: 11, color: '#86efac', marginTop: 2, opacity: 0.8 },
  solAlt:       { padding: '16px 40px', fontSize: 11, color: 'rgba(255,255,255,0.25)' },

  // Sağ panel
  sag:          { flex: 1, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  formKutu:     { width: '100%', maxWidth: 400, padding: '0 40px' },
  formBaslik:   { fontSize: 26, fontWeight: 800, color: '#1e293b' },
  formAlt:      { fontSize: 13, color: '#94a3b8', marginTop: 6 },

  // Form
  fg:           { display: 'flex', flexDirection: 'column', gap: 6 },
  lbl:          { fontSize: 13, fontWeight: 600, color: '#374151' },
  inputSarici:  { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIkon:    { position: 'absolute', left: 12, fontSize: 15, pointerEvents: 'none', userSelect: 'none' },
  inp:          { width: '100%', padding: '11px 12px 11px 40px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, background: '#fff', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s', color: '#1e293b' },
  sifreBtn:     { position: 'absolute', right: 10, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 4 },
  hata:         { marginTop: 14, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, color: '#dc2626' },
  girisBtn:     { marginTop: 24, width: '100%', padding: '13px', background: '#f97316', color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'background 0.15s', boxSizing: 'border-box' },
  ipucu:        { marginTop: 20, textAlign: 'center', background: '#f1f5f9', borderRadius: 8, padding: '8px 12px' },
}
