import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { idUret } from '../store/veri'

const KATEGORILER = [
  '01-Arsa', '02-Ruhsat & Harçlar', '03-Proje (Mimari/Statik)',
  '04-Kaba İnşaat', '05-İnce İşler', '06-Tesisat',
  '07-Dış Cephe & Çevre', '08-Ortak Alan', '09-Pazarlama & Satış',
  '10-Finansman', '11-Genel İdare',
]

const KDV_ORANLARI = [0, 1, 10, 20]

const BOSLUK_HARC = {
  tarih: new Date().toISOString().slice(0, 10),
  kategori: '04-Kaba İnşaat', aciklama: '', tutar: '',
  kdvOran: 20, tedarikci: '', fatura: '', odendi: false, banka: 'Garanti',
}

const BOSLUK_HAK = {
  taseron: '', donem: new Date().toISOString().slice(0, 7),
  sozlesmeBedeli: '', hakedistutar: '', odendi: false,
}

const fmt = n => '₺' + (n || 0).toLocaleString('tr-TR')

export default function MaliyetTakibi() {
  const { veri, veriGuncelle, aktifProjeId, aktifProje, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  const [sekme, setSekme] = useState('harcamalar')
  const [form, setForm] = useState(null)
  const [hakForm, setHakForm] = useState(null)

  const projeId = aktifProjeId === 'hepsi' ? null : aktifProjeId
  const harcamalar = projeId ? veri.harcamalar.filter(h => h.projeId === projeId) : veri.harcamalar
  const hakedisler = projeId ? veri.hakedisler.filter(h => h.projeId === projeId) : veri.hakedisler

  const toplamHarcama = harcamalar.reduce((t, h) => t + h.tutar, 0)
  const toplamKdv = harcamalar.reduce((t, h) => t + (h.kdvTutar || 0), 0)
  const butce = aktifProje?.toplamButce || 0
  const kalan = butce - toplamHarcama

  // Kategori özeti
  const katOzet = {}
  KATEGORILER.forEach(k => { katOzet[k] = 0 })
  harcamalar.forEach(h => { katOzet[h.kategori] = (katOzet[h.kategori] || 0) + h.tutar })

  function harcamaKaydet() {
    if (!form.aciklama || !form.tutar) return
    const projeIdi = projeId || veri.projeler[0]?.id
    if (!projeIdi) return alert('Önce proje seçin')
    const kdvTutar = (Number(form.tutar) * Number(form.kdvOran)) / 100
    const kayit = { ...form, id: form.id || idUret(), projeId: projeIdi, tutar: Number(form.tutar), kdvTutar }
    const yeni = form.id
      ? veri.harcamalar.map(h => h.id === form.id ? kayit : h)
      : [...veri.harcamalar, kayit]
    veriGuncelle({ ...veri, harcamalar: yeni })
    setForm(null)
  }

  function harcamaSil(id) {
    if (!confirm('Silinsin mi?')) return
    veriGuncelle({ ...veri, harcamalar: veri.harcamalar.filter(h => h.id !== id) })
  }

  function hakKaydet() {
    if (!hakForm.taseron || !hakForm.hakedistutar) return
    const projeIdi = projeId || veri.projeler[0]?.id
    const ht = Number(hakForm.hakedistutar)
    const stopaj = Math.round(ht * 0.03)
    const teminat = Math.round(ht * 0.05)
    const kayit = { ...hakForm, id: hakForm.id || idUret(), projeId: projeIdi, hakedistutar: ht, sozlesmeBedeli: Number(hakForm.sozlesmeBedeli), stopaj, teminat, netOdeme: ht - stopaj - teminat }
    const yeni = hakForm.id
      ? veri.hakedisler.map(h => h.id === hakForm.id ? kayit : h)
      : [...veri.hakedisler, kayit]
    veriGuncelle({ ...veri, hakedisler: yeni })
    setHakForm(null)
  }

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* Özet KPI */}
      <div style={s.kpiSatir}>
        {[
          { label: 'Toplam Harcama', val: fmt(toplamHarcama), renk: t['--grafik-1'] },
          { label: 'Bütçe', val: fmt(butce), renk: t['--accent'] },
          { label: 'Kalan Bütçe', val: fmt(kalan), renk: kalan < 0 ? t['--risk-kritik'] : t['--risk-iyi'] },
          { label: 'KDV (İndirilecek)', val: fmt(toplamKdv), renk: t['--grafik-3'] },
        ].map((k, i) => (
          <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
            <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sekmeler */}
      <div style={{ ...s.sekmeSatir, borderBottom: `2px solid ${t['--border']}` }}>
        {[['harcamalar', 'Harcamalar'], ['hakedis', 'Hakediş'], ['kategoriler', 'Kategoriler']].map(([id, label]) => (
          <button key={id} onClick={() => setSekme(id)} style={{ ...s.sekme, borderBottom: sekme === id ? `2px solid ${t['--accent']}` : '2px solid transparent', color: sekme === id ? t['--accent'] : t['--text-secondary'], fontWeight: sekme === id ? 700 : 400 }}>
            {label}
          </button>
        ))}
      </div>

      {/* HARCAMALAR */}
      {sekme === 'harcamalar' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, color: t['--text-primary'] }}>Harcama Listesi ({harcamalar.length})</span>
            <button onClick={() => setForm({ ...BOSLUK_HARC })} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>+ Harcama Ekle</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Tarih', 'Kategori', 'Açıklama', 'Tutar', 'KDV%', 'KDV', 'Tedarikçi', 'Fatura', 'Durum', ''].map(h => (
                    <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {harcamalar.map(h => (
                  <tr key={h.id} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{h.tarih}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-primary'] }}><span style={{ fontSize: 11, background: t['--bg-page'], padding: '2px 6px', borderRadius: 4 }}>{h.kategori}</span></td>
                    <td style={{ padding: '8px 10px', color: t['--text-primary'] }}>{h.aciklama}</td>
                    <td style={{ padding: '8px 10px', fontWeight: 600, color: t['--text-primary'] }}>{fmt(h.tutar)}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>%{h.kdvOran}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{fmt(h.kdvTutar)}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{h.tedarikci}</td>
                    <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{h.fatura}</td>
                    <td style={{ padding: '8px 10px' }}><span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: h.odendi ? '#dcfce7' : '#fef9c3', color: h.odendi ? '#16a34a' : '#854d0e' }}>{h.odendi ? 'Ödendi' : 'Bekliyor'}</span></td>
                    <td style={{ padding: '8px 6px' }}>
                      <button onClick={() => setForm({ ...h })} style={{ ...s.miniBtn, color: t['--accent'] }}>✎</button>
                      <button onClick={() => harcamaSil(h.id)} style={{ ...s.miniBtn, color: '#dc2626' }}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HAKEDİŞ */}
      {sekme === 'hakedis' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, color: t['--text-primary'] }}>Hakediş Listesi</span>
            <button onClick={() => setHakForm({ ...BOSLUK_HAK })} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>+ Hakediş Ekle</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                {['Taşeron', 'Dönem', 'Sözleşme', 'Hakediş', '%3 Stopaj', '%5 Teminat', 'Net Ödeme', 'Durum', ''].map(h => (
                  <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hakedisler.map(h => (
                <tr key={h.id} style={{ borderBottom: `1px solid ${t['--border']}` }}>
                  <td style={{ padding: '8px 10px', fontWeight: 600, color: t['--text-primary'] }}>{h.taseron}</td>
                  <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{h.donem}</td>
                  <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{fmt(h.sozlesmeBedeli)}</td>
                  <td style={{ padding: '8px 10px', color: t['--text-primary'] }}>{fmt(h.hakedistutar)}</td>
                  <td style={{ padding: '8px 10px', color: t['--risk-uyari'] }}>{fmt(h.stopaj)}</td>
                  <td style={{ padding: '8px 10px', color: t['--text-secondary'] }}>{fmt(h.teminat)}</td>
                  <td style={{ padding: '8px 10px', fontWeight: 700, color: t['--risk-iyi'] }}>{fmt(h.netOdeme)}</td>
                  <td style={{ padding: '8px 10px' }}><span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: h.odendi ? '#dcfce7' : '#fef9c3', color: h.odendi ? '#16a34a' : '#854d0e' }}>{h.odendi ? 'Ödendi' : 'Bekliyor'}</span></td>
                  <td style={{ padding: '8px 6px' }}>
                    <button onClick={() => { const yeni = veri.hakedisler.map(x => x.id === h.id ? { ...x, odendi: !x.odendi } : x); veriGuncelle({ ...veri, hakedisler: yeni }) }} style={{ ...s.miniBtn, color: t['--accent'] }}>↻</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* KATEGORİLER */}
      {sekme === 'kategoriler' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ fontWeight: 700, color: t['--text-primary'], marginBottom: 16 }}>Kategori Bazlı Harcama</div>
          {KATEGORILER.filter(k => katOzet[k] > 0).map(k => (
            <div key={k} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13, color: t['--text-primary'] }}>{k}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: t['--text-primary'] }}>{fmt(katOzet[k])}</span>
              </div>
              <div style={{ height: 8, background: t['--border'], borderRadius: 4 }}>
                <div style={{ height: '100%', width: `${Math.min((katOzet[k] / toplamHarcama) * 100, 100)}%`, background: t['--accent'], borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Harcama Form Modal */}
      {form && (
        <div style={s.overlay} onClick={() => setForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 18 }}>
              {form.id ? 'Harcamayı Düzenle' : 'Yeni Harcama'}
            </div>
            <div style={s.formGrid}>
              <div style={s.fg}><label style={s.lbl}>Tarih</label><input type="date" style={s.inp} value={form.tarih} onChange={e => setForm({ ...form, tarih: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Kategori</label><select style={s.inp} value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })}>{KATEGORILER.map(k => <option key={k}>{k}</option>)}</select></div>
              <div style={{ ...s.fg, gridColumn: '1/-1' }}><label style={s.lbl}>Açıklama *</label><input style={s.inp} value={form.aciklama} onChange={e => setForm({ ...form, aciklama: e.target.value })} placeholder="Harcama açıklaması" /></div>
              <div style={s.fg}><label style={s.lbl}>Tutar (₺) *</label><input type="number" style={s.inp} value={form.tutar} onChange={e => setForm({ ...form, tutar: e.target.value })} placeholder="0" /></div>
              <div style={s.fg}><label style={s.lbl}>KDV Oranı (%)</label><select style={s.inp} value={form.kdvOran} onChange={e => setForm({ ...form, kdvOran: Number(e.target.value) })}>{KDV_ORANLARI.map(k => <option key={k} value={k}>%{k}</option>)}</select></div>
              <div style={s.fg}><label style={s.lbl}>Tedarikçi / Taşeron</label><input style={s.inp} value={form.tedarikci} onChange={e => setForm({ ...form, tedarikci: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Fatura No</label><input style={s.inp} value={form.fatura} onChange={e => setForm({ ...form, fatura: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Banka / Kasa</label><input style={s.inp} value={form.banka} onChange={e => setForm({ ...form, banka: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Ödeme Durumu</label>
                <select style={s.inp} value={form.odendi ? 'evet' : 'hayir'} onChange={e => setForm({ ...form, odendi: e.target.value === 'evet' })}>
                  <option value="hayir">Bekliyor</option><option value="evet">Ödendi</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setForm(null)} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={harcamaKaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* Hakediş Form Modal */}
      {hakForm && (
        <div style={s.overlay} onClick={() => setHakForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 18 }}>Yeni Hakediş</div>
            <div style={s.formGrid}>
              <div style={s.fg}><label style={s.lbl}>Taşeron Adı *</label><input style={s.inp} value={hakForm.taseron} onChange={e => setHakForm({ ...hakForm, taseron: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Dönem (Ay)</label><input type="month" style={s.inp} value={hakForm.donem} onChange={e => setHakForm({ ...hakForm, donem: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Sözleşme Bedeli (₺)</label><input type="number" style={s.inp} value={hakForm.sozlesmeBedeli} onChange={e => setHakForm({ ...hakForm, sozlesmeBedeli: e.target.value })} /></div>
              <div style={s.fg}><label style={s.lbl}>Hakediş Tutarı (₺) *</label><input type="number" style={s.inp} value={hakForm.hakedistutar} onChange={e => setHakForm({ ...hakForm, hakedistutar: e.target.value })} /></div>
            </div>
            <div style={{ background: t['--bg-page'], borderRadius: 8, padding: '10px 14px', marginTop: 12, fontSize: 13, color: t['--text-secondary'] }}>
              Stopaj (%3) ve Teminat (%5) otomatik hesaplanacak.
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, justifyContent: 'flex-end' }}>
              <button onClick={() => setHakForm(null)} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={hakKaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa: { flex: 1, overflow: 'auto', padding: 20 },
  kpiSatir: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 },
  kpiKart: { borderRadius: 10, padding: '12px 16px' },
  sekmeSatir: { display: 'flex', gap: 0, marginBottom: 14 },
  sekme: { padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer' },
  kart: { borderRadius: 12, padding: '16px 18px' },
  buton: { padding: '7px 16px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13 },
  miniBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '2px 5px', fontSize: 14 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { borderRadius: 14, padding: '22px 26px', width: '90%', maxWidth: 600, maxHeight: '80vh', overflowY: 'auto' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  fg: { display: 'flex', flexDirection: 'column', gap: 5 },
  lbl: { fontSize: 12, fontWeight: 500, color: '#64748b' },
  inp: { padding: '7px 10px', borderRadius: 7, border: '1px solid #e2e8f0', fontSize: 13, background: '#f8fafc', outline: 'none' },
}
