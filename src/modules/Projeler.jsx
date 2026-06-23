import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { idUret } from '../store/veri'

// ─── Proje Tip Tanımları ────────────────────────────────────────────────
const TIP = {
  konut: {
    label: 'Konut', ikon: '🏠', renk: '#f97316', grup: 'Bina',
    alanlar: [
      { key: 'arsaM2',        label: 'Arsa m²',          tip: 'number' },
      { key: 'insaatM2',      label: 'İnşaat Alanı m²',  tip: 'number' },
      { key: 'katAdet',       label: 'Kat Adedi',         tip: 'number' },
      { key: 'bagimsizBolum', label: 'Bağımsız Bölüm',   tip: 'number' },
    ],
  },
  ticari: {
    label: 'Ticari / AVM', ikon: '🏢', renk: '#3b82f6', grup: 'Bina',
    alanlar: [
      { key: 'arsaM2',            label: 'Arsa m²',             tip: 'number' },
      { key: 'toplamM2',          label: 'Toplam İnşaat m²',    tip: 'number' },
      { key: 'kiralanabilirM2',   label: 'Kiralanabilir m²',    tip: 'number' },
      { key: 'katAdet',           label: 'Kat Adedi',           tip: 'number' },
      { key: 'magazaSayisi',      label: 'Mağaza Sayısı',       tip: 'number' },
      { key: 'otoparkKapasitesi', label: 'Otopark Kapasitesi',  tip: 'number' },
    ],
  },
  fabrika: {
    label: 'Fabrika', ikon: '🏭', renk: '#6366f1', grup: 'Endüstriyel',
    alanlar: [
      { key: 'toplamM2',       label: 'Toplam Alan m²',        tip: 'number' },
      { key: 'uretimM2',       label: 'Üretim Alanı m²',       tip: 'number' },
      { key: 'ofisM2',         label: 'Ofis Alanı m²',         tip: 'number' },
      { key: 'yukseklik',      label: 'Tavan Yüksekliği (m)',  tip: 'number' },
      { key: 'vincKapasitesi', label: 'Vinç Kapasitesi (ton)', tip: 'number' },
      { key: 'gucKapasitesi',  label: 'Güç Kapasitesi (kVA)',  tip: 'number' },
      { key: 'sektor',         label: 'Sektör',                tip: 'text', placeholder: 'Gıda, Tekstil, Metal...' },
    ],
  },
  depo: {
    label: 'Depo / Lojistik', ikon: '📦', renk: '#10b981', grup: 'Endüstriyel',
    alanlar: [
      { key: 'toplamM2',       label: 'Toplam Alan m²',        tip: 'number' },
      { key: 'depoM2',         label: 'Depo Alanı m²',         tip: 'number' },
      { key: 'ofisM2',         label: 'Ofis Alanı m²',         tip: 'number' },
      { key: 'temizYukseklik', label: 'Temiz Yükseklik (m)',   tip: 'number' },
      { key: 'peronSayisi',    label: 'Yükleme Peronu',        tip: 'number' },
      { key: 'zeminYuku',      label: 'Zemin Yükü (ton/m²)',   tip: 'number' },
      { key: 'sogutmali',      label: 'Soğutmalı Depo',        tip: 'select', secenekler: ['Hayır', 'Evet'] },
    ],
  },
  yol: {
    label: 'Yol / Ulaşım', ikon: '🛣️', renk: '#64748b', grup: 'Altyapı',
    alanlar: [
      { key: 'uzunluk',     label: 'Uzunluk (km)',              tip: 'number' },
      { key: 'genislik',    label: 'Genişlik (m)',              tip: 'number' },
      { key: 'seritSayisi', label: 'Şerit Sayısı',             tip: 'number' },
      { key: 'yolTipi',    label: 'Yol Tipi',                  tip: 'select', secenekler: ['Otoyol', 'Devlet Yolu', 'İl Yolu', 'Şehiriçi', 'Köy Yolu'] },
      { key: 'kaplamaTipi',label: 'Kaplama Tipi',              tip: 'select', secenekler: ['Asfalt', 'Beton', 'Stabilize', 'Parke'] },
      { key: 'kopruSayisi', label: 'Köprü / Viyadük Sayısı',  tip: 'number' },
      { key: 'menfezSayisi',label: 'Menfez Sayısı',            tip: 'number' },
      { key: 'guzergah',   label: 'Güzergah',                  tip: 'text',   placeholder: 'A-B arası / İlçe-İl' },
    ],
  },
  altyapi: {
    label: 'Altyapı / Boru Hattı', ikon: '⚙️', renk: '#f59e0b', grup: 'Altyapı',
    alanlar: [
      { key: 'uzunluk',         label: 'Boru Uzunluğu (km)',    tip: 'number' },
      { key: 'borucap',         label: 'Boru Çapı (mm)',        tip: 'number' },
      { key: 'basincSinifi',    label: 'Basınç Sınıfı (bar)',   tip: 'number' },
      { key: 'malzeme',         label: 'Boru Malzemesi',        tip: 'select', secenekler: ['PVC', 'HDPE', 'Beton', 'Çelik', 'Dökme Demir'] },
      { key: 'derinlik',        label: 'Ort. Derinlik (m)',     tip: 'number' },
      { key: 'manholdanSayisi', label: 'Muayene Bacası Sayısı', tip: 'number' },
    ],
  },
}

