import { useState, useEffect, useCallback, useRef } from 'react'
import { useApp } from '../contexts/AppContext'
import { idUret } from '../store/veri'

const ANIMASYON = `
@keyframes fadeSlide {
  from { opacity:0; transform:translateX(50px); }
  to   { opacity:1; transform:translateX(0); }
}
@keyframes fadeSlideBack {
  from { opacity:0; transform:translateX(-50px); }
  to   { opacity:1; transform:translateX(0); }
}
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
@keyframes scaleIn { from{opacity:0;transform:scale(0.94)} to{opacity:1;transform:scale(1)} }
@keyframes progressAnim { from{width:0%} to{width:100%} }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
`

const LS_KEY = 'alprojects_sunumlar_v1'

function sunumlarYukle() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]') } catch { return [] }
}
function sunumlarKaydet(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data))
}

async function gorselKompres(file, maxW = 1920, kalite = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width)
      const c = document.createElement('canvas')
      c.width  = Math.round(img.width  * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', kalite))
      URL.revokeObjectURL(url)
    }
    img.onerror = reject
    img.src = url
  })
}

export default function Sunum() {
  const { aktifProjeId, tema: appTema, TEMALAR, veri } = useApp()
  const t = TEMALAR[appTema]
  const [sunumlar, setSunumlar] = useState(sunumlarYukle)
  const [tamEkran, setTamEkran]   = useState(false)
  const [aktifSunId, setAktifSunId] = useState(null)
  const [aktifIdx, setAktifIdx]   = useState(0)
  const [yon, setYon]             = useState('ileri')
  const [animKey, setAnimKey]     = useState(0)
  const [otomatik, setOtomatik]   = useState(false)
  const [sure, setSure]           = useState(5)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [adModal, setAdModal]     = useState(false)
  const [yeniAd, setYeniAd]       = useState('')
  const [bekleyenDosyalar, setBekleyenDosyalar] = useState([])
  const [hata, setHata]           = useState('')
  const fileRef = useRef()

  const projeId = aktifProjeId === 'hepsi' ? null : aktifProjeId
  const aktifProje = veri.projeler.find(p => p.id === projeId)
  const filtreliSunumlar = sunumlar.filter(s => !projeId || s.projeId === projeId)
  const aktifSunum = sunumlar.find(s => s.id === aktifSunId)
  const slaytlar   = aktifSunum?.slaytlar || []

  // Otomatik geçiş
  useEffect(() => {
    if (!otomatik || !tamEkran || slaytlar.length < 2) return
    const id = setInterval(() => gec('ileri'), sure * 1000)
    return () => clearInterval(id)
  }, [otomatik, tamEkran, aktifIdx, slaytlar.length, sure])

  // Klavye
  const klavye = useCallback((e) => {
    if (!tamEkran) return
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); gec('ileri') }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); gec('geri') }
    if (e.key === 'Escape') setTamEkran(false)
    if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
  }, [tamEkran, aktifIdx, slaytlar.length])

  useEffect(() => {
    window.addEventListener('keydown', klavye)
    return () => window.removeEventListener('keydown', klavye)
  }, [klavye])

  function gec(yonParam) {
    setYon(yonParam)
    setAnimKey(k => k + 1)
    if (yonParam === 'ileri') setAktifIdx(i => Math.min(i + 1, slaytlar.length - 1))
    else setAktifIdx(i => Math.max(i - 1, 0))
  }

  async function dosyalarSec(e) {
    const dosyalar = Array.from(e.target.files || [])
    if (!dosyalar.length) return
    const gecerli = dosyalar.filter(f => f.type.startsWith('image/'))
    if (!gecerli.length) { setHata('Lütfen PNG, JPG veya WebP dosyası seçin.'); return }
    setHata('')
    setBekleyenDosyalar(gecerli)
    setYeniAd(aktifProje ? aktifProje.ad + ' Sunumu' : 'Yeni Sunum')
    setAdModal(true)
    e.target.value = ''
  }

  async function sunumOlustur() {
    if (!yeniAd.trim() || !bekleyenDosyalar.length) return
    setAdModal(false)
    setYukleniyor(true)
    setHata('')
    try {
      const sirali = [...bekleyenDosyalar].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      const slaytlar = []
      for (let i = 0; i < sirali.length; i++) {
        const veriUrl = await gorselKompres(sirali[i])
        slaytlar.push({ id: idUret(), veri: veriUrl, sira: i, ad: sirali[i].name })
      }
      const yeniSunum = {
        id: idUret(),
        projeId: projeId || veri.projeler[0]?.id || 'genel',
        ad: yeniAd.trim(),
        slaytlar,
        olusturma: new Date().toISOString().slice(0, 10),
        kapak: slaytlar[0]?.veri || '',
      }
      const guncellenmis = [...sunumlar, yeniSunum]
      setSunumlar(guncellenmis)
      sunumlarKaydet(guncellenmis)
      setBekleyenDosyalar([])
    } catch (err) {
      setHata('Dosyalar yüklenirken hata oluştu: ' + err.message)
    } finally {
      setYukleniyor(false)
    }
  }

  function sunumSil(id) {
    if (!confirm('Bu sunum kalıcı olarak silinsin mi?')) return
    const guncellenmis = sunumlar.filter(s => s.id !== id)
    setSunumlar(guncellenmis)
    sunumlarKaydet(guncellenmis)
    if (aktifSunId === id) setAktifSunId(null)
  }

  function sunumBaslat(id, idx = 0) {
    setAktifSunId(id)
    setAktifIdx(idx)
    setYon('ileri')
    setAnimKey(k => k + 1)
    setTamEkran(true)
  }

  const aktifSlayt = slaytlar[aktifIdx]

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      <style>{ANIMASYON}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: t['--text-primary'] }}>🎬 Sunum</div>
          <div style={{ fontSize: 13, color: t['--text-secondary'], marginTop: 2 }}>
            {filtreliSunumlar.length} sunum kayıtlı
          </div>
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={yukleniyor}
          style={{ ...s.buton, background: t['--accent'], color: '#fff', fontSize: 14, padding: '10px 22px', opacity: yukleniyor ? 0.7 : 1 }}>
          {yukleniyor ? '⏳ Yükleniyor...' : '+ Sunum Yükle'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={dosyalarSec} />
      </div>

      {hata && (
        <div style={{ padding: '10px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#dc2626', fontSize: 13, marginBottom: 16 }}>⚠ {hata}</div>
      )}

      {/* Yükleniyor göstergesi */}
      {yukleniyor && (
        <div style={{ padding: '24px', background: t['--bg-card'], borderRadius: 12, border: `1px solid ${t['--border']}`, textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 32, marginBottom: 8, animation: 'pulse 1s ease-in-out infinite' }}>⏳</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: t['--text-primary'] }}>Görseller işleniyor ve kaydediliyor...</div>
          <div style={{ fontSize: 12, color: t['--text-secondary'], marginTop: 4 }}>Bu işlem dosya sayısına göre birkaç saniye sürebilir</div>
        </div>
      )}

      {/* Boş durum */}
      {filtreliSunumlar.length === 0 && !yukleniyor && (
        <div style={{ ...s.bos, background: t['--bg-card'], border: `2px dashed ${t['--border']}` }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📁</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: t['--text-primary'] }}>Henüz sunum yüklenmemiş</div>
          <div style={{ fontSize: 13, color: t['--text-secondary'], marginTop: 8, lineHeight: 1.7, maxWidth: 400 }}>
            PowerPoint veya Keynote'unuzu <strong>PNG/JPG</strong> olarak dışa aktarın,<br />
            ardından <strong>"+ Sunum Yükle"</strong> butonuyla görselleri seçin.<br />
            Bir kez kaydedilir, her zaman tam ekran çalıştırılır.
          </div>
          <button onClick={() => fileRef.current?.click()} style={{ ...s.buton, background: t['--accent'], color: '#fff', marginTop: 20, fontSize: 14, padding: '10px 24px' }}>
            Sunum Yükle
          </button>
        </div>
      )}

      {/* Sunum listesi */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {filtreliSunumlar.map((sun, idx) => (
          <div key={sun.id} style={{ borderRadius: 14, overflow: 'hidden', background: t['--bg-card'], border: `1px solid ${t['--border']}`, animation: `scaleIn 0.3s ease ${idx * 0.06}s both`, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            {/* Kapak görseli */}
            <div
              onClick={() => sunumBaslat(sun.id, 0)}
              style={{ height: 170, background: '#0f172a', cursor: 'pointer', overflow: 'hidden', position: 'relative' }}>
              {sun.kapak
                ? <img src={sun.kapak} alt="kapak" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>🎬</div>
              }
              {/* Play overlay */}
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0)', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.35)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, opacity: 0, transition: 'opacity 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = 1; e.currentTarget.parentElement.style.background = 'rgba(0,0,0,0.35)' }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = 0; e.currentTarget.parentElement.style.background = 'rgba(0,0,0,0)' }}>
                  ▶
                </div>
              </div>
              {/* Slayt sayısı */}
              <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20 }}>
                {sun.slaytlar.length} slayt
              </div>
            </div>

            {/* Alt bilgi */}
            <div style={{ padding: '12px 16px' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: t['--text-primary'], marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sun.ad}</div>
              <div style={{ fontSize: 11, color: t['--text-muted'] }}>Yüklenme: {sun.olusturma}</div>

              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button onClick={() => sunumBaslat(sun.id, 0)} style={{ flex: 1, ...s.buton, background: t['--accent'], color: '#fff', fontSize: 12 }}>
                  ▶ Sunumu Başlat
                </button>
                <button onClick={() => sunumSil(sun.id)} style={{ ...s.buton, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontSize: 12 }}>
                  Sil
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── TAM EKRAN SUNUM ── */}
      {tamEkran && aktifSunum && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#000', display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.25s ease' }}>

          {/* Üst kontrol bar — mouse üstüne gelince göster */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
                {aktifSunum.ad}
              </span>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
                {aktifIdx + 1} / {slaytlar.length}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {/* Otomatik geçiş */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button onClick={() => setOtomatik(a => !a)} style={{ ...s.tamBtn, background: otomatik ? '#f97316' : 'rgba(255,255,255,0.15)', color: '#fff' }}>
                  {otomatik ? '⏸ Oto' : '▶ Oto'}
                </button>
                {otomatik && (
                  <select value={sure} onChange={e => setSure(Number(e.target.value))}
                    style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 8px', fontSize: 12, cursor: 'pointer' }}>
                    {[3, 5, 8, 10, 15, 20].map(s => <option key={s} value={s} style={{ background: '#1e293b' }}>{s}sn</option>)}
                  </select>
                )}
              </div>
              <button onClick={() => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen() }}
                style={{ ...s.tamBtn, background: 'rgba(255,255,255,0.15)', color: '#fff' }} title="F tuşu">
                ⛶ Tam Ekran
              </button>
              <button onClick={() => { setTamEkran(false); document.fullscreenElement && document.exitFullscreen() }}
                style={{ ...s.tamBtn, background: 'rgba(220,38,38,0.7)', color: '#fff' }}>
                ✕ Çıkış
              </button>
            </div>
          </div>

          {/* Progress bar */}
          {otomatik && (
            <div style={{ height: 3, background: 'rgba(255,255,255,0.15)', flexShrink: 0 }}>
              <div key={`${aktifIdx}-${animKey}-prog`}
                style={{ height: '100%', background: '#f97316', animation: `progressAnim ${sure}s linear` }} />
            </div>
          )}

          {/* Slayt görsel */}
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {aktifSlayt && (
              <img
                key={`${aktifIdx}-${animKey}`}
                src={aktifSlayt.veri}
                alt={`Slayt ${aktifIdx + 1}`}
                style={{
                  maxWidth: '100%', maxHeight: '100%',
                  objectFit: 'contain',
                  animation: `${yon === 'ileri' ? 'fadeSlide' : 'fadeSlideBack'} 0.35s ease`,
                  userSelect: 'none',
                }}
              />
            )}

            {/* Sol ok */}
            <button
              onClick={() => gec('geri')}
              disabled={aktifIdx === 0}
              style={{ ...s.okBtn, left: 12, opacity: aktifIdx === 0 ? 0.2 : 0.7 }}
              onMouseEnter={e => e.currentTarget.style.opacity = 1}
              onMouseLeave={e => e.currentTarget.style.opacity = aktifIdx === 0 ? 0.2 : 0.7}>
              ‹
            </button>

            {/* Sağ ok */}
            <button
              onClick={() => gec('ileri')}
              disabled={aktifIdx === slaytlar.length - 1}
              style={{ ...s.okBtn, right: 12, opacity: aktifIdx === slaytlar.length - 1 ? 0.2 : 0.7 }}
              onMouseEnter={e => e.currentTarget.style.opacity = 1}
              onMouseLeave={e => e.currentTarget.style.opacity = aktifIdx === slaytlar.length - 1 ? 0.2 : 0.7}>
              ›
            </button>
          </div>

          {/* Alt nokta navigasyonu */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, padding: '12px 24px', background: 'rgba(0,0,0,0.6)', flexShrink: 0 }}>
            {slaytlar.map((_, i) => (
              <button
                key={i}
                onClick={() => { setYon(i > aktifIdx ? 'ileri' : 'geri'); setAnimKey(k => k + 1); setAktifIdx(i) }}
                style={{
                  width: aktifIdx === i ? 28 : 8, height: 8, borderRadius: 4, border: 'none', cursor: 'pointer', padding: 0,
                  background: aktifIdx === i ? '#f97316' : 'rgba(255,255,255,0.35)',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Ad Modal */}
      {adModal && (
        <div style={s.overlay} onClick={() => { setAdModal(false); setBekleyenDosyalar([]) }}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 6 }}>Sunum Adı</div>
            <div style={{ fontSize: 13, color: t['--text-secondary'], marginBottom: 16 }}>
              {bekleyenDosyalar.length} görsel seçildi — dosyalar ada göre sıralanacak
            </div>
            <input
              style={{ ...s.inp, width: '100%', fontSize: 15, padding: '10px 14px', marginBottom: 16 }}
              value={yeniAd}
              onChange={e => setYeniAd(e.target.value)}
              placeholder="Örn: Çayda Çıra Konut - Satış Sunumu"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && sunumOlustur()}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {bekleyenDosyalar.slice(0, 6).map((f, i) => (
                <span key={i} style={{ fontSize: 11, background: t['--bg-page'], border: `1px solid ${t['--border']}`, padding: '3px 8px', borderRadius: 20, color: t['--text-secondary'] }}>
                  {f.name.length > 24 ? f.name.slice(0, 22) + '…' : f.name}
                </span>
              ))}
              {bekleyenDosyalar.length > 6 && <span style={{ fontSize: 11, color: t['--text-muted'] }}>+{bekleyenDosyalar.length - 6} daha</span>}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => { setAdModal(false); setBekleyenDosyalar([]) }} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={sunumOlustur} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet ve Yükle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:   { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  bos:     { borderRadius: 16, padding: '60px 40px', textAlign: 'center' },
  buton:   { padding: '8px 18px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' },
  tamBtn:  { padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600 },
  okBtn:   { position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', fontSize: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'opacity 0.2s, background 0.2s', fontWeight: 200, lineHeight: 1 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:   { borderRadius: 16, padding: '24px 28px', width: '90%', maxWidth: 500 },
  inp:     { padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, background: '#f8fafc', outline: 'none', boxSizing: 'border-box' },
}
