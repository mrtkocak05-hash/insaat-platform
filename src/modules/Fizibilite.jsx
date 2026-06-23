import { useApp } from '../contexts/AppContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'

const fmt  = n => '₺' + (n || 0).toLocaleString('tr-TR')
const fmtK = n => {
  if (Math.abs(n) >= 1000000) return '₺' + (n / 1000000).toFixed(2) + 'M'
  if (Math.abs(n) >= 1000)    return '₺' + (n / 1000).toFixed(0) + 'K'
  return fmt(n)
}

export default function Fizibilite() {
  const { veri, aktifProjeId, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]

  const projeId = aktifProjeId === 'hepsi' ? veri.projeler[0]?.id : aktifProjeId
  const proje   = veri.projeler.find(p => p.id === projeId) || veri.projeler[0]

  if (!proje) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t['--text-muted'] }}>
      Proje bulunamadı.
    </div>
  )

  const harcamalar = veri.harcamalar.filter(h => h.projeId === proje.id)
  const satislar   = veri.satislar.filter(s => s.projeId === proje.id)

  const toplamHarcama = harcamalar.reduce((a, h) => a + h.tutar, 0)
  const toplamSatis   = satislar.reduce((a, s) => a + s.satisFiyati, 0)
  const arsaMaliyeti  = proje.arsaMaliyeti || 0
  const toplamButce   = proje.toplamButce  || 0
  const insaatM2      = proje.insaatM2     || 1
  const bb            = proje.bagimsizBolum|| 1

  const insMaliyet        = toplamButce - arsaMaliyeti
  const birimInsMaliyet   = insMaliyet / insaatM2
  const satisOrtalama     = satislar.length > 0 ? toplamSatis / satislar.length : 0
  const tahminiToplamGelir= satisOrtalama > 0 ? satisOrtalama * bb : toplamSatis
  const tahminiKar        = tahminiToplamGelir - toplamButce
  const karMarji          = tahminiToplamGelir > 0 ? (tahminiKar / tahminiToplamGelir * 100) : 0
  const roi               = toplamButce > 0 ? (tahminiKar / toplamButce * 100) : 0
  const satisYuzdesi      = bb > 0 ? (satislar.length / bb * 100) : 0

  const kpiler = [
    { label: 'Toplam Bütçe',          val: fmtK(toplamButce),          renk: t['--grafik-1'] },
    { label: 'Tahmini Toplam Gelir',   val: fmtK(tahminiToplamGelir),   renk: t['--risk-iyi'] },
    { label: 'Tahmini Kar / Zarar',    val: fmtK(tahminiKar),           renk: tahminiKar >= 0 ? t['--risk-iyi'] : t['--risk-kritik'] },
    { label: 'Kar Marjı',              val: `%${karMarji.toFixed(1)}`,   renk: t['--accent'] },
    { label: 'ROI',                    val: `%${roi.toFixed(1)}`,        renk: t['--grafik-3'] },
    { label: 'Birim İnş. Maliyeti',    val: fmt(Math.round(birimInsMaliyet)) + '/m²', renk: t['--grafik-2'] },
  ]

  const grafik = [
    { isim: 'Arsa',     tutar: arsaMaliyeti },
    { isim: 'İnşaat',   tutar: insMaliyet },
    { isim: 'Gelir',    tutar: tahminiToplamGelir },
    { isim: 'Kar',      tutar: Math.max(tahminiKar, 0) },
  ]
  const grafRenkler = [t['--grafik-1'], t['--accent'], t['--risk-iyi'], t['--grafik-3']]

  const params = [
    ['Lokasyon',       proje.lokasyon],
    ['Arsa Alanı',     `${(proje.arsaM2 || 0).toLocaleString('tr-TR')} m²`],
    ['İnşaat Alanı',   `${insaatM2.toLocaleString('tr-TR')} m²`],
    ['Kat Adedi',      `${proje.katAdet} kat`],
    ['Bağımsız Bölüm', `${bb} adet`],
    ['Kredi',          fmtK(proje.kredi)],
    ['Özkaynek',       fmtK(proje.ozkaynak)],
    ['Başlangıç',      proje.baslangic],
    ['Teslim',         proje.teslim],
  ]

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* Başlık */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <span style={{ fontSize: 22 }}>📐</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: t['--text-primary'] }}>{proje.ad} — Fizibilite Analizi</div>
          <div style={{ fontSize: 12, color: t['--text-muted'] }}>
            {proje.lokasyon} · {insaatM2.toLocaleString('tr-TR')} m² · {bb} bağımsız bölüm
          </div>
        </div>
      </div>

      {/* KPI */}
      <div style={s.kpiGrid}>
        {kpiler.map((k, i) => (
          <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
            <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
          </div>
        ))}
      </div>

      <div style={s.altGrid}>
        {/* Grafik */}
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={s.baslik(t)}>Maliyet — Gelir Karşılaştırması</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={grafik} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={t['--border']} />
              <XAxis dataKey="isim" tick={{ fontSize: 12, fill: t['--text-secondary'] }} />
              <YAxis tickFormatter={fmtK} tick={{ fontSize: 10, fill: t['--text-secondary'] }} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="tutar" radius={[6, 6, 0, 0]} name="Tutar">
                {grafik.map((_, i) => <Cell key={i} fill={grafRenkler[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Satış Durumu */}
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={s.baslik(t)}>Satış Durumu</div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: t['--text-secondary'] }}>Satılan Daire</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: t['--text-primary'] }}>{satislar.length} / {bb}</span>
            </div>
            <div style={{ height: 12, background: t['--border'], borderRadius: 6 }}>
              <div style={{ height: '100%', width: `${Math.min(satisYuzdesi, 100)}%`, background: t['--risk-iyi'], borderRadius: 6 }} />
            </div>
            <div style={{ fontSize: 11, color: t['--text-muted'], marginTop: 4 }}>%{satisYuzdesi.toFixed(0)} satış tamamlandı</div>
          </div>
          <div style={{ borderTop: `1px solid ${t['--border']}`, paddingTop: 12 }}>
            {[
              { label: 'Gerçekleşen Harcama', val: fmtK(toplamHarcama), renk: t['--grafik-1'] },
              { label: 'Gerçekleşen Satış',   val: fmtK(toplamSatis),   renk: t['--risk-iyi'] },
              { label: 'Ortalama Daire Fiyatı', val: fmtK(satisOrtalama), renk: t['--accent'] },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span style={{ fontSize: 12, color: t['--text-secondary'] }}>{item.label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: item.renk }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Proje Parametreleri */}
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, gridColumn: '1 / -1' }}>
          <div style={s.baslik(t)}>Proje Parametreleri</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px 24px' }}>
            {params.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span style={{ fontSize: 12, color: t['--text-secondary'] }}>{k}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: t['--text-primary'] }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const s = {
  sayfa:   { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 14 },
  kpiKart: { borderRadius: 10, padding: '12px 16px' },
  altGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  kart:    { borderRadius: 12, padding: '16px 18px' },
  baslik:  t => ({ fontSize: 14, fontWeight: 700, color: t['--text-primary'], marginBottom: 14 }),
}
