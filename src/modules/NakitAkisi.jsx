import { useApp } from '../contexts/AppContext'
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Area, AreaChart,
} from 'recharts'

const fmt  = n => '₺' + (n || 0).toLocaleString('tr-TR')
const fmtK = n => {
  if (Math.abs(n) >= 1000000) return '₺' + (n / 1000000).toFixed(1) + 'M'
  if (Math.abs(n) >= 1000)    return '₺' + (n / 1000).toFixed(0) + 'K'
  return fmt(n)
}

function aySirali(tarihler) {
  const aylar = [...new Set(tarihler)].sort()
  return aylar
}

export default function NakitAkisi() {
  const { veri, aktifProjeId, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]

  const projeId    = aktifProjeId === 'hepsi' ? null : aktifProjeId
  const harcamalar = projeId ? veri.harcamalar.filter(h => h.projeId === projeId) : veri.harcamalar
  const tahsilatlar= projeId ? veri.tahsilatlar.filter(t => t.projeId === projeId) : veri.tahsilatlar

  // Aylık gruplama
  const ayMap = {}
  harcamalar.forEach(h => {
    const ay = h.tarih.slice(0, 7)
    if (!ayMap[ay]) ayMap[ay] = { ay, giris: 0, cikis: 0 }
    ayMap[ay].cikis += h.tutar
  })
  tahsilatlar.forEach(tc => {
    const ay = tc.tarih.slice(0, 7)
    if (!ayMap[ay]) ayMap[ay] = { ay, giris: 0, cikis: 0 }
    ayMap[ay].giris += tc.tutar
  })

  const aylikVeri = Object.values(ayMap).sort((a, b) => a.ay.localeCompare(b.ay))

  let kumulatif = 0
  const kumulatifVeri = aylikVeri.map(a => {
    kumulatif += (a.giris - a.cikis)
    return { ...a, net: a.giris - a.cikis, kumulatif }
  })

  const toplamGiris  = tahsilatlar.reduce((a, t) => a + t.tutar, 0)
  const toplamCikis  = harcamalar.reduce((a, h) => a + h.tutar, 0)
  const netNakit     = toplamGiris - toplamCikis

  const kpiler = [
    { label: 'Toplam Giriş (Tahsilat)', val: fmtK(toplamGiris),  renk: t['--risk-iyi'] },
    { label: 'Toplam Çıkış (Harcama)',  val: fmtK(toplamCikis),  renk: t['--risk-kritik'] },
    { label: 'Net Nakit Pozisyonu',      val: fmtK(netNakit),     renk: netNakit >= 0 ? t['--risk-iyi'] : t['--risk-kritik'] },
    { label: 'Toplam İşlem',            val: `${aylikVeri.length} ay`, renk: t['--accent'] },
  ]

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* KPI */}
      <div style={s.kpiSatir}>
        {kpiler.map((k, i) => (
          <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
            <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Aylık Giriş / Çıkış */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, marginBottom: 14 }}>
        <div style={s.baslik(t)}>Aylık Nakit Giriş / Çıkış</div>
        {kumulatifVeri.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: t['--text-muted'] }}>Veri yok</div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={kumulatifVeri} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={t['--border']} />
              <XAxis dataKey="ay" tick={{ fontSize: 11, fill: t['--text-secondary'] }} />
              <YAxis tickFormatter={fmtK} tick={{ fontSize: 10, fill: t['--text-secondary'] }} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="giris"  name="Tahsilat" fill={t['--risk-iyi']}   radius={[4,4,0,0]} />
              <Bar dataKey="cikis"  name="Harcama"  fill={t['--grafik-1']}   radius={[4,4,0,0]} />
              <Line dataKey="net"   name="Net"      stroke={t['--accent']}   strokeWidth={2} dot={false} type="monotone" />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Kümülatif Nakit */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, marginBottom: 14 }}>
        <div style={s.baslik(t)}>Kümülatif Nakit Pozisyonu</div>
        {kumulatifVeri.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: t['--text-muted'] }}>Veri yok</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={kumulatifVeri} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="kumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"   stopColor={t['--accent']} stopOpacity={0.3} />
                  <stop offset="95%"  stopColor={t['--accent']} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={t['--border']} />
              <XAxis dataKey="ay" tick={{ fontSize: 11, fill: t['--text-secondary'] }} />
              <YAxis tickFormatter={fmtK} tick={{ fontSize: 10, fill: t['--text-secondary'] }} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Area dataKey="kumulatif" name="Kümülatif" stroke={t['--accent']} fill="url(#kumGrad)" strokeWidth={2} type="monotone" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Aylık Tablo */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
        <div style={s.baslik(t)}>Aylık Detay</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                {['Ay', 'Giriş (Tahsilat)', 'Çıkış (Harcama)', 'Net', 'Kümülatif'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kumulatifVeri.map((r, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                  <td style={{ padding: '9px 12px', color: t['--text-secondary'], fontWeight: 500 }}>{r.ay}</td>
                  <td style={{ padding: '9px 12px', color: t['--risk-iyi'],    fontWeight: 600 }}>{fmt(r.giris)}</td>
                  <td style={{ padding: '9px 12px', color: t['--risk-kritik'], fontWeight: 600 }}>{fmt(r.cikis)}</td>
                  <td style={{ padding: '9px 12px', color: r.net >= 0 ? t['--risk-iyi'] : t['--risk-kritik'], fontWeight: 700 }}>{fmt(r.net)}</td>
                  <td style={{ padding: '9px 12px', color: r.kumulatif >= 0 ? t['--text-primary'] : t['--risk-kritik'], fontWeight: 700 }}>{fmt(r.kumulatif)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

const s = {
  sayfa:   { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiSatir:{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 },
  kpiKart: { borderRadius: 10, padding: '12px 16px' },
  kart:    { borderRadius: 12, padding: '16px 18px' },
  baslik:  t => ({ fontSize: 14, fontWeight: 700, color: t['--text-primary'], marginBottom: 14 }),
}
