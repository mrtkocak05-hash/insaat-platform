import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { useAuth } from '../contexts/AuthContext'
import { idUret } from '../store/veri'
import { ROL_TANIMLARI, ROL_LISTESI } from '../store/roller'

const BOSLUK = { ad: '', kullaniciAdi: '', sifre: '', rol: 'izleyici', aktif: true }

const MODUL_ADLARI = {
  dashboard: 'Dashboard', projeler: 'Projeler', fizibilite: 'Fizibilite',
  maliyet: 'Maliyet Takibi', satis: 'Satış & Tahsilat', nakit: 'Nakit Akışı',
  vergi: 'Vergi', personel: 'Personel', raporlar: 'Raporlar',
  ayarlar: 'Ayarlar', kullanicilar: 'Kullanıcı Yönetimi',
}

export default function KullaniciYonetimi() {
  const { veri, veriGuncelle, tema, TEMALAR } = useApp()
  const { kullanici: mevcutKullanici } = useAuth()
  const t = TEMALAR[tema]
  const [sekme, setSekme] = useState('kullanicilar')
  const [form, setForm] = useState(null)
  const [sifreGoster, setSifreGoster] = useState(false)
  const [aramaMetni, setAramaMetni] = useState('')

  const kullanicilar = veri.kullanicilar || []
  const filtreli = aramaMetni
    ? kullanicilar.filter(k => k.ad.toLowerCase().includes(aramaMetni.toLowerCase()) || k.kullaniciAdi.toLowerCase().includes(aramaMetni.toLowerCase()))
    : kullanicilar

  function kaydet() {
    if (!form.ad || !form.kullaniciAdi || (!form.id && !form.sifre)) return alert('Ad, kullanıcı adı ve şifre zorunludur.')
    const cakisma = kullanicilar.find(k => k.kullaniciAdi === form.kullaniciAdi && k.id !== form.id)
    if (cakisma) return alert('Bu kullanıcı adı zaten kullanılıyor.')
    const kayit = { ...form, id: form.id || idUret(), olusturma: form.olusturma || new Date().toISOString().slice(0, 10) }
    if (!kayit.sifre && form.id) {
      // Şifre girilmediyse mevcut şifreyi koru
      const eski = kullanicilar.find(k => k.id === form.id)
      kayit.sifre = eski?.sifre || ''
    }
    const yeni = form.id
      ? kullanicilar.map(k => k.id === form.id ? kayit : k)
      : [...kullanicilar, kayit]
    veriGuncelle({ ...veri, kullanicilar: yeni })
    setForm(null)
  }

  function sil(id) {
    if (id === mevcutKullanici?.id) return alert('Kendi hesabınızı silemezsiniz.')
    if (!confirm('Bu kullanıcı silinsin mi?')) return
    veriGuncelle({ ...veri, kullanicilar: kullanicilar.filter(k => k.id !== id) })
  }

  function durumDegistir(id) {
    if (id === mevcutKullanici?.id) return alert('Kendi hesabınızı pasife alamazsınız.')
    const yeni = kullanicilar.map(k => k.id === id ? { ...k, aktif: !k.aktif } : k)
    veriGuncelle({ ...veri, kullanicilar: yeni })
  }

  const rolSayilari = {}
  kullanicilar.forEach(k => { rolSayilari[k.rol] = (rolSayilari[k.rol] || 0) + 1 })

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* Başlık */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, padding: '14px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 22 }}>👥</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: t['--text-primary'] }}>Kullanıcı Yönetimi</div>
            <div style={{ fontSize: 12, color: t['--text-muted'] }}>Kullanıcıları ve yetkilendirmeleri yönetin</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input
            style={{ ...s.arama, borderColor: t['--border'], color: t['--text-primary'] }}
            placeholder="Ara..."
            value={aramaMetni}
            onChange={e => setAramaMetni(e.target.value)}
          />
          <button onClick={() => { setForm({ ...BOSLUK }); setSifreGoster(false) }} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>
            + Kullanıcı Ekle
          </button>
        </div>
      </div>

      {/* KPI özet */}
      <div style={s.kpiSatir}>
        <div style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${t['--accent']}` }}>
          <div style={{ fontSize: 11, color: t['--text-secondary'] }}>Toplam Kullanıcı</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{kullanicilar.length}</div>
        </div>
        <div style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${t['--risk-iyi']}` }}>
          <div style={{ fontSize: 11, color: t['--text-secondary'] }}>Aktif</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{kullanicilar.filter(k => k.aktif).length}</div>
        </div>
        <div style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${t['--risk-kritik']}` }}>
          <div style={{ fontSize: 11, color: t['--text-secondary'] }}>Pasif</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{kullanicilar.filter(k => !k.aktif).length}</div>
        </div>
        <div style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${ROL_TANIMLARI.yonetici.renk}` }}>
          <div style={{ fontSize: 11, color: t['--text-secondary'] }}>Yönetici Sayısı</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{rolSayilari.yonetici || 0}</div>
        </div>
      </div>

      {/* Sekmeler */}
      <div style={{ ...s.sekmeSatir, borderBottom: `2px solid ${t['--border']}`, marginBottom: 14 }}>
        {[['kullanicilar', 'Kullanıcılar'], ['roller', 'Rol Tanımları']].map(([id, label]) => (
          <button key={id} onClick={() => setSekme(id)} style={{
            ...s.sekme,
            borderBottom: sekme === id ? `2px solid ${t['--accent']}` : '2px solid transparent',
            color: sekme === id ? t['--accent'] : t['--text-secondary'],
            fontWeight: sekme === id ? 700 : 400,
          }}>{label}</button>
        ))}
      </div>

      {/* KULLANICILAR LİSTESİ */}
      {sekme === 'kullanicilar' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Kullanıcı', 'Kullanıcı Adı', 'Rol', 'Yetki Erişimi', 'Oluşturma', 'Durum', 'İşlemler'].map(h => (
                    <th key={h} style={{ padding: '8px 14px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtreli.map(k => {
                  const rol = ROL_TANIMLARI[k.rol]
                  const benimHesabim = k.id === mevcutKullanici?.id
                  return (
                    <tr key={k.id} style={{ borderBottom: `1px solid ${t['--border']}`, opacity: k.aktif ? 1 : 0.55 }}>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: rol?.renk || '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                            {rol?.ikon || '👤'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: t['--text-primary'] }}>
                              {k.ad}
                              {benimHesabim && <span style={{ fontSize: 10, marginLeft: 6, background: t['--accent'] + '22', color: t['--accent'], padding: '1px 6px', borderRadius: 10, fontWeight: 600 }}>Siz</span>}
                            </div>
                            <div style={{ fontSize: 11, color: t['--text-muted'] }}>Kayıt: {k.olusturma}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '11px 14px', fontFamily: 'monospace', fontSize: 13, color: t['--text-secondary'] }}>{k.kullaniciAdi}</td>
                      <td style={{ padding: '11px 14px' }}>
                        <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: (rol?.renk || '#94a3b8') + '22', color: rol?.renk || '#94a3b8', fontWeight: 700 }}>
                          {rol?.ikon} {rol?.label || k.rol}
                        </span>
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 280 }}>
                          {(rol?.izinler || []).slice(0, 5).map(iz => (
                            <span key={iz} style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>
                              {MODUL_ADLARI[iz] || iz}
                            </span>
                          ))}
                          {(rol?.izinler || []).length > 5 && (
                            <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: t['--bg-page'], color: t['--text-muted'] }}>
                              +{(rol?.izinler || []).length - 5} daha
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '11px 14px', color: t['--text-muted'], fontSize: 12 }}>{k.olusturma}</td>
                      <td style={{ padding: '11px 14px' }}>
                        <button
                          onClick={() => durumDegistir(k.id)}
                          style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 600, background: k.aktif ? '#dcfce7' : '#f3f4f6', color: k.aktif ? '#16a34a' : '#6b7280' }}
                        >
                          {k.aktif ? '✓ Aktif' : '✕ Pasif'}
                        </button>
                      </td>
                      <td style={{ padding: '11px 10px' }}>
                        <button onClick={() => { setForm({ ...k, sifre: '' }); setSifreGoster(false) }} style={{ ...s.miniBtn, color: t['--accent'] }}>✎ Düzenle</button>
                        {!benimHesabim && (
                          <button onClick={() => sil(k.id)} style={{ ...s.miniBtn, color: '#dc2626' }}>✕ Sil</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ROL TANIMLARI */}
      {sekme === 'roller' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
          {ROL_LISTESI.map(rol => (
            <div key={rol.id} style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderTop: `3px solid ${rol.renk}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: rol.renk + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                  {rol.ikon}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: t['--text-primary'] }}>{rol.label}</div>
                  <div style={{ fontSize: 11, color: t['--text-muted'] }}>{rolSayilari[rol.id] || 0} kullanıcı · {rol.izinler.length} modül erişimi</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: t['--text-secondary'], marginBottom: 12 }}>{rol.aciklama}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {rol.izinler.map(iz => (
                  <span key={iz} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: rol.renk + '18', color: rol.renk, fontWeight: 600, border: `1px solid ${rol.renk}44` }}>
                    {MODUL_ADLARI[iz] || iz}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FORM MODAL */}
      {form && (
        <div style={s.overlay} onClick={() => setForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 20 }}>
              {form.id ? 'Kullanıcıyı Düzenle' : 'Yeni Kullanıcı'}
            </div>

            <div style={s.formGrid}>
              <div style={{ ...s.fg, gridColumn: '1/-1' }}>
                <label style={s.lbl}>Ad Soyad *</label>
                <input style={s.inp} value={form.ad} onChange={e => setForm({ ...form, ad: e.target.value })} placeholder="Ad Soyad" />
              </div>
              <div style={s.fg}>
                <label style={s.lbl}>Kullanıcı Adı *</label>
                <input style={s.inp} value={form.kullaniciAdi} onChange={e => setForm({ ...form, kullaniciAdi: e.target.value.toLowerCase().replace(/\s/g, '_') })} placeholder="kullanici_adi" />
              </div>
              <div style={s.fg}>
                <label style={s.lbl}>{form.id ? 'Yeni Şifre (değiştirmek için)' : 'Şifre *'}</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    style={{ ...s.inp, paddingRight: 40 }}
                    type={sifreGoster ? 'text' : 'password'}
                    value={form.sifre}
                    onChange={e => setForm({ ...form, sifre: e.target.value })}
                    placeholder={form.id ? '(değiştirilmeyecek)' : '••••••••'}
                  />
                  <button type="button" onClick={() => setSifreGoster(!sifreGoster)} style={{ position: 'absolute', right: 8, background: 'none', border: 'none', cursor: 'pointer', fontSize: 15 }}>
                    {sifreGoster ? '🙈' : '👁'}
                  </button>
                </div>
              </div>
              <div style={{ ...s.fg, gridColumn: '1/-1' }}>
                <label style={s.lbl}>Rol *</label>
                <select style={s.inp} value={form.rol} onChange={e => setForm({ ...form, rol: e.target.value })}>
                  {ROL_LISTESI.map(r => (
                    <option key={r.id} value={r.id}>{r.ikon} {r.label} — {r.aciklama}</option>
                  ))}
                </select>
              </div>

              {/* Seçilen rolün izinleri */}
              {form.rol && (
                <div style={{ ...s.fg, gridColumn: '1/-1' }}>
                  <label style={s.lbl}>Bu Rol ile Erişilebilecek Modüller</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '10px 12px', background: t['--bg-page'], borderRadius: 8 }}>
                    {(ROL_TANIMLARI[form.rol]?.izinler || []).map(iz => (
                      <span key={iz} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: (ROL_TANIMLARI[form.rol]?.renk || '#94a3b8') + '22', color: ROL_TANIMLARI[form.rol]?.renk || '#94a3b8', fontWeight: 600 }}>
                        {MODUL_ADLARI[iz] || iz}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={s.fg}>
                <label style={s.lbl}>Hesap Durumu</label>
                <select style={s.inp} value={form.aktif ? 'aktif' : 'pasif'} onChange={e => setForm({ ...form, aktif: e.target.value === 'aktif' })}>
                  <option value="aktif">✓ Aktif</option>
                  <option value="pasif">✕ Pasif</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 22, justifyContent: 'flex-end' }}>
              <button onClick={() => setForm(null)} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={kaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:     { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiSatir:  { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 },
  kpiKart:   { borderRadius: 10, padding: '12px 16px' },
  sekmeSatir:{ display: 'flex', gap: 0 },
  sekme:     { padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer' },
  kart:      { borderRadius: 12, padding: '16px 18px' },
  arama:     { padding: '7px 12px', border: '1px solid', borderRadius: 8, fontSize: 13, background: '#f8fafc', outline: 'none', width: 180 },
  buton:     { padding: '8px 18px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' },
  miniBtn:   { background: 'none', border: 'none', cursor: 'pointer', padding: '3px 6px', fontSize: 12, fontWeight: 500 },
  overlay:   { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:     { borderRadius: 16, padding: '24px 28px', width: '90%', maxWidth: 580, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  formGrid:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  fg:        { display: 'flex', flexDirection: 'column', gap: 5 },
  lbl:       { fontSize: 12, fontWeight: 500, color: '#64748b' },
  inp:       { padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, background: '#f8fafc', outline: 'none', width: '100%', boxSizing: 'border-box' },
}
