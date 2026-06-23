import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { idUret } from '../store/veri'

const fmt = n => '₺' + (n || 0).toLocaleString('tr-TR')
const buAy = () => new Date().toISOString().slice(0, 7)

function sgkHesapla(brutToplam) {
  const b = Number(brutToplam) || 0
  const sgkIsci      = Math.round(b * 0.14)
  const issizIsci    = Math.round(b * 0.01)
  const vergiMat     = b - sgkIsci - issizIsci
  const gelirVergisi = Math.round(vergiMat * 0.15)
  const damgaVergisi = Math.round(b * 0.00759)
  const toplamYasal  = sgkIsci + issizIsci + gelirVergisi + damgaVergisi
  const sgkIsv       = Math.round(b * 0.205)
  const issizIsv     = Math.round(b * 0.02)
  const toplamIsv    = b + sgkIsv + issizIsv
  return { sgkIsci, issizIsci, gelirVergisi, damgaVergisi, toplamYasal, sgkIsv, issizIsv, toplamIsv }
}

function bordroHesapla(form, temelMaas) {
  const temel    = Number(temelMaas) || 0
  const fmUcret  = Number(form.fazlaMesaiUcret) || 0
  const yemek    = Number(form.yemekYardimi) || 0
  const yol      = Number(form.yolYardimi) || 0
  const prim     = Number(form.prim) || 0
  const ikramiye = Number(form.ikramiye) || 0
  const diger    = Number(form.digerGelir) || 0
  const brutToplam = temel + fmUcret + yemek + yol + prim + ikramiye + diger

  const sgk = sgkHesapla(brutToplam)

  const avans  = Number(form.avansKesinti) || 0
  const icra   = Number(form.icraKesinti) || 0
  const ozel   = Number(form.ozelKesinti) || 0
  const toplamIlave = avans + icra + ozel

  const net = brutToplam - sgk.toplamYasal - toplamIlave

  return { temel, fmUcret, yemek, yol, prim, ikramiye, diger, brutToplam, ...sgk, avans, icra, ozel, toplamIlave, net }
}

const BOSLUK_PERSONEL = {
  ad: '', tc: '', pozisyon: '', brutMaas: '', baslangic: new Date().toISOString().slice(0, 10),
}

const BOSLUK_BORDRO = {
  donem: buAy(),
  fazlaMesaiSaat: '', fazlaMesaiUcret: '',
  yemekYardimi: '', yolYardimi: '',
  prim: '', ikramiye: '',
  digerGelir: '', digerGelirAciklama: '',
  avansKesinti: '', icraKesinti: '',
  ozelKesinti: '', ozelKesıntiAciklama: '',
  notlar: '',
}

