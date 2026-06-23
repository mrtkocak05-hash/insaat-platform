import { useApp } from '../contexts/AppContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

const fmt = n => '₺' + (n || 0).toLocaleString('tr-TR')
const fmtK = n => {
  if (Math.abs(n) >= 1000000) return '₺' + (n / 1000000).toFixed(1) + 'M'
  if (Math.abs(n) >= 1000) return '₺' + (n / 1000).toFixed(0) + 'K'
  return fmt(n)
}

function KPIKart({ ikon, baslik, deger, alt, renk, tema }) {
  const t = tema
  return (
    <div style={{ ...s.kpiKart, background: t['--bg-card'], borderLeft: `4px solid ${renk}`, border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${renk}` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 12, color: t['--text-secondary'], fontWeight: 500, marginBottom: 6 }}>{baslik}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: t['--text-primary'] }}>{deger}</div>
          {alt && <div style={{ fontSize: 11, color: t['--text-muted'], marginTop: 4 }}>{alt}</div>}
        </div>
        <div style={{ fontSize: 24, opacity: 0.8 }}>{ikon}</div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { veri, aktifProjeId, aktifProje, konsolide, tema, TEMALAR, setAktifProje } = useApp()
  const t = TEMALAR[tema]
  const hepsi = aktifProjeId === 'hepsi' || !aktifProjeId

  // Seçili proje hesapları
  const filtrePrjId = hepsi ? null : aktifProjeId
  const harcamalar = filtrePrjId ? veri.harcamalar.filter(h => h.projeId === filtrePrjId) : veri.harcamalar
  const satislar   = filtrePrjId ? veri.satislar.filter(s => s.projeId === filtrePrjId)   : veri.satislar
  const tahsilatlar = filtrePrjId ? veri.tahsilatlar.filter(t => t.projeId === filtrePrjId) : veri.tahsilatlar

  const toplamHarcama  = harcamalar.reduce((t, h) => t + h.tutar, 0)
  const toplamSatis    = satislar.reduce((t, s) => t + s.satisFiyati, 0)
  const toplamTahsilat = tahsilatlar.reduce((t, tc) => t + tc.tutar, 0)
  const butce          = hepsi ? konsolide.toplamYatirim : (aktifProje?.toplamButce || 0)
  const tahminiKar     = toplamSatis - toplamHarcama
  const karMarji       = toplamSatis > 0 ? ((tahminiKar / toplamSatis) * 100).toFixed(1) : 0
  const tahsilatOrani  = toplamSatis > 0 ? ((toplamTahsilat / toplamSatis) * 100).toFixed(0) : 0
  const butceKullanim  = butce > 0 ? ((toplamHarcama / butce) * 100).toFixed(0) : 0

  // Proje karşılaştırma grafiği
  const grafikVeri = veri.projeler.map(p => {
    const ph = veri.harcamalar.filter(h => h.projeId === p.id).reduce((t, h) => t + h.tutar, 0)
    const ps = veri.satislar.filter(s => s.projeId === p.id).reduce((t, s) => t + s.satisFiyati, 0)
    return { ad: p.ad.split(' ').slice(0, 2).join(' '), harcama: ph, satis: ps, butce: p.toplamButce }
  })

  // Kategori bazlı harcama
  const kategoriler = {}
  harcamalar.forEach(h => {
    kategoriler[h.kategori] = (kategoriler[h.kategori] || 0) + h.tutar
  })
  const kategoriGrafik = Object.entries(kategoriler)
    .map(([k, v]) => ({ isim: k.split('-')[1] || k, tutar: v }))
    .sort((a, b) => b.tutar - a.tutar)
    .slice(0, 6)

  // Uyarılar
  const uyarilar = []
  veri.projeler.forEach(p => {
    const bph = veri.harcamalar.filter(h => h.projeId === p.id).reduce((t, h) => t + h.tutar, 0)
    if (p.toplamButce > 0 && bph / p.toplamButce > 0.8)
      uyarilar.push({ tip: 'uyari', mesaj: `${p.ad}: Bütçenin %${((bph/p.toplamButce)*100).toFixed(0)}'i kullanıldı` })
    const gec = new Date(p.teslim) < new Date()
    if (gec) uyarilar.push({ tip: 'kritik', mesaj: `${p.ad}: Teslim tarihi geçmiş!` })
  })

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* KPI Satırı */}
      <div style={s.kpiGrid}>
        <KPIKart ikon="💰" baslik={hepsi ? 'Toplam Bütçe' : 'Proje Bütçesi'} deger={fmtK(butce)} alt={`${butceKullanim}% kullanıldı`} renk={t['--accent']} tema={t} />
        <KPIKart ikon="🏗" baslik="Toplam Harcama" deger={fmtK(toplamHarcama)} alt={`Bütçeden: %${butceKullanim}`} renk={t['--grafik-1']} tema={t} />
        <KPIKart ikon="🏠" baslik="Toplam Satış" deger={fmtK(toplamSatis)} alt={`${satislar.length} bağımsız bölüm`} renk={t['--risk-iyi']} tema={t} />
        <KPIKart ikon="💵" baslik="Tahsilat" deger={fmtK(toplamTahsilat)} alt={`%${tahsilatOrani} tahsil edildi`} renk={t['--grafik-3']} tema={t} />
        <KPIKart ikon="📈" baslik="Tahmini Kar" deger={fmtK(tahminiKar)} alt={`Kar marjı: %${karMarji}`} renk={tahminiKar > 0 ? t['--risk-iyi'] : t['--risk-kritik']} tema={t} />
        <KPIKart ikon="📁" baslik="Aktif Proje" deger={konsolide.aktifProjeSayisi} alt={`${veri.projeler.length} toplam proje`} renk={t['--accent']} tema={t} />
      </div>

      <div style={s.altGrid}>
        {/* Proje Karşılaştırma */}
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ ...s.kartBaslik, color: t['--text-primary'] }}>Proje Maliyet Karşılaştırması</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={grafikVeri} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={t['--border']} />
              <XAxis dataKey="ad" tick={{ fontSize: 11, fill: t['--text-secondary'] }} />
              <YAxis tickFormatter={v => fmtK(v)} tick={{ fontSize: 10, fill: t['--text-secondary'] }} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="butce" fill={t['--border']} name="Bütçe" radius={[4,4,0,0]} />
              <Bar dataKey="harcama" fill={t['--grafik-1']} name="Harcama" radius={[4,4,0,0]} />
              <Bar dataKey="satis" fill={t['--accent']} name="Satış" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Kategori Harcamaları */}
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ ...s.kartBaslik, color: t['--text-primary'] }}>Harcama Kategorileri</div>
          {kategoriGrafik.length === 0 ? (
            <div style={{ color: t['--text-muted'], textAlign: 'center', padding: 40 }}>Harcama verisi yok</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              {kategoriGrafik.map((k, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: t['--text-secondary'] }}>{k.isim}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: t['--text-primary'] }}>{fmtK(k.tutar)}</span>
                  </div>
                  <div style={{ height: 6, background: t['--border'], borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${Math.min((k.tutar / (kategoriGrafik[0]?.tutar || 1)) * 100, 100)}%`, background: t['--accent'], borderRadius: 3 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Proje Listesi */}
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, gridColumn: '1 / -1' }}>
          <div style={{ ...s.kartBaslik, color: t['--text-primary'] }}>Projeler</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Proje Adı', 'Lokasyon', 'Durum', 'Bütçe', 'Harcama', 'Satış', 'Teslim'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {veri.projeler.map(p => {
                  const ph = veri.harcamalar.filter(h => h.projeId === p.id).reduce((t, h) => t + h.tutar, 0)
                  const ps = veri.satislar.filter(s => s.projeId === p.id).reduce((t, s) => t + s.satisFiyati, 0)
                  return (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${t['--border']}`, cursor: 'pointer' }}
                      onClick={() => setAktifProje(p.id)}
                      onMouseEnter={e => e.currentTarget.style.background = t['--bg-page']}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: t['--text-primary'] }}>{p.ad}</td>
                      <td style={{ padding: '10px 12px', color: t['--text-secondary'] }}>{p.lokasyon}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 20, background: p.durum === 'aktif' ? '#dcfce7' : '#f3f4f6', color: p.durum === 'aktif' ? '#16a34a' : '#6b7280', fontWeight: 600 }}>
                          {p.durum === 'aktif' ? 'Aktif' : 'Tamamlandı'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', color: t['--text-primary'] }}>{fmtK(p.toplamButce)}</td>
                      <td style={{ padding: '10px 12px', color: t['--text-primary'] }}>{fmtK(ph)}</td>
                      <td style={{ padding: '10px 12px', color: t['--risk-iyi'], fontWeight: 600 }}>{fmtK(ps)}</td>
                      <td style={{ padding: '10px 12px', color: t['--text-secondary'] }}>{new Date(p.teslim).toLocaleDateString('tr-TR')}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Uyarılar */}
        {uyarilar.length > 0 && (
          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, gridColumn: '1 / -1' }}>
            <div style={{ ...s.kartBaslik, color: t['--text-primary'] }}>Uyarılar</div>
            {uyarilar.map((u, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span>{u.tip === 'kritik' ? '🔴' : '🟡'}</span>
                <span style={{ color: t['--text-primary'], fontSize: 13 }}>{u.mesaj}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  sayfa:     { flex: 1, overflow: 'auto', padding: 20 },
  kpiGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 16 },
  kpiKart:   { padding: '14px 16px', borderRadius: 12 },
  altGrid:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  kart:      { borderRadius: 12, padding: '16px 20px' },
  kartBaslik:{ fontSize: 14, fontWeight: 700, marginBottom: 12 },
}