const BOSLUK = {
  ad: '', tip: 'konut', durum: 'aktif', lokasyon: '', baslangic: '', teslim: '',
  arsaMaliyeti: '', toplamButce: '', kredi: '', ozkaynak: '',
}

// ─── Görsel Bileşenler ──────────────────────────────────────────────────

function KonutGorsel({ p }) {
  const katAdet = Math.min(p.katAdet || 4, 8)
  const bpk = Math.min(Math.ceil((p.bagimsizBolum || 8) / katAdet), 7)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '6px 2px' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: 0, height: 0, borderLeft: '38px solid transparent', borderRight: '38px solid transparent', borderBottom: '16px solid #334155', opacity: 0.8 }} />
      </div>
      {Array.from({ length: katAdet }, (_, ki) => (
        <div key={ki} style={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          {Array.from({ length: bpk }, (_, bi) => (
            <div key={bi} style={{ width: 11, height: 8, background: ki % 3 === 0 ? '#60a5fa' : '#3b82f6', borderRadius: 1, opacity: 0.75 + (bi % 2) * 0.2 }} />
          ))}
        </div>
      ))}
      <div style={{ height: 4, background: '#64748b', borderRadius: 1, margin: '0 6px' }} />
    </div>
  )
}

function TicariGorsel({ p }) {
  const katAdet = Math.min(p.katAdet || 5, 9)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1.5, padding: '6px 2px' }}>
      <div style={{ height: 9, background: 'linear-gradient(90deg,#2563eb,#60a5fa)', borderRadius: '3px 3px 0 0', margin: '0 6px' }} />
      {Array.from({ length: katAdet }, (_, ki) => (
        <div key={ki} style={{ display: 'flex', gap: 1, margin: '0 4px' }}>
          {Array.from({ length: 6 }, (_, wi) => (
            <div key={wi} style={{ flex: 1, height: 6, background: wi % 2 === 0 ? '#93c5fd' : '#dbeafe', borderRadius: 1 }} />
          ))}
        </div>
      ))}
      <div style={{ height: 6, background: '#475569', margin: '0 4px', borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 10, height: 6, background: '#1e40af', borderRadius: '2px 2px 0 0' }} />
      </div>
    </div>
  )
}

