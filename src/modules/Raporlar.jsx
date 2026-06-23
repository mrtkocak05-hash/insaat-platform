import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import * as XLSX from 'xlsx'

const fmt  = n => '₺' + (n || 0).toLocaleString('tr-TR')
const fmtK = n => {
  if (Math.abs(n) >= 1000000) return '₺' + (n / 1000000).toFixed(2) + 'M'
  if (Math.abs(n) >= 1000)    return '₺' + (n / 1000).toFixed(0) + 'K'
  return fmt(n)
}

function excelIndir(veriSatir, sutunlar, dosyaAdi) {
  const ws   = XLSX.utils.json_to_sheet(veriSatir)
  const wb   = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Rapor')
  XLSX.writeFile(wb, dosyaAdi + '.xlsx')
}

export default function Raporlar() {
  const { veri, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  const [sekme, setSekme] = useState('proje')

  // Proje bazlı özet
  const projeOzetler = veri.projeler.map(p => {
    const harc = veri.harcamalar.filter(h => h.projeId === p.id)
    const sats = veri.satislar.filter(s => s.projeId === p.id)
    const tahs = veri.tahsilatlar.filter(t => t.projeId === p.id)
    const haked = veri.hakedisler.filter(h => h.projeId === p.id)
    const topHarc  = harc.reduce((a, h) => a + h.tutar, 0)
    const topSats  = sats.reduce((a, s) => a + s.satisFiyati, 0)
    const topTahs  = tahs.reduce((a, tc) => a + tc.tutar, 0)
    const topKdv   = harc.reduce((a, h) => a + (h.kdvTutar || 0), 0)
    const topStopaj= haked.reduce((a, h) => a + (h.stopaj || 0), 0)
    const kar      = topSats - topHarc
    const karMarji = topSats > 0 ? (kar / topSats * 100).toFixed(1) : '0.0'
    const butKull  = p.toplamButce > 0 ? (topHarc / p.toplamButce * 100).toFixed(0) : 0
    return { proje: p, harc, sats, tahs, topHarc, topSats, topTahs, topKdv, topStopaj, kar, karMarji, butKull }
  })

  const konsolide = {
    topHarc:   projeOzetler.reduce((a, p) => a + p.topHarc, 0),
    topSats:   projeOzetler.reduce((a, p) => a + p.topSats, 0),
    topTahs:   projeOzetler.reduce((a, p) => a + p.topTahs, 0),
    topKdv:    projeOzetler.reduce((a, p) => a + p.topKdv, 0),
    topStopaj: projeOzetler.reduce((a, p) => a + p.topStopaj, 0),
    topButce:  veri.projeler.reduce((a, p) => a + (p.toplamButce || 0), 0),
  }

  function projeRaporuIndir() {
    const satirlar = projeOzetler.map(p => ({
      'Proje Adı':       p.proje.ad,
      'Lokasyon':        p.proje.lokasyon,
      'Durum':           p.proje.durum,
      'Toplam Bütçe':    p.proje.toplamButce,
      'Toplam Harcama':  p.topHarc,
      'Bütçe Kullanım %':p.butKull,
      'Toplam Satış':    p.topSats,
      'Tahsilat':        p.topTahs,
      'Tahmini Kar':     p.kar,
      'Kar Marjı %':     p.karMarji,
      'KDV (Yüklenen)':  p.topKdv,
      'Stopaj':          p.topStopaj,
    }))
    excelIndir(satirlar, [], `Proje_Ozet_Raporu_${new Date().toISOString().slice(0, 10)}`)
  }

  function harcamaRaporuIndir() {
    const satirlar = veri.harcamalar.map(h => {
      const proje = veri.projeler.find(p => p.id === h.projeId)
      return {
        'Proje':       proje?.ad || '',
        'Tarih':       h.tarih,
        'Kategori':    h.kategori,
        'Açıklama':    h.aciklama,
        'Tutar':       h.tutar,
        'KDV Oranı':   h.kdvOran,
        'KDV Tutarı':  h.kdvTutar,
        'Tedarikçi':   h.tedarikci,
        'Fatura No':   h.fatura,
        'Durum':       h.odendi ? 'Ödendi' : 'Bekliyor',
      }
    })
    excelIndir(satirlar, [], `Harcama_Raporu_${new Date().toISOString().slice(0, 10)}`)
  }

  function satisRaporuIndir() {
    const satirlar = veri.satislar.map(s => {
      const proje = veri.projeler.find(p => p.id === s.projeId)
      const tahsToplam = veri.tahsilatlar.filter(t => t.satisId === s.id).reduce((a, t) => a + t.tutar, 0)
      return {
        'Proje':         proje?.ad || '',
        'Daire No':      s.daireNo,
        'Tip':           s.tip,
        'Brüt m²':       s.brutM2,
        'Net m²':        s.netM2,
        'Satış Fiyatı':  s.satisFiyati,
        'KDV Oranı':     s.kdvOran,
        'Alıcı':         s.alici,
        'Satış Tarihi':  s.tarih,
        'Tahsilat':      tahsToplam,
        'Kalan':         s.satisFiyati - tahsToplam,
      }
    })
    excelIndir(satirlar, [], `Satis_Raporu_${new Date().toISOString().slice(0, 10)}`)
  }

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* Konsolide KPI */}
      <div style={s.kpiGrid}>
        {[
          { label: 'Toplam Bütçe',     val: fmtK(konsolide.topButce),  renk: t['--grafik-1'] },
          { label: 'Toplam Harcama',   val: fmtK(konsolide.topHarc),   renk: t['--risk-kritik'] },
          { label: 'Toplam Satış',     val: fmtK(konsolide.topSats),   renk: t['--risk-iyi'] },
          { label: 'Tahsilat',         val: fmtK(konsolide.topTahs),   renk: t['--grafik-3'] },
          { label: 'KDV (Yüklenen)',   val: fmtK(konsolide.topKdv),    renk: t['--accent'] },
          { label: 'Toplam Stopaj',    val: fmtK(konsolide.topStopaj), renk: t['--risk-uyari'] },
        ].map((k, i) => (
          <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
            <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sekmeler */}
      <div style={{ ...s.sekmeSatir, borderBottom: `2px solid ${t['--border']}`, marginBottom: 14 }}>
        {[['proje', 'Proje Özeti'], ['harcama', 'Harcama Raporu'], ['satis', 'Satış Raporu']].map(([id, label]) => (
          <button key={id} onClick={() => setSekme(id)} style={{
            ...s.sekme,
            borderBottom: sekme === id ? `2px solid ${t['--accent']}` : '2px solid transparent',
            color: sekme === id ? t['--accent'] : t['--text-secondary'],
            fontWeight: sekme === id ? 700 : 400,
          }}>{label}</button>
        ))}
      </div>

      {/* PROJE ÖZETİ */}
      {sekme === 'proje' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={s.baslik(t)}>Proje Bazlı Özet</span>
            <button onClick={projeRaporuIndir} style={{ ...s.buton, background: t['--risk-iyi'], color: '#fff' }}>⬇ Excel İndir</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Proje', 'Bütçe', 'Harcama', 'Kull.%', 'Satış', 'Tahsilat', 'Tahmini Kar', 'Kar Marjı', 'KDV', 'Stopaj'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projeOzetler.map((p, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                    <td style={{ padding: '9px 12px', fontWeight: 700, color: t['--text-primary'] }}>{p.proje.ad}</td>
                    <td style={{ padding: '9px 12px', color: t['--text-secondary'] }}>{fmtK(p.proje.toplamButce)}</td>
                    <td style={{ padding: '9px 12px', color: t['--grafik-1'] }}>{fmtK(p.topHarc)}</td>
                    <td style={{ padding: '9px 12px' }}>
                      <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 20, background: Number(p.butKull) > 80 ? '#fef2f2' : '#f0fdf4', color: Number(p.butKull) > 80 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>%{p.butKull}</span>
                    </td>
                    <td style={{ padding: '9px 12px', color: t['--risk-iyi'], fontWeight: 600 }}>{fmtK(p.topSats)}</td>
                    <td style={{ padding: '9px 12px', color: t['--grafik-3'] }}>{fmtK(p.topTahs)}</td>
                    <td style={{ padding: '9px 12px', fontWeight: 700, color: p.kar >= 0 ? t['--risk-iyi'] : t['--risk-kritik'] }}>{fmtK(p.kar)}</td>
                    <td style={{ padding: '9px 12px', color: t['--text-secondary'] }}>%{p.karMarji}</td>
                    <td style={{ padding: '9px 12px', color: t['--accent'] }}>{fmtK(p.topKdv)}</td>
                    <td style={{ padding: '9px 12px', color: t['--risk-uyari'] }}>{fmtK(p.topStopaj)}</td>
                  </tr>
                ))}
                {/* Toplam satırı */}
                <tr style={{ borderTop: `2px solid ${t['--border']}`, background: t['--bg-page'] }}>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--text-primary'] }}>TOPLAM</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--text-primary'] }}>{fmtK(konsolide.topButce)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--grafik-1'] }}>{fmtK(konsolide.topHarc)}</td>
                  <td />
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--risk-iyi'] }}>{fmtK(konsolide.topSats)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--grafik-3'] }}>{fmtK(konsolide.topTahs)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: (konsolide.topSats - konsolide.topHarc) >= 0 ? t['--risk-iyi'] : t['--risk-kritik'] }}>{fmtK(konsolide.topSats - konsolide.topHarc)}</td>
                  <td />
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--accent'] }}>{fmtK(konsolide.topKdv)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: t['--risk-uyari'] }}>{fmtK(konsolide.topStopaj)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HARCAMA RAPORU */}
      {sekme === 'harcama' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={s.baslik(t)}>Harcama Raporu ({veri.harcamalar.length} kayıt)</span>
            <button onClick={harcamaRaporuIndir} style={{ ...s.buton, background: t['--risk-iyi'], color: '#fff' }}>⬇ Excel İndir</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Proje', 'Tarih', 'Kategori', 'Açıklama', 'Tutar', 'KDV%', 'KDV Tutarı', 'Tedarikçi', 'Durum'].map(h => (
                    <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {veri.harcamalar.map((h, i) => {
                  const proje = veri.projeler.find(p => p.id === h.projeId)
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                      <td style={{ padding: '7px 10px', fontSize: 11, color: t['--text-muted'] }}>{proje?.ad}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{h.tarih}</td>
                      <td style={{ padding: '7px 10px' }}><span style={{ fontSize: 10, background: t['--bg-page'], padding: '2px 6px', borderRadius: 4, color: t['--text-secondary'] }}>{h.kategori}</span></td>
                      <td style={{ padding: '7px 10px', color: t['--text-primary'] }}>{h.aciklama}</td>
                      <td style={{ padding: '7px 10px', fontWeight: 600, color: t['--text-primary'] }}>{fmt(h.tutar)}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>%{h.kdvOran}</td>
                      <td style={{ padding: '7px 10px', color: t['--accent'] }}>{fmt(h.kdvTutar)}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{h.tedarikci}</td>
                      <td style={{ padding: '7px 10px' }}><span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: h.odendi ? '#dcfce7' : '#fef9c3', color: h.odendi ? '#16a34a' : '#854d0e', fontWeight: 600 }}>{h.odendi ? 'Ödendi' : 'Bekliyor'}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SATIŞ RAPORU */}
      {sekme === 'satis' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={s.baslik(t)}>Satış Raporu ({veri.satislar.length} kayıt)</span>
            <button onClick={satisRaporuIndir} style={{ ...s.buton, background: t['--risk-iyi'], color: '#fff' }}>⬇ Excel İndir</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Proje', 'Daire No', 'Tip', 'Brüt m²', 'Net m²', 'Satış Fiyatı', 'KDV%', 'Alıcı', 'Tarih', 'Tahsilat', 'Kalan'].map(h => (
                    <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {veri.satislar.map((s, i) => {
                  const proje = veri.projeler.find(p => p.id === s.projeId)
                  const tahs  = veri.tahsilatlar.filter(tc => tc.satisId === s.id).reduce((a, tc) => a + tc.tutar, 0)
                  const kalan = s.satisFiyati - tahs
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                      <td style={{ padding: '7px 10px', fontSize: 11, color: t['--text-muted'] }}>{proje?.ad}</td>
                      <td style={{ padding: '7px 10px', fontWeight: 600, color: t['--text-primary'] }}>{s.daireNo}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{s.tip}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{s.brutM2}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{s.netM2}</td>
                      <td style={{ padding: '7px 10px', fontWeight: 600, color: t['--text-primary'] }}>{fmt(s.satisFiyati)}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>%{s.kdvOran}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{s.alici}</td>
                      <td style={{ padding: '7px 10px', color: t['--text-secondary'] }}>{s.tarih}</td>
                      <td style={{ padding: '7px 10px', color: t['--risk-iyi'], fontWeight: 600 }}>{fmt(tahs)}</td>
                      <td style={{ padding: '7px 10px', color: kalan > 0 ? t['--risk-kritik'] : t['--risk-iyi'], fontWeight: 600 }}>{fmt(kalan)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:     { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiGrid:   { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 14 },
  kpiKart:   { borderRadius: 10, padding: '12px 16px' },
  sekmeSatir:{ display: 'flex', gap: 0 },
  sekme:     { padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer' },
  kart:      { borderRadius: 12, padding: '16px 18px' },
  baslik:    t => ({ fontSize: 14, fontWeight: 700, color: t['--text-primary'], marginBottom: 0 }),
  buton:     { padding: '7px 16px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' },
}
