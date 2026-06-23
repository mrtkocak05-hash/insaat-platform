import { createContext, useContext, useState } from 'react'
import { supabase } from '../lib/supabase'
import { DEMO_VERI } from '../store/veri'
import { ROL_TANIMLARI } from '../store/roller'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [kullanici, setKullanici] = useState(() => {
    try {
      const kayitli = localStorage.getItem('insaat_oturum')
      return kayitli ? JSON.parse(kayitli) : null
    } catch {
      return null
    }
  })

  async function girisYap(kullaniciAdi, sifre) {
    try {
      // 5 saniyelik timeout — Supabase yanıt vermezse demo veriye düşer
      const supabaseIstegi = supabase
        .from('veri')
        .select('value')
        .eq('key', 'kullanicilar')
        .single()

      const timeout = new Promise(resolve => setTimeout(() => resolve({ data: null, error: 'timeout' }), 5000))
      const { data, error } = await Promise.race([supabaseIstegi, timeout])

      let kullanicilar = (!error && data?.value?.length) ? data.value : DEMO_VERI.kullanicilar

      if (!error && (!data?.value || data.value.length === 0)) {
        supabase.from('veri').upsert({ key: 'kullanicilar', value: kullanicilar })
      }

      const bulunan = kullanicilar.find(
        k => k.kullaniciAdi === kullaniciAdi && k.sifre === sifre && k.aktif
      )

      if (!bulunan) return { basari: false, hata: 'Kullanıcı adı veya şifre hatalı.' }

      const oturum = { id: bulunan.id, ad: bulunan.ad, kullaniciAdi: bulunan.kullaniciAdi, rol: bulunan.rol }
      setKullanici(oturum)
      localStorage.setItem('insaat_oturum', JSON.stringify(oturum))
      return { basari: true }

    } catch (err) {
      // Supabase tamamen erişilemezse demo veriyle giriş yap
      const bulunan = DEMO_VERI.kullanicilar.find(
        k => k.kullaniciAdi === kullaniciAdi && k.sifre === sifre && k.aktif
      )
      if (!bulunan) return { basari: false, hata: 'Kullanıcı adı veya şifre hatalı.' }
      const oturum = { id: bulunan.id, ad: bulunan.ad, kullaniciAdi: bulunan.kullaniciAdi, rol: bulunan.rol }
      setKullanici(oturum)
      localStorage.setItem('insaat_oturum', JSON.stringify(oturum))
      return { basari: true }
    }
  }

  function cikisYap() {
    setKullanici(null)
    localStorage.removeItem('insaat_oturum')
  }

  function yetkiVar(modul) {
    if (!kullanici) return false
    const rol = ROL_TANIMLARI[kullanici.rol]
    return rol ? rol.izinler.includes(modul) : false
  }

  function yoneticiMi() {
    return kullanici?.rol === 'yonetici'
  }

  return (
    <AuthContext.Provider value={{ kullanici, girisYap, cikisYap, yetkiVar, yoneticiMi }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() { return useContext(AuthContext) }