export default function Personel() {
  const { veri, veriGuncelle, aktifProjeId, tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  const [sekme, setSekme] = useState('liste')
  const [personelForm, setPersonelForm] = useState(null)
  const [secilenId, setSecilenId]       = useState(null)
  const [bordroForm, setBordroForm]     = useState(null)
  const [bordroDetay, setBordroDetay]   = useState(null)

  const projeId  = aktifProjeId === 'hepsi' ? null : aktifProjeId
  const personel = projeId ? veri.personel.filter(p => p.projeId === projeId) : veri.personel
  const bordrolar = veri.bordrolar || []

  const toplamBrut = personel.reduce((a, p) => a + (Number(p.brutMaas) || 0), 0)
  const toplamNet  = personel.reduce((a, p) => a + sgkHesapla(p.brutMaas).net, 0)
  const toplamIsv  = personel.reduce((a, p) => a + sgkHesapla(p.brutMaas).toplamIsv, 0)

  // Personel kaydet
  function personelKaydet() {
    if (!personelForm.ad || !personelForm.brutMaas) return
    const projeIdi = projeId || veri.projeler[0]?.id
    const kayit = { ...personelForm, id: personelForm.id || idUret(), projeId: projeIdi, brutMaas: Number(personelForm.brutMaas) }
    const yeni = personelForm.id
      ? veri.personel.map(p => p.id === personelForm.id ? kayit : p)
      : [...veri.personel, kayit]
    veriGuncelle({ ...veri, personel: yeni })
    setPersonelForm(null)
  }

  function personelSil(id) {
    if (!confirm('Personel silinsin mi?')) return
    veriGuncelle({ ...veri, personel: veri.personel.filter(p => p.id !== id), bordrolar: bordrolar.filter(b => b.personelId !== id) })
  }

  // Bordro kaydet
  function bordroKaydet() {
    if (!secilenId || !bordroForm.donem) return
    const p = personel.find(x => x.id === secilenId)
    if (!p) return
    const h = bordroHesapla(bordroForm, p.brutMaas)
    const kayit = {
      id: bordroForm.id || idUret(),
      personelId: secilenId,
      personelAd: p.ad,
      pozisyon: p.pozisyon,
      donem: bordroForm.donem,
      ...bordroForm,
      ...h,
      olusturma: new Date().toISOString().slice(0, 10),
    }
    const yeni = bordroForm.id
      ? bordrolar.map(b => b.id === bordroForm.id ? kayit : b)
      : [...bordrolar, kayit]
    veriGuncelle({ ...veri, bordrolar: yeni })
    setBordroForm(null)
    setBordroDetay(kayit)
  }

  function bordroSil(id) {
    if (!confirm('Bordro silinsin mi?')) return
    veriGuncelle({ ...veri, bordrolar: bordrolar.filter(b => b.id !== id) })
    if (bordroDetay?.id === id) setBordroDetay(null)
  }

  const secilen = personel.find(p => p.id === secilenId)
  const secilenBordrolar = bordrolar.filter(b => b.personelId === secilenId).sort((a, b) => b.donem.localeCompare(a.donem))

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* KPI */}
      <div style={s.kpiSatir}>
        {[
          { label: 'Toplam Personel',        val: personel.length + ' kişi', renk: t['--grafik-1'] },
          { label: 'Toplam Brüt Maaş',       val: fmt(toplamBrut),           renk: t['--accent'] },
          { label: 'Toplam Net Maaş',         val: fmt(toplamNet),            renk: t['--risk-iyi'] },
          { label: 'Toplam İşveren Maliyeti', val: fmt(toplamIsv),            renk: t['--risk-kritik'] },
        ].map((k, i) => (
          <div key={i} style={{ ...s.kpiKart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, borderLeft: `4px solid ${k.renk}` }}>
            <div style={{ fontSize: 11, color: t['--text-secondary'] }}>{k.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginTop: 4 }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sekmeler */}
      <div style={{ display: 'flex', gap: 0, borderBottom: `2px solid ${t['--border']}`, marginBottom: 14 }}>
        {[['liste', 'Personel Listesi'], ['bordro', 'Bordro Oluştur'], ['gecmis', 'Bordro Geçmişi']].map(([id, label]) => (
          <button key={id} onClick={() => setSekme(id)} style={{
            padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer',
            borderBottom: sekme === id ? `2px solid ${t['--accent']}` : '2px solid transparent',
            color: sekme === id ? t['--accent'] : t['--text-secondary'],
            fontWeight: sekme === id ? 700 : 400,
          }}>{label}</button>
        ))}
      </div>

      {/* ── LİSTE ── */}
      {sekme === 'liste' && (
        <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, color: t['--text-primary'] }}>Personel Listesi ({personel.length})</span>
            <button onClick={() => setPersonelForm({ ...BOSLUK_PERSONEL })} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>+ Personel Ekle</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${t['--border']}` }}>
                  {['Ad Soyad', 'T.C.', 'Pozisyon', 'Başlangıç', 'Brüt Maaş', 'Net Maaş', 'İşveren Maliyeti', 'Bordro', ''].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t['--text-secondary'], fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {personel.map(p => {
                  const h = sgkHesapla(p.brutMaas)
                  const bSayisi = bordrolar.filter(b => b.personelId === p.id).length
                  return (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${t['--border']}` }}
                      onMouseEnter={e => e.currentTarget.style.background = t['--bg-page']}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: t['--text-primary'] }}>{p.ad}</td>
                      <td style={{ padding: '9px 12px', color: t['--text-muted'], fontSize: 12 }}>{p.tc}</td>
                      <td style={{ padding: '9px 12px' }}>
                        <span style={{ fontSize: 11, background: t['--bg-page'], padding: '2px 8px', borderRadius: 20, color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>{p.pozisyon}</span>
                      </td>
                      <td style={{ padding: '9px 12px', color: t['--text-secondary'] }}>{p.baslangic}</td>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: t['--text-primary'] }}>{fmt(p.brutMaas)}</td>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: t['--risk-iyi'] }}>{fmt(h.net)}</td>
                      <td style={{ padding: '9px 12px', color: t['--risk-kritik'] }}>{fmt(h.toplamIsv)}</td>
                      <td style={{ padding: '9px 12px' }}>
                        <button onClick={() => { setSecilenId(p.id); setBordroForm({ ...BOSLUK_BORDRO }); setSekme('bordro') }}
                          style={{ ...s.miniBtn, fontSize: 11, padding: '3px 8px', border: `1px solid ${t['--accent']}`, borderRadius: 6, color: t['--accent'] }}>
                          + Bordro {bSayisi > 0 && `(${bSayisi})`}
                        </button>
                      </td>
                      <td style={{ padding: '9px 6px' }}>
                        <button onClick={() => setPersonelForm({ ...p })} style={{ ...s.miniBtn, color: t['--accent'] }}>✎</button>
                        <button onClick={() => personelSil(p.id)} style={{ ...s.miniBtn, color: '#dc2626' }}>✕</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── BORDRO OLUŞTUR ── */}
      {sekme === 'bordro' && (
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 14 }}>
          {/* Sol: personel listesi */}
          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: t['--text-primary'], marginBottom: 12 }}>Personel Seç</div>
            {personel.map(p => (
              <button key={p.id} onClick={() => { setSecilenId(p.id); setBordroForm({ ...BOSLUK_BORDRO }) }} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', width: '100%',
                background: secilenId === p.id ? t['--accent'] : 'transparent',
                border: 'none', borderRadius: 8, cursor: 'pointer', marginBottom: 4,
              }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: secilenId === p.id ? 'rgba(255,255,255,0.25)' : t['--bg-page'], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>👤</div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: secilenId === p.id ? '#fff' : t['--text-primary'] }}>{p.ad}</div>
                  <div style={{ fontSize: 11, color: secilenId === p.id ? 'rgba(255,255,255,0.8)' : t['--text-muted'] }}>{p.pozisyon} · {fmt(p.brutMaas)}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Sağ: bordro formu */}
          {secilen && bordroForm ? (
            <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: t['--text-primary'] }}>{secilen.ad} — Aylık Bordro</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <label style={{ fontSize: 12, color: t['--text-secondary'] }}>Dönem:</label>
                  <input type="month" value={bordroForm.donem} onChange={e => setBordroForm({ ...bordroForm, donem: e.target.value })}
                    style={{ ...s.inp, width: 140 }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* GELİRLER */}
                <div>
                  <div style={s.bolumBaslik(t)}>Gelirler</div>

                  <div style={s.satirSabit(t)}>
                    <span>Temel Maaş</span>
                    <span style={{ fontWeight: 700 }}>{fmt(secilen.brutMaas)}</span>
                  </div>

                  <div style={s.fg}>
                    <label style={s.lbl}>Fazla Mesai (Saat)</label>
                    <input type="number" style={s.inp} value={bordroForm.fazlaMesaiSaat} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, fazlaMesaiSaat: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Fazla Mesai Ücreti (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.fazlaMesaiUcret} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, fazlaMesaiUcret: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Yemek Yardımı (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.yemekYardimi} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, yemekYardimi: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Yol Yardımı (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.yolYardimi} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, yolYardimi: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Prim (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.prim} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, prim: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>İkramiye (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.ikramiye} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, ikramiye: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Diğer Gelir Açıklaması</label>
                    <input style={s.inp} value={bordroForm.digerGelirAciklama} placeholder="Açıklama..."
                      onChange={e => setBordroForm({ ...bordroForm, digerGelirAciklama: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Diğer Gelir (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.digerGelir} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, digerGelir: e.target.value })} />
                  </div>
                </div>

                {/* KESİNTİLER */}
                <div>
                  <div style={s.bolumBaslik(t)}>İlave Kesintiler</div>

                  <div style={s.fg}>
                    <label style={s.lbl}>Avans Kesintisi (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.avansKesinti} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, avansKesinti: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>İcra Kesintisi (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.icraKesinti} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, icraKesinti: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Özel Kesinti Açıklaması</label>
                    <input style={s.inp} value={bordroForm.ozelKesıntiAciklama} placeholder="Açıklama..."
                      onChange={e => setBordroForm({ ...bordroForm, ozelKesıntiAciklama: e.target.value })} />
                  </div>
                  <div style={s.fg}>
                    <label style={s.lbl}>Özel Kesinti (₺)</label>
                    <input type="number" style={s.inp} value={bordroForm.ozelKesinti} placeholder="0"
                      onChange={e => setBordroForm({ ...bordroForm, ozelKesinti: e.target.value })} />
                  </div>
                  <div style={{ ...s.fg, marginTop: 8 }}>
                    <label style={s.lbl}>Notlar</label>
                    <textarea style={{ ...s.inp, minHeight: 60, resize: 'vertical' }} value={bordroForm.notlar} placeholder="Bordro notu..."
                      onChange={e => setBordroForm({ ...bordroForm, notlar: e.target.value })} />
                  </div>

                  {/* Önizleme */}
                  <OzluHesap form={bordroForm} temelMaas={secilen.brutMaas} t={t} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                <button onClick={() => setBordroForm({ ...BOSLUK_BORDRO })} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>Sıfırla</button>
                <button onClick={bordroKaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Bordroyu Kaydet</button>
              </div>
            </div>
          ) : (
            <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t['--text-muted'], fontSize: 14 }}>
              Soldaki listeden personel seçin
            </div>
          )}
        </div>
      )}

      {/* ── BORDRO GEÇMİŞİ ── */}
      {sekme === 'gecmis' && (
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 14 }}>
          {/* Sol: personel + bordro listesi */}
          <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: t['--text-primary'], marginBottom: 12 }}>Personel Seç</div>
            {personel.map(p => (
              <button key={p.id} onClick={() => { setSecilenId(p.id); setBordroDetay(null) }} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', width: '100%',
                background: secilenId === p.id ? t['--accent'] : 'transparent',
                border: 'none', borderRadius: 8, cursor: 'pointer', marginBottom: 4,
              }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: secilenId === p.id ? 'rgba(255,255,255,0.25)' : t['--bg-page'], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>👤</div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: secilenId === p.id ? '#fff' : t['--text-primary'] }}>{p.ad}</div>
                  <div style={{ fontSize: 11, color: secilenId === p.id ? 'rgba(255,255,255,0.8)' : t['--text-muted'] }}>
                    {bordrolar.filter(b => b.personelId === p.id).length} bordro kaydı
                  </div>
                </div>
              </button>
            ))}

            {secilen && secilenBordrolar.length > 0 && (
              <>
                <div style={{ height: 1, background: t['--border'], margin: '12px 0' }} />
                <div style={{ fontSize: 12, fontWeight: 600, color: t['--text-secondary'], marginBottom: 8 }}>Dönemler</div>
                {secilenBordrolar.map(b => (
                  <button key={b.id} onClick={() => setBordroDetay(b)} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 12px', width: '100%',
                    background: bordroDetay?.id === b.id ? t['--accent-light'] : 'transparent',
                    border: `1px solid ${bordroDetay?.id === b.id ? t['--accent'] : 'transparent'}`,
                    borderRadius: 8, cursor: 'pointer', marginBottom: 4,
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: t['--text-primary'] }}>{b.donem}</span>
                    <span style={{ fontSize: 12, color: t['--risk-iyi'], fontWeight: 600 }}>{fmt(b.net)}</span>
                  </button>
                ))}
              </>
            )}
          </div>

          {/* Sağ: bordro detay */}
          {bordroDetay ? (
            <BordroDetayKarti b={bordroDetay} t={t} onSil={bordroSil}
              onDuzenle={() => { setSecilenId(bordroDetay.personelId); setBordroForm({ ...bordroDetay }); setSekme('bordro') }} />
          ) : (
            <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t['--text-muted'], fontSize: 14 }}>
              {secilenId ? 'Soldaki listeden bir dönem seçin' : 'Önce personel seçin'}
            </div>
          )}
        </div>
      )}

      {/* Personel form modalı */}
      {personelForm && (
        <div style={s.overlay} onClick={() => setPersonelForm(null)}>
          <div style={{ ...s.modal, background: t['--bg-card'] }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'], marginBottom: 18 }}>
              {personelForm.id ? 'Personeli Düzenle' : 'Yeni Personel'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ ...s.fg, gridColumn: '1/-1' }}><label style={s.lbl}>Ad Soyad *</label><input style={s.inp} value={personelForm.ad} onChange={e => setPersonelForm({ ...personelForm, ad: e.target.value })} placeholder="Ad soyad" /></div>
              <div style={s.fg}><label style={s.lbl}>T.C. Kimlik No</label><input style={s.inp} value={personelForm.tc} onChange={e => setPersonelForm({ ...personelForm, tc: e.target.value })} placeholder="11 haneli T.C." maxLength={11} /></div>
              <div style={s.fg}><label style={s.lbl}>Pozisyon</label><input style={s.inp} value={personelForm.pozisyon} onChange={e => setPersonelForm({ ...personelForm, pozisyon: e.target.value })} placeholder="Şef, İşçi, Mühendis..." /></div>
              <div style={s.fg}><label style={s.lbl}>Brüt Maaş (₺) *</label><input type="number" style={s.inp} value={personelForm.brutMaas} onChange={e => setPersonelForm({ ...personelForm, brutMaas: e.target.value })} placeholder="0" /></div>
              <div style={s.fg}><label style={s.lbl}>İşe Başlangıç</label><input type="date" style={s.inp} value={personelForm.baslangic} onChange={e => setPersonelForm({ ...personelForm, baslangic: e.target.value })} /></div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setPersonelForm(null)} style={{ ...s.buton, background: t['--bg-page'], color: t['--text-secondary'], border: `1px solid ${t['--border']}` }}>İptal</button>
              <button onClick={personelKaydet} style={{ ...s.buton, background: t['--accent'], color: '#fff' }}>Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function OzluHesap({ form, temelMaas, t }) {
  const h = bordroHesapla(form, temelMaas)
  return (
    <div style={{ marginTop: 16, padding: 12, background: t['--bg-page'], borderRadius: 10, border: `1px solid ${t['--border']}` }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: t['--text-secondary'], marginBottom: 8 }}>HESAP ÖNİZLEME</div>
      {[
        ['Brüt Toplam',       fmt(h.brutToplam),    t['--text-primary'], true],
        ['SGK İşçi (%14)',    '- ' + fmt(h.sgkIsci),  '#dc2626'],
        ['İşsizlik (%1)',     '- ' + fmt(h.issizIsci),'#dc2626'],
        ['Gelir Vergisi',     '- ' + fmt(h.gelirVergisi), '#dc2626'],
        ['Damga Vergisi',     '- ' + fmt(h.damgaVergisi), '#dc2626'],
        ['İlave Kesintiler',  '- ' + fmt(h.toplamIlave), h.toplamIlave > 0 ? '#f59e0b' : t['--text-muted']],
      ].map(([label, val, renk, bold], i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: `1px solid ${t['--border']}` }}>
          <span style={{ fontSize: 12, color: t['--text-secondary'] }}>{label}</span>
          <span style={{ fontSize: 12, fontWeight: bold ? 700 : 500, color: renk }}>{val}</span>
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: t['--text-primary'] }}>NET MAAŞ</span>
        <span style={{ fontSize: 16, fontWeight: 800, color: t['--risk-iyi'] }}>{fmt(h.net)}</span>
      </div>
    </div>
  )
}