function FabrikaGorsel({ p }) {
  const total = p.toplamM2 || 1000
  const uretim = p.uretimM2 || total * 0.6
  const ofis = p.ofisM2 || total * 0.15
  const uo = Math.max(0.2, uretim / total)
  const oo = Math.max(0.1, ofis / total)
  const depoO = Math.max(0, 1 - uo - oo)
  return (
    <div style={{ padding: '6px 4px' }}>
      <div style={{ display: 'flex', height: 48, gap: 2, marginBottom: 4 }}>
        <div style={{ flex: uo * 10, background: 'linear-gradient(135deg,#4f46e5,#818cf8)', borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ fontSize: 7, color: '#e0e7ff', fontWeight: 700 }}>ÜRETİM</div>
          <div style={{ width: '80%', height: 1, background: 'rgba(255,255,255,0.4)' }} />
          <div style={{ display: 'flex', gap: 2 }}>
            {[...Array(3)].map((_,i) => <div key={i} style={{ width: 3, height: 5, background: 'rgba(255,255,255,0.55)', borderRadius: 1 }} />)}
          </div>
        </div>
        {depoO > 0.08 && (
          <div style={{ flex: depoO * 10, background: '#065f46', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}>
            <div style={{ fontSize: 7, color: '#6ee7b7', fontWeight: 700 }}>DEPO</div>
          </div>
        )}
        <div style={{ flex: oo * 10, background: '#1e40af', borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 2, padding: 3, minWidth: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <div style={{ fontSize: 7, color: '#93c5fd', fontWeight: 700 }}>OFİS</div>
          {[...Array(2)].map((_,i) => <div key={i} style={{ width: '70%', height: 2, background: 'rgba(255,255,255,0.3)', borderRadius: 1 }} />)}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <div style={{ width: 5, height: 12, background: '#374151', borderRadius: '2px 2px 0 0' }} />
        <div style={{ flex: 1, height: 3, background: '#374151', borderRadius: 1 }} />
        {p.gucKapasitesi && <div style={{ fontSize: 7, color: '#64748b' }}>⚡{p.gucKapasitesi}kVA</div>}
      </div>
    </div>
  )
}

function DepoGorsel({ p }) {
  const soguk = p.sogutmali === 'Evet'
  const total = p.toplamM2 || 1000
  const depo = p.depoM2 || total * 0.75
  const dO = Math.max(0.5, depo / total)
  const peronlar = Math.min(p.peronSayisi || 3, 6)
  return (
    <div style={{ padding: '6px 4px' }}>
      <div style={{ display: 'flex', height: 44, gap: 2, marginBottom: 4 }}>
        <div style={{ flex: dO * 10, background: soguk ? 'linear-gradient(135deg,#0369a1,#38bdf8)' : 'linear-gradient(135deg,#059669,#34d399)', borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, minWidth: 0 }}>
          <div style={{ fontSize: 8, color: '#fff', fontWeight: 700 }}>{soguk ? '❄️ SOĞUK' : '📦 DEPO'}</div>
          <div style={{ display: 'flex', gap: 2 }}>
            {[...Array(3)].map((_,i) => <div key={i} style={{ width: 7, height: 8, background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 1 }} />)}
          </div>
        </div>
        <div style={{ flex: (1 - dO) * 10, background: '#1e3a5f', borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 1, padding: 3, minWidth: 0, justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 7, color: '#93c5fd', fontWeight: 700 }}>OFİS</div>
          {[...Array(2)].map((_,i) => <div key={i} style={{ width: '70%', height: 1.5, background: 'rgba(255,255,255,0.3)', borderRadius: 1 }} />)}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
        <div style={{ fontSize: 7, color: '#94a3b8', flexShrink: 0 }}>Peron:</div>
        {Array.from({ length: peronlar }, (_, i) => (
          <div key={i} style={{ flex: 1, height: 7, background: '#334155', borderRadius: '2px 2px 0 0', border: '1px solid #475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 4, height: 3, background: '#64748b', borderRadius: 1 }} />
          </div>
        ))}
      </div>
    </div>
  )
}

function YolGorsel({ p }) {
  const km = p.uzunluk || 10
  const serit = Math.min(p.seritSayisi || 2, 4)
  const kopru = Math.min(p.kopruSayisi || 0, 3)
  const kmNok = Math.min(Math.floor(km / 5) + 1, 6)
  const kaplama = p.kaplamaTipi || 'Asfalt'
  const yolRenk = kaplama === 'Beton' ? '#94a3b8' : kaplama === 'Stabilize' ? '#a16207' : '#1e293b'
  const yolH = serit * 5 + 4

  return (
    <div style={{ padding: '4px 2px' }}>
      <div style={{ position: 'relative', height: 58 }}>
        {/* Zemin / toprak */}
        <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, height: 3, background: '#92400e', opacity: 0.45, borderRadius: 1 }} />
        {/* Yol gövdesi */}
        <div style={{ position: 'absolute', bottom: 11, left: 0, right: 0, height: yolH, background: yolRenk, borderRadius: 1, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'rgba(255,220,0,0.7)' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(255,220,0,0.7)' }} />
          {Array.from({ length: serit - 1 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', top: (i + 1) * 5, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.35)', borderStyle: 'dashed' }} />
          ))}
        </div>
        {/* Köprüler */}
        {Array.from({ length: kopru }, (_, i) => {
          const pct = ((i + 1) / (kopru + 1)) * 100
          return (
            <div key={i} style={{ position: 'absolute', bottom: 8, left: `${pct}%`, transform: 'translateX(-50%)' }}>
              <div style={{ textAlign: 'center', fontSize: 9, lineHeight: 1 }}>🌉</div>
              <div style={{ width: 2, height: 6, background: '#78716c', margin: '0 auto' }} />
            </div>
          )
        })}
        {/* km noktaları */}
        {Array.from({ length: kmNok }, (_, i) => {
          const kmVal = Math.round((i / ((kmNok - 1) || 1)) * km)
          const pct = (i / ((kmNok - 1) || 1)) * 96 + 2
          return (
            <div key={i} style={{ position: 'absolute', top: 2, left: `${pct}%`, transform: 'translateX(-50%)', textAlign: 'center' }}>
              <div style={{ fontSize: 7, color: '#94a3b8', fontWeight: 600, whiteSpace: 'nowrap' }}>km{kmVal}</div>
              <div style={{ width: 1, height: 4, background: '#475569', margin: '0 auto' }} />
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 7, color: '#64748b' }}>
        <span style={{ background: '#f1f5f9', padding: '1px 4px', borderRadius: 2 }}>{p.yolTipi || '—'}</span>
        <span>{serit} şerit · {kaplama}</span>
      </div>
    </div>
  )
}

function AltyapiGorsel({ p }) {
  const borcap = p.borucap || 300
  const bacalar = Math.min(p.manholdanSayisi || 5, 8)
  return (
    <div style={{ padding: '6px 4px' }}>
      <div style={{ position: 'relative', height: 50 }}>
        <div style={{ position: 'absolute', top: '25%', left: 0, right: 0, height: 2, background: '#a3a3a3', opacity: 0.4 }} />
        <div style={{ position: 'absolute', top: '38%', left: 4, right: 4, height: 10, background: '#374151', borderRadius: 5, border: '1.5px solid #6b7280', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 2, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }} />
        </div>
        {Array.from({ length: bacalar }, (_, i) => {
          const pct = (i / ((bacalar - 1) || 1)) * 90 + 5
          return (
            <div key={i} style={{ position: 'absolute', top: '8%', left: `${pct}%`, transform: 'translateX(-50%)', textAlign: 'center' }}>
              <div style={{ width: 7, height: 2, background: '#6b7280', borderRadius: 1, margin: '0 auto' }} />
              <div style={{ width: 3, height: 12, background: '#4b5563', margin: '0 auto' }} />
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 7, color: '#64748b' }}>
        <span>⌀{borcap}mm · {p.uzunluk || 0}km</span>
        <span>{p.malzeme || 'PVC'} · {p.basincSinifi || '—'}bar</span>
      </div>
    </div>
  )
}

function ProjeGorsel({ proje }) {
  switch (proje.tip) {
    case 'konut':   return <KonutGorsel p={proje} />
    case 'ticari':  return <TicariGorsel p={proje} />
    case 'fabrika': return <FabrikaGorsel p={proje} />
    case 'depo':    return <DepoGorsel p={proje} />
    case 'yol':     return <YolGorsel p={proje} />
    case 'altyapi': return <AltyapiGorsel p={proje} />
    default:        return null
  }
}

function KartBilgiler({ proje, t }) {
  const tip = proje.tip || 'konut'
  const rows = {
    konut:   [{ l: 'İnşaat m²',     d: `${(proje.insaatM2||0).toLocaleString('tr-TR')} m²` }, { l: 'Bağımsız Bölüm', d: `${proje.bagimsizBolum||0} adet` }],
    ticari:  [{ l: 'Toplam m²',     d: `${(proje.toplamM2||0).toLocaleString('tr-TR')} m²` }, { l: 'Kiralanabilir',  d: `${(proje.kiralanabilirM2||0).toLocaleString('tr-TR')} m²` }],
    fabrika: [{ l: 'Toplam m²',     d: `${(proje.toplamM2||0).toLocaleString('tr-TR')} m²` }, { l: 'Sektör',         d: proje.sektor || '—' }],
    depo:    [{ l: 'Depo m²',       d: `${(proje.depoM2||0).toLocaleString('tr-TR')} m²` },   { l: 'Peron',          d: `${proje.peronSayisi||0} adet` }],
    yol:     [{ l: 'Uzunluk',       d: `${proje.uzunluk||0} km` },                            { l: 'Şerit',          d: `${proje.seritSayisi||0} şerit` }],
    altyapi: [{ l: 'Boru Uzunluğu', d: `${proje.uzunluk||0} km` },                            { l: 'Çap',            d: `${proje.borucap||0} mm` }],
  }
  return rows[tip] || rows.konut
}

// ─── Formatlı Tutar Input (₺ alanları için) ────────────────────────────
function TutarInput({ value, onChange, t, placeholder = '0' }) {
  const [focus, setFocus] = useState(false)
  const raw = value === '' || value === undefined || value === null ? '' : String(value)
  const display = focus ? raw : (value ? Number(value).toLocaleString('tr-TR') : '')

  return (
    <input
      type="text"
      inputMode="numeric"
      style={{ ...s.input, borderColor: t['--border'] }}
      value={display}
      placeholder={placeholder}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onChange={e => {
        const temiz = e.target.value.replace(/[^0-9]/g, '')
        onChange(temiz === '' ? '' : Number(temiz))
      }}
    />
  )
}

// ─── Form Alanı ────────────────────────────────────────────────────────
function FormAlan({ alan, form, setForm, t }) {
  const val = form[alan.key] ?? ''
  const set = v => setForm({ ...form, [alan.key]: v })

  if (alan.tip === 'select') {
    return (
      <select style={{ ...s.input, borderColor: t['--border'] }} value={val} onChange={e => set(e.target.value)}>
        <option value="">Seçiniz</option>
        {alan.secenekler.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    )
  }
  return (
    <input
      type={alan.tip === 'number' ? 'number' : 'text'}
      style={{ ...s.input, borderColor: t['--border'] }}
      value={val}
      onChange={e => set(alan.tip === 'number' ? Number(e.target.value) : e.target.value)}
      placeholder={alan.placeholder || (alan.tip === 'number' ? '0' : '')}
    />
  )
}

// ─── Ana Bileşen ────────────────────────────────────────────────────────
export default function Projeler() {
  const { veri, veriGuncelle, setAktifProje, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  const [form, setForm] = useState(null)

  function kaydet() {
    if (!form.ad?.trim()) return
    const yeniVeri = { ...veri }
    if (form.id) {
      yeniVeri.projeler = veri.projeler.map(p => p.id === form.id ? form : p)
    } else {
      const yeni = { ...form, id: idUret() }
      yeniVeri.projeler = [...veri.projeler, yeni]
      setAktifProje(yeni.id)
    }
    veriGuncelle(yeniVeri)
    setForm(null)
  }

  function sil(id) {
    if (!confirm('Bu projeyi silmek istediğinize emin misiniz?')) return
    veriGuncelle({
      ...veri,
      projeler:    veri.projeler.filter(p => p.id !== id),
      harcamalar:  veri.harcamalar.filter(h => h.projeId !== id),
      satislar:    veri.satislar.filter(s => s.projeId !== id),
      tahsilatlar: veri.tahsilatlar.filter(tc => tc.projeId !== id),
    })
  }

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      <div style={s.ustBar}>
        <div style={{ ...s.baslik, color: t['--text-primary'] }}>Proje Listesi</div>
        <button onClick={() => setForm({ ...BOSLUK })} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>
          + Yeni Proje
        </button>
      </div>

      {/* Proje Kartları */}
      <div style={s.kartGrid}>
        {veri.projeler.map(p => {
          const tip = TIP[p.tip] || TIP.konut
          const ph = veri.harcamalar.filter(h => h.projeId === p.id).reduce((a, h) => a + h.tutar, 0)
          const ps = veri.satislar.filter(s => s.projeId === p.id).reduce((a, s) => a + s.satisFiyati, 0)
          const pct = p.toplamButce > 0 ? Math.min(100, ((ph / p.toplamButce) * 100).toFixed(0)) : 0
          const bilgiler = KartBilgiler({ proje: p, t })

          return (
            <div key={p.id} style={{ ...s.projeKart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
              {/* Üst başlık */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 11, background: tip.renk + '22', color: tip.renk, padding: '2px 6px', borderRadius: 10, fontWeight: 700 }}>
                      {tip.ikon} {tip.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: t['--text-primary'], lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.ad}</div>
                  <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{p.lokasyon}</div>
                </div>
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 20, background: p.durum === 'aktif' ? '#dcfce7' : '#f3f4f6', color: p.durum === 'aktif' ? '#16a34a' : '#6b7280', fontWeight: 600, flexShrink: 0 }}>
                  {p.durum === 'aktif' ? 'Aktif' : p.durum === 'tamamlandi' ? 'Tamamlandı' : 'Donduruldu'}
                </span>
              </div>

              {/* Tip görsel */}
              <div style={{ background: t['--bg-page'], borderRadius: 8, marginBottom: 10, minHeight: 72, overflow: 'hidden' }}>
                <ProjeGorsel proje={p} />
              </div>

              {/* Bilgi grid */}
              <div style={s.infoGrid}>
                {bilgiler.map((b, i) => (
                  <div key={i} style={s.infoItem}>
                    <span style={{ color: t['--text-muted'], fontSize: 11 }}>{b.l}</span>
                    <span style={{ fontWeight: 600, color: t['--text-primary'], fontSize: 13 }}>{b.d}</span>
                  </div>
                ))}
                <div style={s.infoItem}>
                  <span style={{ color: t['--text-muted'], fontSize: 11 }}>Harcama</span>
                  <span style={{ fontWeight: 600, color: t['--text-primary'], fontSize: 13 }}>₺{(ph/1000000).toFixed(1)}M</span>
                </div>
                <div style={s.infoItem}>
                  <span style={{ color: t['--text-muted'], fontSize: 11 }}>Satış / Gelir</span>
                  <span style={{ fontWeight: 600, color: '#16a34a', fontSize: 13 }}>₺{(ps/1000000).toFixed(1)}M</span>
                </div>
              </div>

              {/* Bütçe bar */}
              <div style={{ marginTop: 10, marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: t['--text-secondary'] }}>Bütçe Kullanımı</span>
                  <span style={{ color: pct > 90 ? '#dc2626' : t['--text-primary'], fontWeight: 600 }}>%{pct}</span>
                </div>
                <div style={{ height: 5, background: t['--border'], borderRadius: 3 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: pct > 90 ? '#dc2626' : pct > 70 ? '#f59e0b' : tip.renk, borderRadius: 3, transition: 'width 0.4s' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 7 }}>
                <button onClick={() => setAktifProje(p.id)} style={{ ...s.kBtn, flex: 1, background: tip.renk, color: '#fff' }}>
                  Seç
                </button>
                <button onClick={() => setForm({ ...p })} style={{ ...s.kBtn, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>
                  Düzenle
                </button>
                <button onClick={() => sil(p.id)} style={{ ...s.kBtn, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                  Sil
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal */}
      {form && (
        <div style={s.overlay} onClick={() => setForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ ...s.mBaslik, color: t['--text-primary'] }}>{form.id ? 'Projeyi Düzenle' : 'Yeni Proje'}</div>

            {/* Tip Seçici */}
            {!form.id && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: t['--text-secondary'], marginBottom: 8 }}>Proje Tipi</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {Object.entries(TIP).map(([k, v]) => (
                    <button
                      key={k}
                      onClick={() => setForm({ ...form, tip: k })}
                      style={{
                        padding: '5px 10px', borderRadius: 8, border: `1.5px solid ${form.tip === k ? v.renk : t['--border']}`,
                        background: form.tip === k ? v.renk + '18' : 'transparent',
                        color: form.tip === k ? v.renk : t['--text-secondary'],
                        fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      {v.ikon} {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Ortak Alanlar */}
            <div style={s.fGrid}>
              <div style={s.fGrup}>
                <label style={{ ...s.etiket, color: t['--text-secondary'] }}>Proje Adı *</label>
                <input style={{ ...s.input, borderColor: t['--border'] }} value={form.ad} onChange={e => setForm({ ...form, ad: e.target.value })} placeholder="Proje adını girin" />
              </div>
              <div style={s.fGrup}>
                <label style={{ ...s.etiket, color: t['--text-secondary'] }}>Durum</label>
                <select style={{ ...s.input, borderColor: t['--border'] }} value={form.durum} onChange={e => setForm({ ...form, durum: e.target.value })}>
                  <option value="aktif">Aktif</option>
                  <option value="tamamlandi">Tamamlandı</option>
                  <option value="donduruldu">Donduruldu</option>
                </select>
              </div>
              <div style={s.fGrup}>
                <label style={{ ...s.etiket, color: t['--text-secondary'] }}>Lokasyon</label>
                <input style={{ ...s.input, borderColor: t['--border'] }} value={form.lokasyon || ''} onChange={e => setForm({ ...form, lokasyon: e.target.value })} placeholder="İl / İlçe" />
              </div>
              <div style={s.fGrup}>
                <label style={{ ...s.etiket, color: t['--text-secondary'] }}>Başlangıç</label>
                <input type="date" style={{ ...s.input, borderColor: t['--border'] }} value={form.baslangic || ''} onChange={e => setForm({ ...form, baslangic: e.target.value })} />
              </div>
              <div style={s.fGrup}>
                <label style={{ ...s.etiket, color: t['--text-secondary'] }}>Teslim Tarihi</label>
                <input type="date" style={{ ...s.input, borderColor: t['--border'] }} value={form.teslim || ''} onChange={e => setForm({ ...form, teslim: e.target.value })} />
              </div>
            </div>

            {/* Tipe Özgü Alanlar */}
            {TIP[form.tip]?.alanlar?.length > 0 && (
              <>
                <div style={{ fontSize: 12, fontWeight: 700, color: TIP[form.tip].renk, margin: '14px 0 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{TIP[form.tip].ikon}</span>
                  <span>{TIP[form.tip].label} — Teknik Bilgiler</span>
                </div>
                <div style={s.fGrid}>
                  {TIP[form.tip].alanlar.map(alan => (
                    <div key={alan.key} style={s.fGrup}>
                      <label style={{ ...s.etiket, color: t['--text-secondary'] }}>{alan.label}</label>
                      <FormAlan alan={alan} form={form} setForm={setForm} t={t} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Finansal Bilgiler */}
            <div style={{ fontSize: 12, fontWeight: 700, color: t['--text-secondary'], margin: '14px 0 8px' }}>💰 Finansal Bilgiler</div>
            <div style={s.fGrid}>
              {[
                { key: 'arsaMaliyeti', label: 'Arsa Maliyeti (₺)' },
                { key: 'toplamButce',  label: 'Toplam Bütçe (₺)' },
                { key: 'kredi',        label: 'Banka Kredisi (₺)' },
                { key: 'ozkaynak',     label: 'Özkaynak (₺)' },
              ].map(f => (
                <div key={f.key} style={s.fGrup}>
                  <label style={{ ...s.etiket, color: t['--text-secondary'] }}>{f.label}</label>
                  <TutarInput value={form[f.key]} onChange={v => setForm({ ...form, [f.key]: v })} t={t} />
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setForm(null)} style={{ ...s.kBtn, padding: '8px 20px', background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>
                İptal
              </button>
              <button onClick={kaydet} style={{ ...s.kBtn, padding: '8px 24px', background: TIP[form.tip]?.renk || t['--accent'], color: '#fff' }}>
                {form.id ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:   { flex: 1, overflow: 'auto', padding: 20 },
  ustBar:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  baslik:  { fontSize: 16, fontWeight: 700 },
  buton:   { padding: '8px 18px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' },
  kartGrid:{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 },
  projeKart:{ borderRadius: 12, padding: '14px 16px' },
  infoGrid:{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  infoItem:{ display: 'flex', flexDirection: 'column', gap: 2 },
  kBtn:    { padding: '6px 12px', borderRadius: 7, border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:   { borderRadius: 14, padding: '24px 26px', width: '92%', maxWidth: 700, maxHeight: '88vh', overflowY: 'auto' },
  mBaslik: { fontSize: 15, fontWeight: 700, marginBottom: 14 },
  fGrid:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  fGrup:   { display: 'flex', flexDirection: 'column', gap: 5 },
  etiket:  { fontSize: 12, fontWeight: 500 },
  input:   { padding: '8px 10px', borderRadius: 8, border: '1px solid', outline: 'none', fontSize: 13, background: '#f8fafc', boxSizing: 'border-box' },
}
