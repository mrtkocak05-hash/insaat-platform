import { useApp } from '../contexts/AppContext'
import { DEMO_VERI } from '../store/veri'

export default function Ayarlar() {
  const { tema, setTema, veriGuncelle, veri, TEMALAR } = useApp()
  const t = TEMALAR[tema]

  function demoYukle() {
    if (!confirm('Demo veriler yüklensin mi? Mevcut veriler silinecek.')) return
    veriGuncelle(DEMO_VERI)
  }

  function verileriSifirla() {
    if (!confirm('Tüm veriler silinsin mi? Bu işlem geri alınamaz!')) return
    veriGuncelle({ projeler: [], harcamalar: [], hakedisler: [], satislar: [], tahsilatlar: [], personel: [], puantaj: [] })
  }

  return (
    <div style={{ ...s.sayfa, background: t['--bg-page'] }}>
      {/* Tema Seçimi */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}`, marginBottom: 14 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: t['--text-primary'], marginBottom: 16 }}>Tema Seçimi</div>
        <div style={{ display: 'flex', gap: 14 }}>
          {[
            { id: 'lacivert', label: 'Lacivert + Turuncu', sb: '#1e3a5f', acc: '#f97316' },
            { id: 'antrasit', label: 'Antrasit + Amber', sb: '#1c2833', acc: '#f59e0b' },
          ].map(tm => (
            <div
              key={tm.id}
              onClick={() => setTema(tm.id)}
              style={{ cursor: 'pointer', borderRadius: 12, overflow: 'hidden', border: tema === tm.id ? `3px solid ${t['--accent']}` : `2px solid ${t['--border']}`, flex: 1 }}
            >
              <div style={{ display: 'flex', height: 70 }}>
                <div style={{ width: '30%', background: tm.sb }} />
                <div style={{ flex: 1, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 5 }}>
                  <div style={{ width: '60%', height: 8, background: tm.acc, borderRadius: 4 }} />
                  <div style={{ width: '80%', height: 6, background: '#e2e8f0', borderRadius: 4 }} />
                  <div style={{ width: '70%', height: 6, background: '#e2e8f0', borderRadius: 4 }} />
                </div>
              </div>
              <div style={{ padding: '8px 12px', textAlign: 'center', fontSize: 12, fontWeight: tema === tm.id ? 700 : 400, color: tema === tm.id ? t['--accent'] : t['--text-secondary'] }}>
                {tm.label} {tema === tm.id && '✓'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Veri Yönetimi */}
      <div style={{ ...s.kart, background: t['--bg-card'], border: `1px solid ${t['--border']}` }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: t['--text-primary'], marginBottom: 16 }}>Veri Yönetimi</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={demoYukle} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: t['--accent'], color: '#fff', fontWeight: 600, fontSize: 13 }}>
            Demo Verileri Yükle
          </button>
          <button onClick={verileriSifirla} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontWeight: 600, fontSize: 13 }}>
            Tüm Verileri Sil
          </button>
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: t['--text-muted'] }}>
          Kayıtlı: {veri.projeler.length} proje · {veri.harcamalar.length} harcama · {veri.satislar.length} satış · {veri.tahsilatlar.length} tahsilat
        </div>
      </div>
    </div>
  )
}

const s = {
  sayfa: { flex: 1, overflow: 'auto', padding: 20 },
  kart: { borderRadius: 12, padding: '20px 22px' },
}
