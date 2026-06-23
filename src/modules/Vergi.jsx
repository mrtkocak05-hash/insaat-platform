import { useState } from 'react'
import { useApp } from '../contexts/AppContext'

const fmt  = n => '₺' + (n || 0).toLocaleString('tr-TR')
const fmtK = n => {
  if (Math.abs(n) >= 1000000) return '₺' + (n / 1000000).toFixed(2) + 'M'
  if (Math.abs(n) >= 1000)    return '₺' + (n / 1000).toFixed(0) + 'K'
  return fmt(n)
}

export default function Vergi() {
  const { veri, aktifProjeId, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  const [sekme, setSekme] = useState('kdv')

  const projeId     = aktifProjeId === 'hepsi' ? null : aktifProjeId
  const harcamalar  = projeId ? veri.harcamalar.filter(h => h.projeId === projeId) : veri.harcamalar
  const satislar    = projeId ? veri.satislar.filter(s => s.projeId === projeId)   : veri.satislar
  const hakedisler  = projeId ? veri.hakedisler.filter(h => h.projeId === projeId) : veri.hakedisler

  // KDV hesapları
  const yuklenKdv     = harcamalar.reduce((a, h) => a + (h.kdvTutar || 0), 0)
  const hesaplananKdv = satislar.reduce((a, s) => {
    return a + (s.satisFiyati * (s.kdvOran || 0)) / 100
  }, 0)
  const devredenKdv   = Math.max(yuklenKdv - hesaplananKdv, 0)
  const odenmesiGerKdv= Math.max(hesaplananKdv - yuklenKdv, 0)

  // Aylık KDV
  const kdvAyMap = {}
  harcamalar.forEach(h => {
    const ay = h.tarih.slice(0, 7)
    if (!kdvAyMap[ay]) kdvAyMap[ay] = { ay, yuklen: 0, hesaplanan: 0 }
    kdvAyMap[ay].yuklen += (h.kdvTutar || 0)
  })
  satislar.forEach(s => {
    const ay = s.tarih.slice(0, 7)
    if (!kdvAyMap[ay]) kdvAyMap[ay] = { ay, yuklen: 0, hesaplanan: 0 }
    kdvAyMap[ay].hesaplanan += (s.satisFiyati * (s.kdvOran || 0)) / 100
  })
  const kdvAylik = Object.values(kdvAyMap).sort((a, b) => a.ay.localeCompare(b.ay))

  // Stopaj
  const toplamStopaj  = hakedisler.reduce((a, h) => a + (h.stopaj || 0), 0)
  const toplamTeminat = hakedisler.reduce((a, h) => a + (h.teminat || 0), 0)
  const odenenHak     = hakedisler.filter(h => h.odendi).reduce((a, h) => a + (h.hakedistutar || 0), 0)
  const bekleyenHak   = hakedisler.filter(h => !h.odendi).reduce((a, h) => a + (h.hakedistutar || 0), 0)

  // KDV oran dağılımı
  const kdvOranlari = {}
  satislar.forEach(s => {
    const oran = `%${s.kdvOran}`
    kdvOranlari[oran] = (kdvOranlari[oran] || 0) + s.satisFiyati
  })

  const kdvKpiler = [
    { label: 'Yüklenen KDV (Alınan)',      val: fmtK(yuklenKdv),      renk: t['--risk-iyi'],     alt: 'Alışlardan indirilecek' },
    { label: 'Hesaplanan KDV (Verilen)',    val: fmtK(hesaplananKdv),  renk: t['--risk-kritik'],  alt: 'Satışlardan ödenen' },
    { label: 'Devreden KDV',               val: fmtK(devredenKdv),    renk: t['--grafik-3'],     alt: 'Sonraki döneme devreden' },
    { label: 'Ödenecek KDV',               val: fmtK(odenmesiGerKdv), renk: t['--accent'],       alt: 'Beyan edilecek tutar' },
  ]

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* Sekmeler */}
      <div style={{ ...s.sekmeSatir, borderBottom: `2px solid ${t['--border']}`, marginBottom: 14 }}>
        {[['kdv', 'KDV Takibi'], ['stopaj', 'Stopaj & Teminat'], ['ozet', 'Vergi Özeti']].map(([id, label]) => (
          <button key={id} onClick={() => setSekme(id)} style={{
            ...s.sekme,
            borderBottom: sekme === id ? `2px solid ${t['--accent']}` : '2px solid transparent',
            color: sekme === id ? t['--accent'] : t['--text-secondary'],
            fontWeight: sekme === id ? 700 : 400,
          }}>{label}</button>
        ))}
      </div>

      {/* KDV SEKMESİ */}
      {sekme === 'kdv' && (
        <>
          <div style={s.kpiGrid}>
            {kdvKpiler.map((k, i) => (
              <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
                <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
                <div style={{ fontSize: 11, color: t['--text-muted'], marginTop: 2 }}>{k.alt}</div>
              </div>
            ))}
          </div>

          {/* Aylık KDV Tablosu */}
          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, marginBottom: 14 }}>
            <div style={s.baslik(t)}>Aylık KDV Takibi</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                    {['Dönem', 'Yüklenen KDV', 'Hesaplanan KDV', 'Fark'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {kdvAylik.map((r, i) => {
                    const fark = r.hesaplanan - r.yuklen
                    return (
                      <tr key={i} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                        <td style={{ padding: '9px 12px', color: t['--text-secondary'], fontWeight: 500 }}>{r.ay}</td>
                        <td style={{ padding: '9px 12px', color: t['--risk-iyi'],    fontWeight: 600 }}>{fmt(r.yuklen)}</td>
                        <td style={{ padding: '9px 12px', color: t['--risk-kritik'], fontWeight: 600 }}>{fmt(r.hesaplanan)}</td>
                        <td style={{ padding: '9px 12px', fontWeight: 700, color: fark > 0 ? t['--risk-kritik'] : t['--risk-iyi'] }}>
                          {fark > 0 ? `Ödenecek: ${fmt(fark)}` : `Devreden: ${fmt(Math.abs(fark))}`}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* KDV Oranları */}
          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
            <div style={s.baslik(t)}>Satışlarda KDV Oran Dağılımı</div>
            {Object.entries(kdvOranlari).length === 0 ? (
              <div style={{ color: t['--text-muted'], textAlign: 'center', padding: 20 }}>Satış verisi yok</div>
            ) : (
              Object.entries(kdvOranlari).map(([oran, tutar]) => (
                <div key={oran} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: t['--text-secondary'] }}>KDV {oran}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: t['--text-primary'] }}>{fmtK(tutar)}</span>
                  </div>
                  <div style={{ height: 8, background: t['--border'], borderRadius: 4 }}>
                    <div style={{ height: '100%', width: `${Math.min((tutar / (satislar.reduce((a, s) => a + s.satisFiyati, 0) || 1)) * 100, 100)}%`, background: t['--accent'], borderRadius: 4 }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* STOPAJ SEKMESİ */}
      {sekme === 'stopaj' && (
        <>
          <div style={s.kpiGrid}>
            {[
              { label: 'Toplam Hakediş',       val: fmtK(odenenHak + bekleyenHak), renk: t['--grafik-1'] },
              { label: 'Kesilen Stopaj (%3)',   val: fmtK(toplamStopaj),            renk: t['--risk-uyari'] },
              { label: 'Teminat Kesintisi (%5)',val: fmtK(toplamTeminat),           renk: t['--grafik-3'] },
              { label: 'Bekleyen Hakediş',      val: fmtK(bekleyenHak),             renk: t['--risk-kritik'] },
            ].map((k, i) => (
              <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
                <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
              </div>
            ))}
          </div>

          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
            <div style={s.baslik(t)}>Hakediş & Stopaj Detayı</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                    {['Taşeron', 'Dönem', 'Hakediş', 'Stopaj (%3)', 'Teminat (%5)', 'Net Ödeme', 'Durum'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hakedisler.map((h, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: t['--text-primary'] }}>{h.taseron}</td>
                      <td style={{ padding: '9px 12px', color: t['--text-secondary'] }}>{h.donem}</td>
                      <td style={{ padding: '9px 12px', color: t['--text-primary'] }}>{fmt(h.hakedistutar)}</td>
                      <td style={{ padding: '9px 12px', color: t['--risk-uyari'], fontWeight: 600 }}>{fmt(h.stopaj)}</td>
                      <td style={{ padding: '9px 12px', color: t['--text-secondary'] }}>{fmt(h.teminat)}</td>
                      <td style={{ padding: '9px 12px', fontWeight: 700, color: t['--risk-iyi'] }}>{fmt(h.netOdeme)}</td>
                      <td style={{ padding: '9px 12px' }}>
                        <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 20, background: h.odendi ? '#dcfce7' : '#fef9c3', color: h.odendi ? '#16a34a' : '#854d0e', fontWeight: 600 }}>
                          {h.odendi ? 'Ödendi' : 'Bekliyor'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ÖZET SEKMESİ */}
      {sekme === 'ozet' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            {
              baslik: 'KDV Durumu',
              satirlar: [
                ['Yüklenen KDV (Alınan)',   fmt(yuklenKdv),      t['--risk-iyi']],
                ['Hesaplanan KDV (Satış)',  fmt(hesaplananKdv),  t['--risk-kritik']],
                ['Devreden KDV',            fmt(devredenKdv),    t['--grafik-3']],
                ['Ödenecek KDV',            fmt(odenmesiGerKdv), t['--accent']],
              ],
            },
            {
              baslik: 'Stopaj Durumu',
              satirlar: [
                ['Toplam Hakediş',          fmt(odenenHak + bekleyenHak), t['--grafik-1']],
                ['Kesilen Stopaj (%3)',      fmt(toplamStopaj),            t['--risk-uyari']],
                ['Teminat Kesintisi (%5)',   fmt(toplamTeminat),           t['--grafik-3']],
                ['Bekleyen Ödeme',          fmt(bekleyenHak),             t['--risk-kritik']],
              ],
            },
          ].map((blok, bi) => (
            <div key={bi} style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
              <div style={s.baslik(t)}>{blok.baslik}</div>
              {blok.satirlar.map(([label, val, renk], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${t['--border']}` }}>
                  <span style={{ fontSize: 13, color: t['--text-secondary'] }}>{label}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: renk }}>{val}</span>
                </div>
              ))}
            </div>
          ))}

          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, gridColumn: '1 / -1' }}>
            <div style={s.baslik(t)}>Notlar</div>
            <div style={{ background: t['--bg-page'], borderRadius: 10, padding: '14px 16px', fontSize: 13, color: t['--text-secondary'], lineHeight: 1.7 }}>
              • KDV hesaplamaları giriş verilerinize göre otomatik yapılmaktadır.<br />
              • Hakediş stopajı yasal oran olan %3 üzerinden hesaplanmıştır.<br />
              • Beyan dönemlerine göre mali müşavirinizle birlikte değerlendirmeniz tavsiye edilir.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:    { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiGrid:  { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 },
  kpiKart:  { borderRadius: 10, padding: '12px 16px' },
  sekmeSatir:{ display: 'flex', gap: 0 },
  sekme:    { padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer' },
  kart:     { borderRadius: 12, padding: '16px 18px' },
  baslik:   t => ({ fontSize: 14, fontWeight: 700, color: t['--text-primary'], marginBottom: 14 }),
}