function BordroDetayKarti({ b, t, onSil, onDuzenle }) {
  return (
    <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: t['--text-primary'] }}>{b.personelAd}</div>
          <div style={{ fontSize: 13, color: t['--text-muted'] }}>{b.pozisyon} · {b.donem}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onDuzenle} style={{ ...s.buton, background: t['--bg-page'], color: t['--accent'], border: `1px solid ${t['--accent']}` }}>Düzenle</button>
          <button onClick={() => onSil(b.id)} style={{ ...s.buton, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>Sil</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Gelirler */}
        <div>
          <div style={s.bolumBaslik(t)}>Gelirler</div>
          {[
            ['Temel Maaş',         b.temel],
            ['Fazla Mesai',        b.fmUcret,   b.fazlaMesaiSaat ? `(${b.fazlaMesaiSaat} saat)` : ''],
            ['Yemek Yardımı',      b.yemek],
            ['Yol Yardımı',        b.yol],
            ['Prim',               b.prim],
            ['İkramiye',           b.ikramiye],
            [b.digerGelirAciklama || 'Diğer Gelir', b.diger],
          ].filter(([, v]) => v > 0).map(([label, val, ek], i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}` }}>
              <span style={{ fontSize: 13, color: t['--text-secondary'] }}>{label} {ek && <span style={{ fontSize: 11, color: t['--text-muted'] }}>{ek}</span>}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: t['--text-primary'] }}>{fmt(val)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
            <span style={{ fontWeight: 700, color: t['--text-primary'] }}>Brüt Toplam</span>
            <span style={{ fontWeight: 700, color: t['--text-primary'], fontSize: 15 }}>{fmt(b.brutToplam)}</span>
          </div>
        </div>

        {/* Kesintiler + Net */}
        <div>
          <div style={s.bolumBaslik(t)}>Yasal Kesintiler</div>
          {[
            ['SGK İşçi (%14)',    b.sgkIsci],
            ['İşsizlik İşçi (%1)', b.issizIsci],
            ['Gelir Vergisi',     b.gelirVergisi],
            ['Damga Vergisi',     b.damgaVergisi],
          ].map(([label, val], i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}` }}>
              <span style={{ fontSize: 13, color: t['--text-secondary'] }}>{label}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#dc2626' }}>- {fmt(val)}</span>
            </div>
          ))}

          {b.toplamIlave > 0 && (
            <>
              <div style={{ fontSize: 12, fontWeight: 700, color: t['--text-secondary'], margin: '12px 0 6px', textTransform: 'uppercase' }}>İlave Kesintiler</div>
              {b.avans > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span style={{ fontSize: 13, color: t['--text-secondary'] }}>Avans Kesintisi</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b' }}>- {fmt(b.avans)}</span>
              </div>}
              {b.icra > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span style={{ fontSize: 13, color: t['--text-secondary'] }}>İcra Kesintisi</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b' }}>- {fmt(b.icra)}</span>
              </div>}
              {b.ozel > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}` }}>
                <span style={{ fontSize: 13, color: t['--text-secondary'] }}>{b.ozelKesıntiAciklama || 'Özel Kesinti'}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b' }}>- {fmt(b.ozel)}</span>
              </div>}
            </>
          )}

          <div style={{ marginTop: 16, padding: '14px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10 }}>
            <div style={{ fontSize: 12, color: '#166534' }}>NET MAAŞ</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#15803d', marginTop: 4 }}>{fmt(b.net)}</div>
          </div>

          <div style={{ marginTop: 12, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10 }}>
            <div style={{ fontSize: 11, color: '#dc2626' }}>Toplam İşveren Maliyeti</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#dc2626', marginTop: 2 }}>{fmt(b.toplamIsv)}</div>
            <div style={{ fontSize: 10, color: '#ef4444', marginTop: 2 }}>SGK İşveren %20.5 + İşsizlik İşveren %2</div>
          </div>
        </div>
      </div>

      {b.notlar && (
        <div style={{ marginTop: 14, padding: '10px 14px', background: t['--bg-page'], borderRadius: 8, border: `1px solid ${t['--border']}` }}>
          <span style={{ fontSize: 12, color: t['--text-muted'] }}>Not: </span>
          <span style={{ fontSize: 13, color: t['--text-secondary'] }}>{b.notlar}</span>
        </div>
      )}
    </div>
  )
}

const s = {
  sayfa:    { flex: 1, overflow: 'auto', padding: 20, width: '100%' },
  kpiSatir: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 },
  kpiKart:  { borderRadius: 10, padding: '12px 16px' },
  kart:     { borderRadius: 12, padding: '16px 18px' },
  bolumBaslik: t => ({ fontSize: 12, fontWeight: 700, color: t['--text-secondary'], marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }),
  satirSabit: t => ({ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${t['--border']}`, marginBottom: 8, fontSize: 13, color: t['--text-secondary'] }),
  buton:    { padding: '7px 16px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' },
  miniBtn:  { background: 'none', border: 'none', cursor: 'pointer', padding: '2px 5px', fontSize: 14 },
  overlay:  { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal:    { borderRadius: 14, padding: '22px 26px', width: '90%', maxWidth: 560, maxHeight: '80vh', overflowY: 'auto' },
  fg:       { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 },
  lbl:      { fontSize: 12, fontWeight: 500, color: '#64748b' },
  inp:      { padding: '7px 10px', borderRadius: 7, border: '1px solid #e2e8f0', fontSize: 13, background: '#f8fafc', outline: 'none' },
}
