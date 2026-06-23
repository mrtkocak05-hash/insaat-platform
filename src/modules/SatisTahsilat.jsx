import { useState, useEffect } from 'react'
import { useApp } from '../contexts/AppContext'
import { idUret } from '../store/veri'

const fmt = n => '₺' + (n || 0).toLocaleString('tr-TR')

const BOSLUK_SATIS = {
  daireNo: '', tip: '2+1', brutM2: '', netM2: '', satisFiyati: '',
  kdvOran: 1, alici: '', tarih: new Date().toISOString().slice(0, 10),
  durum: 'satildi', tapuTarihi: '',
}
const BOSLUK_TAH = {
  satisId: '', tarih: new Date().toISOString().slice(0, 10),
  tutar: '', tip: 'pesinat', aciklama: '',
}

const ANIMASYON = `
@keyframes pulse-bos {
  0%,100% { box-shadow: 0 0 0 0 rgba(59,130,246,0.5); }
  50%      { box-shadow: 0 0 0 8px rgba(59,130,246,0); }
}
@keyframes pulse-op {
  0%,100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.5); }
  50%      { box-shadow: 0 0 0 8px rgba(245,158,11,0); }
}
@keyframes fadeUp {
  from { opacity:0; transform:translateY(12px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes slideRight {
  from { opacity:0; transform:translateX(20px); }
  to   { opacity:1; transform:translateX(0); }
}
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position:  200% 0; }
}
`

function binaUretUnits(proje, satislar) {
  if (!proje) return []
  const kat = proje.katAdet || 5
  const toplamDaire = proje.bagimsizBolum || 20
  const dairePKat = Math.ceil(toplamDaire / kat)
  const units = []
  for (let k = kat; k >= 1; k--) {
    for (let d = 1; d <= dairePKat; d++) {
      const no = `${String.fromCharCode(64 + Math.ceil(d / 4))}-${k}0${((d - 1) % 4) + 1}`
      const satis = satislar.find(s => s.daireNo === no)
      units.push({ no, kat: k, daire: d, satis })
    }
  }
  return units
}

