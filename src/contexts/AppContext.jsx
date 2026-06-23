import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { idUret, DEMO_VERI } from '../store/veri'

const AppContext = createContext(null)

const BOSLUK = {
  projeler: [], harcamalar: [], hakedisler: [],
  satislar: [], tahsilatlar: [], personel: [], puantaj: [], bordrolar: [], sunumlar: [], kullanicilar: [],
}

const ANAHTARLAR = ['projeler', 'harcamalar', 'hakedisler', 'satislar', 'tahsilatlar', 'personel', 'puantaj', 'bordrolar', 'sunumlar', 'kullanicilar']

const LS_VERI = 'insaat_veri_v1'

function lsOku() {
  try {
    const raw = localStorage.getItem(LS_VERI)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.projeler) return null
    return parsed
  } catch { return null }
}

function lsYaz(veri) {
  try { localStorage.setItem(LS_VERI, JSON.stringify(veri)) } catch {}
}

export function AppProvider({ children }) {
  const [tema, setTemaState]           = useState(() => localStorage.getItem('insaat_tema') || 'lacivert')
  const [aktifProjeId, setAktifProjeId]= useState(null)
  const [veri, setVeriState]           = useState(BOSLUK)
  const [yukleniyor, setYukleniyor]    = useState(true)
  const veriRef                        = useRef(BOSLUK)

  // Veri değişince ref'i güncelle (diff için)
  useEffect(() => { veriRef.current = veri }, [veri])

  // Uygulama açılışında Supabase'den yükle (5s timeout, yoksa demo veri)
  useEffect(() => {
    async function yukle() {
      try {
        const timeout = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), 5000)
        )
        const istek = supabase.from('veri').select('*')
        const { data, error } = await Promise.race([istek, timeout])

        if (error) throw error

        let store = { ...BOSLUK }
        data?.forEach(row => { store[row.key] = row.value })

        // Henüz Postgres'e hiç yazılmamış anahtarları (örn. login sırasında
        // sadece "kullanicilar" yazılmış, "projeler" hiç yazılmamış olabilir)
        // DEMO_VERI ile tamamla — var olanların üzerine yazma.
        const mevcutAnahtarlar = new Set((data || []).map(r => r.key))
        const eksikAnahtarlar  = ANAHTARLAR.filter(key => !mevcutAnahtarlar.has(key))

        if (eksikAnahtarlar.length > 0) {
          eksikAnahtarlar.forEach(key => { store[key] = DEMO_VERI[key] || [] })
          supabase.from('veri').upsert(eksikAnahtarlar.map(key => ({ key, value: DEMO_VERI[key] || [] })))
        }

        lsYaz(store)
        setVeriState(store)
        const kayitli = localStorage.getItem('insaat_proje')
        setAktifProjeId(kayitli || store.projeler[0]?.id || null)

      } catch (err) {
        console.error('Veri yükleme hatası, localStorage yedek deneniyor:', err.message)
        const ls = lsOku()
        const yuklenecek = ls || DEMO_VERI
        setVeriState(yuklenecek)
        setAktifProjeId(localStorage.getItem('insaat_proje') || yuklenecek.projeler[0]?.id || null)
      } finally {
        setYukleniyor(false)
      }
    }
    yukle()
  }, [])

  const setTema = t => { setTemaState(t); localStorage.setItem('insaat_tema', t) }

  const setAktifProje = id => {
    setAktifProjeId(id)
    localStorage.setItem('insaat_proje', id)
  }

  const veriGuncelle = useCallback(async (yeniVeri) => {
    // Anlık UI + localStorage (kalıcı yedek)
    setVeriState(yeniVeri)
    lsYaz(yeniVeri)

    // Sadece değişen anahtarları Supabase'e kaydet
    const eskiVeri = veriRef.current
    const degisikler = ANAHTARLAR.filter(
      key => JSON.stringify(yeniVeri[key]) !== JSON.stringify(eskiVeri[key])
    )

    if (degisikler.length > 0) {
      const rows = degisikler.map(key => ({
        key,
        value: yeniVeri[key],
        updated_at: new Date().toISOString(),
      }))
      try {
        await supabase.from('veri').upsert(rows)
      } catch (err) {
        console.error('Kaydetme hatası:', err)
      }
    }
  }, [])

  const aktifProje = veri.projeler.find(p => p.id === aktifProjeId) || veri.projeler[0] || null

  const projeHarcamalari = (projeId) =>
    veri.harcamalar.filter(h => !projeId || projeId === 'hepsi' ? true : h.projeId === projeId)

  const projeSatislari = (projeId) =>
    veri.satislar.filter(s => !projeId || projeId === 'hepsi' ? true : s.projeId === projeId)

  const projeTahsilatlari = (projeId) =>
    veri.tahsilatlar.filter(t => !projeId || projeId === 'hepsi' ? true : t.projeId === projeId)

  const projeHakedisleri = (projeId) =>
    veri.hakedisler.filter(h => !projeId || projeId === 'hepsi' ? true : h.projeId === projeId)

  const konsolide = {
    toplamYatirim:    veri.projeler.reduce((t, p) => t + (p.toplamButce || 0), 0),
    toplamHarcama:    veri.harcamalar.reduce((t, h) => t + h.tutar, 0),
    toplamSatis:      veri.satislar.reduce((t, s) => t + s.satisFiyati, 0),
    toplamTahsilat:   veri.tahsilatlar.reduce((t, tc) => t + tc.tutar, 0),
    aktifProjeSayisi: veri.projeler.filter(p => p.durum === 'aktif').length,
  }

  const TEMALAR = {
    lacivert: {
      '--sb-bg': '#1e3a5f', '--sb-text': '#94b8d8', '--sb-text-aktif': '#ffffff',
      '--sb-aktif-bg': 'rgba(249,115,22,0.20)', '--sb-aktif-border': '#f97316',
      '--sb-hover': 'rgba(255,255,255,0.07)',
      '--accent': '#f97316', '--accent-dark': '#ea6c0a', '--accent-light': '#fff7ed', '--accent-text': '#ffffff',
      '--bg-page': '#f1f5f9', '--bg-card': '#ffffff', '--border': '#e2e8f0',
      '--text-primary': '#1e293b', '--text-secondary': '#64748b', '--text-muted': '#94a3b8',
      '--risk-kritik': '#dc2626', '--risk-uyari': '#f59e0b', '--risk-iyi': '#10b981',
      '--grafik-1': '#1e3a5f', '--grafik-2': '#f97316', '--grafik-3': '#38bdf8', '--grafik-4': '#10b981',
    },
    antrasit: {
      '--sb-bg': '#1c2833', '--sb-text': '#8fa3b1', '--sb-text-aktif': '#ffffff',
      '--sb-aktif-bg': 'rgba(245,158,11,0.18)', '--sb-aktif-border': '#f59e0b',
      '--sb-hover': 'rgba(255,255,255,0.06)',
      '--accent': '#f59e0b', '--accent-dark': '#d97706', '--accent-light': '#fffbeb', '--accent-text': '#1c2833',
      '--bg-page': '#f9fafb', '--bg-card': '#ffffff', '--border': '#e5e7eb',
      '--text-primary': '#111827', '--text-secondary': '#6b7280', '--text-muted': '#9ca3af',
      '--risk-kritik': '#dc2626', '--risk-uyari': '#f59e0b', '--risk-iyi': '#10b981',
      '--grafik-1': '#1c2833', '--grafik-2': '#f59e0b', '--grafik-3': '#3b82f6', '--grafik-4': '#10b981',
    },
  }

  return (
    <AppContext.Provider value={{
      tema, setTema, TEMALAR,
      veri, veriGuncelle,
      yukleniyor,
      aktifProjeId, setAktifProje,
      aktifProje,
      projeHarcamalari, projeSatislari, projeTahsilatlari, projeHakedisleri,
      konsolide,
      idUret,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() { return useContext(AppContext) }