export default function SatisTahsilat() {
  const { veri, veriGuncelle, aktifProjeId, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  const [sekme, setSekme] = useState('bina')
  const [form, setForm] = useState(null)
  const [tahForm, setTahForm] = useState(null)
  const [secilenUnit, setSecilenUnit] = useState(null)
  const [animKey, setAnimKey] = useState(0)

  const projeId   = aktifProjeId === 'hepsi' ? null : aktifProjeId
  const satislar  = projeId ? veri.satislar.filter(s => s.projeId === projeId) : veri.satislar
  const tahsilatlar = projeId ? veri.tahsilatlar.filter(t => t.projeId === projeId) : veri.tahsilatlar
  const aktifProje  = veri.projeler.find(p => p.id === projeId) || veri.projeler[0]

  const toplamSatis    = satislar.reduce((a, s) => a + s.satisFiyati, 0)
  const toplamTahsilat = tahsilatlar.reduce((a, tc) => a + tc.tutar, 0)
  const bekleyen       = toplamSatis - toplamTahsilat
  const tahOran        = toplamSatis > 0 ? ((toplamTahsilat / toplamSatis) * 100).toFixed(0) : 0

  const satilanlar   = satislar.filter(s => s.durum === 'satildi').length
  const opsiyonlular = satislar.filter(s => s.durum === 'opsiyonlu').length
  const toplamDaire  = aktifProje?.bagimsizBolum || 0
  const boslar       = Math.max(0, toplamDaire - satilanlar - opsiyonlular)

  const units = binaUretUnits(aktifProje, satislar)
  const katlar = [...new Set(units.map(u => u.kat))].sort((a, b) => b - a)

  useEffect(() => { setAnimKey(k => k + 1); setSecilenUnit(null) }, [aktifProjeId])

  function satisKaydet() {
    if (!form.daireNo || !form.satisFiyati) return
    const prjId = projeId || veri.projeler[0]?.id
    if (!prjId) return alert('Proje seçin')
    const kayit = { ...form, id: form.id || idUret(), projeId: prjId, satisFiyati: Number(form.satisFiyati), brutM2: Number(form.brutM2), netM2: Number(form.netM2), kdvOran: Number(form.kdvOran) }
    const yeni = form.id ? veri.satislar.map(s => s.id === form.id ? kayit : s) : [...veri.satislar, kayit]
    veriGuncelle({ ...veri, satislar: yeni })
    setForm(null)
    setSecilenUnit(null)
  }

  function satisSil(id) {
    if (!confirm('Silinsin mi?')) return
    veriGuncelle({ ...veri, satislar: veri.satislar.filter(s => s.id !== id), tahsilatlar: veri.tahsilatlar.filter(t => t.satisId !== id) })
    setSecilenUnit(null)
  }

  function tahKaydet() {
    if (!tahForm.tutar) return
    const prjId = projeId || veri.projeler[0]?.id
    const kayit = { ...tahForm, id: tahForm.id || idUret(), projeId: prjId, tutar: Number(tahForm.tutar) }
    veriGuncelle({ ...veri, tahsilatlar: [...veri.tahsilatlar, kayit] })
    setTahForm(null)
  }

  const secUnit = secilenUnit
  const secSatis = secUnit?.satis
  const secTahsilatlar = secSatis ? tahsilatlar.filter(tc => tc.satisId === secSatis.id) : []
  const secTahToplam   = secTahsilatlar.reduce((a, tc) => a + tc.tutar, 0)

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      <style>{ANIMASYON}</style>

      {/* KPI */}
      <div style={s.kpiSatir}>
        {[
          { label: 'Toplam Satış',     val: fmt(toplamSatis),    renk: t['--risk-iyi'] },
          { label: 'Tahsilat',         val: fmt(toplamTahsilat), renk: t['--accent'] },
          { label: 'Bekleyen',         val: fmt(bekleyen),       renk: bekleyen > 0 ? t['--risk-uyari'] : t['--risk-iyi'] },
          { label: 'Tahsilat Oranı',   val: `%${tahOran}`,       renk: t['--grafik-3'] },
        ].map((k, i) => (
          <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
            <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sekmeler */}
      <div style={{ display: 'flex', borderBottom: `2px solid ${t['--border']}`, marginBottom: 14 }}>
        {[['bina', '🏢 Bina Görünümü'], ['satislar', 'Satış Listesi'], ['tahsilatlar', 'Tahsilatlar'], ['durum', 'Özet']].map(([id, label]) => (
          <button key={id} onClick={() => setSekme(id)} style={{
            padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer',
            borderBottom: sekme === id ? `2px solid ${t['--accent']}` : '2px solid transparent',
            color: sekme === id ? t['--accent'] : t['--text-secondary'],
            fontWeight: sekme === id ? 700 : 400,
          }}>{label}</button>
        ))}
      </div>

      {/* ── BİNA GÖRÜNÜMÜ ── */}
      {sekme === 'bina' && (
        <div style={{ display: 'flex', gap: 14, minHeight: 0 }}>
          {/* Bina grid */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Başlık */}
            <div style={{ background: 'linear-gradient(135deg,#1e3a5f 0%,#0f2444 100%)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>🏗 {aktifProje?.ad || 'Proje'}</div>
                <div style={{ fontSize: 12, color: '#94b8d8', marginTop: 2 }}>{aktifProje?.katAdet} Kat · {aktifProje?.bagimsizBolum} Bağımsız Bölüm · {aktifProje?.lokasyon}</div>
              </div>
              <button onClick={() => setForm({ ...BOSLUK_SATIS })} style={{ background: t['--accent'], color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ Satış Ekle</button>
            </div>

            {/* Legend */}
            <div style={{ background: '#0f2444', padding: '8px 20px', display: 'flex', gap: 20, alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              {[
                { renk: '#16a34a', bg: '#dcfce7', label: `Satıldı (${satilanlar})` },
                { renk: '#d97706', bg: '#fef3c7', label: `Opsiyonlu (${opsiyonlular})` },
                { renk: '#3b82f6', bg: '#dbeafe', label: `Boş (${boslar})` },
              ].map((l, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 14, height: 14, borderRadius: 3, background: l.bg, border: `2px solid ${l.renk}` }} />
                  <span style={{ fontSize: 11, color: '#94b8d8', fontWeight: 600 }}>{l.label}</span>
                </div>
              ))}
              <div style={{ marginLeft: 'auto', fontSize: 11, color: '#94b8d8' }}>
                Doluluk: <strong style={{ color: '#fff' }}>%{toplamDaire > 0 ? Math.round((satilanlar + opsiyonlular) / toplamDaire * 100) : 0}</strong>
              </div>
            </div>

            {/* Kat-Daire Grid */}
            <div style={{ background: 'linear-gradient(180deg,#0f2444 0%,#1a3560 60%,#2d5a8e 100%)', padding: '16px 20px', borderRadius: '0 0 12px 12px', overflowX: 'auto' }}>
              {katlar.map((kat, ki) => (
                <div key={kat} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, animation: `fadeUp 0.4s ease ${ki * 0.05}s both` }}>
                  {/* Kat etiketi */}
                  <div style={{ width: 48, flexShrink: 0, textAlign: 'right' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#94b8d8', background: 'rgba(255,255,255,0.08)', padding: '3px 8px', borderRadius: 6 }}>Kat {kat}</span>
                  </div>
                  {/* Daireler */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {units.filter(u => u.kat === kat).map((unit, ui) => {
                      const durum = unit.satis?.durum || 'bos'
                      const secili = secUnit?.no === unit.no
                      const cfg = durum === 'satildi'
                        ? { bg: '#dcfce7', border: '#16a34a', text: '#14532d', ikon: '✓', animKls: '' }
                        : durum === 'opsiyonlu'
                        ? { bg: '#fef3c7', border: '#d97706', text: '#78350f', ikon: '◉', animKls: 'pulse-op' }
                        : { bg: 'rgba(219,234,254,0.15)', border: '#3b82f6', text: '#93c5fd', ikon: '⬜', animKls: 'pulse-bos' }
                      return (
                        <button key={unit.no}
                          onClick={() => setSecilenUnit(secili ? null : unit)}
                          style={{
                            width: 90, padding: '8px 6px', borderRadius: 8, cursor: 'pointer',
                            background: secili ? (durum === 'satildi' ? '#16a34a' : durum === 'opsiyonlu' ? '#d97706' : '#3b82f6') : cfg.bg,
                            border: `2px solid ${secili ? 'white' : cfg.border}`,
                            color: secili ? '#fff' : cfg.text,
                            transform: secili ? 'scale(1.08)' : 'scale(1)',
                            transition: 'all 0.2s ease',
                            animation: cfg.animKls ? `${cfg.animKls} 2s ease-in-out infinite ${ui * 0.3}s` : `fadeUp 0.3s ease ${(ki * 0.05) + (ui * 0.03)}s both`,
                            boxShadow: secili ? '0 4px 16px rgba(0,0,0,0.4)' : 'none',
                          }}>
                          <div style={{ fontSize: 16, marginBottom: 2 }}>{cfg.ikon}</div>
                          <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.2 }}>{unit.no}</div>
                          {unit.satis && <div style={{ fontSize: 9, marginTop: 2, opacity: 0.85, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{unit.satis.tip}</div>}
                          {unit.satis && <div style={{ fontSize: 9, fontWeight: 700, marginTop: 1 }}>{fmt(unit.satis.satisFiyati).replace('₺', '₺').slice(0, 10)}</div>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Zemin */}
              <div style={{ height: 6, background: 'linear-gradient(90deg,#334155,#475569,#334155)', borderRadius: 4, marginTop: 4, marginLeft: 56 }} />
              <div style={{ height: 12, background: 'linear-gradient(90deg,#1e293b,#334155,#1e293b)', borderRadius: '0 0 8px 8px', marginLeft: 56 }} />
            </div>
          </div>

          {/* Sağ detay paneli */}
          {secUnit && (
            <div style={{ width: 300, flexShrink: 0, animation: 'slideRight 0.3s ease' }}>
              <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, padding: 0, overflow: 'hidden' }}>
                {/* Üst banner */}
                <div style={{
                  background: secSatis?.durum === 'satildi'
                    ? 'linear-gradient(135deg,#16a34a,#15803d)'
                    : secSatis?.durum === 'opsiyonlu'
                    ? 'linear-gradient(135deg,#d97706,#b45309)'
                    : 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                  padding: '20px 18px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: 40, marginBottom: 4 }}>
                    {secSatis?.durum === 'satildi' ? '🏠' : secSatis?.durum === 'opsiyonlu' ? '🔑' : '🏗'}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>{secUnit.no}</div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
                    {secSatis?.durum === 'satildi' ? 'Satıldı' : secSatis?.durum === 'opsiyonlu' ? 'Opsiyonlu' : 'Satışa Açık'}
                  </div>
                  {!secSatis && (
                    <div style={{ marginTop: 4, fontSize: 11, color: 'rgba(255,255,255,0.7)', animation: 'pulse-bos 2s ease-in-out infinite' }}>
                      ● Müsait
                    </div>
                  )}
                </div>

                <div style={{ padding: '16px 18px' }}>
                  {secSatis ? (
                    <>
                      {[
                        ['Daire No',   secSatis.daireNo],
                        ['Tip',        secSatis.tip],
                        ['Brüt m²',    secSatis.brutM2 + ' m²'],
                        ['Net m²',     secSatis.netM2 + ' m²'],
                        ['Satış Fiyatı', fmt(secSatis.satisFiyati)],
                        ['KDV',        '%' + secSatis.kdvOran],
                        ['Alıcı',      secSatis.alici || '—'],
                        ['Tarih',      secSatis.tarih],
                      ].map(([lbl, val], i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: `1px solid ${t['--border']}`, fontSize: 13 }}>
                          <span style={{ color: t['--text-secondary'] }}>{lbl}</span>
                          <span style={{ fontWeight: 600, color: t['--text-primary'] }}>{val}</span>
                        </div>
                      ))}

                      {/* Tahsilat özeti */}
                      <div style={{ marginTop: 12, padding: '10px 12px', background: secTahToplam >= secSatis.satisFiyati ? '#f0fdf4' : '#fefce8', borderRadius: 8, border: `1px solid ${secTahToplam >= secSatis.satisFiyati ? '#bbf7d0' : '#fde68a'}` }}>
                        <div style={{ fontSize: 11, color: '#64748b' }}>Tahsilat Durumu</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#16a34a' }}>Tahsil: {fmt(secTahToplam)}</span>
                          <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 600 }}>Kalan: {fmt(secSatis.satisFiyati - secTahToplam)}</span>
                        </div>
                        <div style={{ marginTop: 6, height: 4, background: '#e2e8f0', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.min(100, secSatis.satisFiyati > 0 ? (secTahToplam / secSatis.satisFiyati * 100) : 0)}%`, background: '#16a34a', borderRadius: 2, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                        <button onClick={() => setForm({ ...secSatis })} style={{ flex: 1, ...s.buton, background: t['--bg-page'], color: t['--accent'], border: `1px solid ${t['--accent']}`, fontSize: 12 }}>✎ Düzenle</button>
                        <button onClick={() => setTahForm({ ...BOSLUK_TAH, satisId: secSatis.id })} style={{ flex: 1, ...s.buton, background: t['--accent'], color: '#fff', fontSize: 12 }}>+ Tahsilat</button>
                      </div>
                      <button onClick={() => satisSil(secSatis.id)} style={{ width: '100%', marginTop: 8, ...s.buton, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontSize: 12 }}>Satışı Sil</button>
                    </>
                  ) : (
                    <div style={{ textAlign: 'center', paddingTop: 8 }}>
                      <div style={{ fontSize: 13, color: t['--text-secondary'], marginBottom: 16 }}>Bu daire henüz satılmamış</div>
                      <button onClick={() => setForm({ ...BOSLUK_SATIS, daireNo: secUnit.no })} style={{ width: '100%', ...s.buton, background: t['--accent'], color: '#fff' }}>Satış Ekle</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── SATIŞ LİSTESİ ── */}
      {sekme === 'satislar' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, color: t['--text-primary'] }}>Satış Listesi ({satislar.length})</span>
            <button onClick={() => setForm({ ...BOSLUK_SATIS })} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>+ Satış Ekle</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Daire No', 'Tip', 'Brüt m²', 'Satış Fiyatı', 'KDV%', 'Alıcı', 'Tarih', 'Durum', ''].map(h => (
                    <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {satislar.map(s => (
                  <tr key={s.id} style={{ borderBottom: `1px solid ${t['--border']}` }}
                    onMouseEnter={e => e.currentTarget.style.background = t['--bg-page']}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '8px 10px', fontWeight: 700, color: t['--text-primary'] }}>{s.daireNo}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{s.tip}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{s.brutM2} m²</td>
                    <td style={{ padding: '8px 10px', fontWeight: 700, color: t['--risk-iyi'] }}>{fmt(s.satisFiyati)}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>%{s.kdvOran}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-primary'] }}>{s.alici}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{s.tarih}</td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: s.durum === 'satildi' ? '#dcfce7' : s.durum === 'opsiyonlu' ? '#fef9c3' : '#f3f4f6', color: s.durum === 'satildi' ? '#16a34a' : s.durum === 'opsiyonlu' ? '#854d0e' : '#6b7280' }}>
                        {s.durum === 'satildi' ? 'Satıldı' : s.durum === 'opsiyonlu' ? 'Opsiyonlu' : 'Boş'}
                      </span>
                    </td>
                    <td style={{ padding: '8px 6px' }}>
                      <button onClick={() => setForm({ ...s })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: t['--accent'], fontSize: 14, padding: '2px 5px' }}>✎</button>
                      <button onClick={() => satisSil(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: 14, padding: '2px 5px' }}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAHSİLATLAR ── */}
      {sekme === 'tahsilatlar' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, color: t['--text-primary'] }}>Tahsilat Listesi</span>
            <button onClick={() => setTahForm({ ...BOSLUK_TAH })} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>+ Tahsilat Ekle</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                {['Tarih', 'Tip', 'Tutar', 'Açıklama'].map(h => (
                  <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tahsilatlar.map(tc => (
                <tr key={tc.id} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                  <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{tc.tarih}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: tc.tip === 'pesinat' ? '#dbeafe' : '#ede9fe', color: tc.tip === 'pesinat' ? '#1d4ed8' : '#6d28d9' }}>
                      {tc.tip === 'pesinat' ? 'Peşinat' : tc.tip === 'taksit' ? 'Taksit' : 'Banka'}
                    </span>
                  </td>
                  <td style={{ padding: '8px 10px', fontWeight: 700, color: t['--risk-iyi'] }}>{fmt(tc.tutar)}</td>
                  <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{tc.aciklama}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── ÖZET ── */}
      {sekme === 'durum' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ fontWeight: 700, color: t['--text-primary'], marginBottom: 16 }}>Satış Durumu Özeti</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Satıldı',    adet: satilanlar,   renk: '#16a34a', bg: '#dcfce7' },
              { label: 'Opsiyonlu', adet: opsiyonlular,  renk: '#854d0e', bg: '#fef9c3' },
              { label: 'Boş',       adet: boslar,        renk: '#6b7280', bg: '#f3f4f6' },
            ].map((k, i) => (
              <div key={i} style={{ background: k.bg, borderRadius: 10, padding: 16, textAlign: 'center' }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: k.renk }}>{k.adet}</div>
                <div style={{ fontSize: 13, color: k.renk, fontWeight: 600 }}>{k.label}</div>
              </div>
            ))}
          </div>
          <div style={{ fontWeight: 600, color: t['--text-secondary'], marginBottom: 10, fontSize: 13 }}>Tip Bazlı</div>
          {['1+1', '2+1', '3+1', '4+1', 'Ticari'].map(tip => {
            const tipSatis = satislar.filter(s => s.tip === tip)
            if (!tipSatis.length) return null
            return (
              <div key={tip} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span style={{ color: t['--text-primary'], fontWeight: 600 }}>{tip}</span>
                <span style={{ color: t['--text-secondary'] }}>{tipSatis.length} adet</span>
                <span style={{ color: t['--risk-iyi'], fontWeight: 700 }}>{fmt(tipSatis.reduce((a, s) => a + s.satisFiyati, 0))}</span>
              </div>
            )
          })}
        </div>
      )}

      {/* Satış Form Modal */}
      {form && (
        <div style={s.overlay} onClick={() => setForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 18 }}>{form.id ? 'Satışı Düzenle' : 'Yeni Satış'}</div>
            <div style={s.formGrid}>
              <div style={s.fg}><label style={s.lbl}>Daire / Bölüm No *</label><input style={s.inp} value={form.daireNo} onChange={e => setForm({ ...form, daireNo: e.target.value })} placeholder="A-101" /></div>
              <div style={s.fg}><label style={s.lbl}>Tip</label><select style={s.inp} value={form.tip} onChange={e => setForm({ ...form, tip: e.target.value })}>{['1+1','2+1','3+1','4+1','Ticari','Otopark'].map(x => <option key={x}>{x}</option>)}</select></div>
              <div style={s.fg}><label style={s.lbl}>Brüt m²</label><input type="number" style={s.inp} value={form.brutM2} onChange={e => setForm({ ...form, brutM2: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Net m²</label><input type="number" style={s.inp} value={form.netM2} onChange={e => setForm({ ...form, netM2: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Satış Fiyatı (₺) *</label><input type="number" style={s.inp} value={form.satisFiyati} onChange={e => setForm({ ...form, satisFiyati: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>KDV Oranı</label><select style={s.inp} value={form.kdvOran} onChange={e => setForm({ ...form, kdvOran: Number(e.target.value) })}><option value={1}>%1 (≤150m²)</option><option value={20}>%20 (&gt;150m²)</option></select></div>
              <div style={{ ...s.fg, gridColumn: '1/-1' }}><label style={s.lbl}>Alıcı Adı</label><input style={s.inp} value={form.alici} onChange={e => setForm({ ...form, alici: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Satış Tarihi</label><input type="date" style={s.inp} value={form.tarih} onChange={e => setForm({ ...form, tarih: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Durum</label><select style={s.inp} value={form.durum} onChange={e => setForm({ ...form, durum: e.target.value })}><option value="satildi">Satıldı</option><option value="opsiyonlu">Opsiyonlu</option><option value="bos">Boş</option></select></div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setForm(null)} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={satisKaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* Tahsilat Form Modal */}
      {tahForm && (
        <div style={s.overlay} onClick={() => setTahForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'], maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 18 }}>Tahsilat Ekle</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={s.fg}><label style={s.lbl}>Tarih</label><input type="date" style={s.inp} value={tahForm.tarih} onChange={e => setTahForm({ ...tahForm, tarih: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Tahsilat Tipi</label><select style={s.inp} value={tahForm.tip} onChange={e => setTahForm({ ...tahForm, tip: e.target.value })}><option value="pesinat">Peşinat</option><option value="taksit">Taksit</option><option value="banka">Banka Ödemesi</option></select></div>
              <div style={s.fg}><label style={s.lbl}>Tutar (₺) *</label><input type="number" style={s.inp} value={tahForm.tutar} onChange={e => setTahForm({ ...tahForm, tutar: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Açıklama</label><input style={s.inp} value={tahForm.aciklama} onChange={e => setTahForm({ ...tahForm, aciklama: e.target.value })} /></div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, justifyContent: 'flex-end' }}>
              <button onClick={() => setTahForm(null)} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={tahKaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:    { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiSatir: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 16 },
  kpiKart:  { borderRadius: 10, padding: '12px 16px' },
  kart:     { borderRadius: 12, padding: '16px 18px' },
  buton:    { padding: '7px 16px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' },
  overlay:  { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:    { borderRadius: 14, padding: '22px 26px', width: '90%', maxWidth: 600, maxHeight: '80vh', overflowY: 'auto' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  fg:       { display: 'flex', flexDirection: 'column', gap: 5 },
  lbl:      { fontSize: 12, fontWeight: 500, color: '#64748b' },
  inp:      { padding: '7px 10px', borderRadius: 7, border: '1px solid #e2e8f0', fontSize: 13, background: '#f8fafc', outline: 'none' },
}
