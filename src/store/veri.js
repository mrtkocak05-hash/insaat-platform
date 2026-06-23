// Merkezi veri deposu — localStorage tabanlı

const ANAHTAR = 'insaat_platform_v1'

const BOSLUK = {
  projeler: [],
  harcamalar: [],
  hakedisler: [],
  satislar: [],
  tahsilatlar: [],
  personel: [],
  puantaj: [],
  bordrolar: [],
  sunumlar: [],
  kullanicilar: [],
}

export function veriYukle() {
  try {
    const ham = localStorage.getItem(ANAHTAR)
    if (!ham) return { ...BOSLUK }
    return { ...BOSLUK, ...JSON.parse(ham) }
  } catch {
    return { ...BOSLUK }
  }
}

export function veriKaydet(veri) {
  localStorage.setItem(ANAHTAR, JSON.stringify(veri))
}

export function idUret() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// Demo veri — ilk açılışta yükle
export const DEMO_VERI = {
  projeler: [
    {
      id: 'prj1',
      ad: 'Çayda Çıra Konut',
      tip: 'konut',
      durum: 'aktif',
      lokasyon: 'İstanbul / Pendik',
      baslangic: '2024-03-01',
      teslim: '2026-06-30',
      arsaM2: 2400,
      insaatM2: 8640,
      katAdet: 6,
      bagimsizBolum: 48,
      arsaMaliyeti: 12000000,
      toplamButce: 32000000,
      kredi: 15000000,
      ozkaynak: 17000000,
    },
    {
      id: 'prj2',
      ad: 'Sürsürü Konut Projesi',
      tip: 'konut',
      durum: 'aktif',
      lokasyon: 'İstanbul / Kartal',
      baslangic: '2024-06-01',
      teslim: '2026-12-31',
      arsaM2: 1800,
      insaatM2: 5940,
      katAdet: 5,
      bagimsizBolum: 30,
      arsaMaliyeti: 9000000,
      toplamButce: 22000000,
      kredi: 10000000,
      ozkaynak: 12000000,
    },
  ],
  harcamalar: [
    { id: 'h1', projeId: 'prj1', tarih: '2024-03-15', kategori: '01-Arsa', aciklama: 'Arsa bedeli', tutar: 12000000, kdvOran: 0, kdvTutar: 0, tedarikci: 'Tapu', fatura: 'T-001', odendi: true, banka: 'Garanti' },
    { id: 'h2', projeId: 'prj1', tarih: '2024-04-01', kategori: '02-Ruhsat', aciklama: 'Yapı ruhsatı harcı', tutar: 185000, kdvOran: 0, kdvTutar: 0, tedarikci: 'Belediye', fatura: 'R-001', odendi: true, banka: 'Garanti' },
    { id: 'h3', projeId: 'prj1', tarih: '2024-05-10', kategori: '04-Kaba İnşaat', aciklama: 'Kazı ve temel imalatı', tutar: 2800000, kdvOran: 20, kdvTutar: 560000, tedarikci: 'Yıldız İnşaat', fatura: 'F-001', odendi: true, banka: 'İş Bankası' },
    { id: 'h4', projeId: 'prj1', tarih: '2024-07-20', kategori: '04-Kaba İnşaat', aciklama: 'Karkas 1-3 kat', tutar: 3500000, kdvOran: 20, kdvTutar: 700000, tedarikci: 'Yıldız İnşaat', fatura: 'F-002', odendi: true, banka: 'İş Bankası' },
    { id: 'h5', projeId: 'prj2', tarih: '2024-06-20', kategori: '01-Arsa', aciklama: 'Arsa bedeli', tutar: 9000000, kdvOran: 0, kdvTutar: 0, tedarikci: 'Tapu', fatura: 'T-002', odendi: true, banka: 'Garanti' },
    { id: 'h6', projeId: 'prj2', tarih: '2024-08-15', kategori: '04-Kaba İnşaat', aciklama: 'Temel ve bodrum', tutar: 1900000, kdvOran: 20, kdvTutar: 380000, tedarikci: 'Güven Yapı', fatura: 'F-010', odendi: true, banka: 'Yapı Kredi' },
  ],
  hakedisler: [
    { id: 'hk1', projeId: 'prj1', taseron: 'Yıldız İnşaat', donem: '2024-05', sozlesmeBedeli: 8000000, hakedisNo: 1, hakedistutar: 2800000, stopaj: 84000, teminat: 140000, netOdeme: 2576000, odendi: true },
    { id: 'hk2', projeId: 'prj1', taseron: 'Yıldız İnşaat', donem: '2024-07', sozlesmeBedeli: 8000000, hakedisNo: 2, hakedistutar: 3500000, stopaj: 105000, teminat: 175000, netOdeme: 3220000, odendi: true },
  ],
  satislar: [
    { id: 's1', projeId: 'prj1', daireNo: 'A-101', tip: '2+1', brutM2: 110, netM2: 92, satisFiyati: 3850000, kdvOran: 1, alici: 'Ahmet Yılmaz', tarih: '2024-05-15', durum: 'satildi', tapuTarihi: '' },
    { id: 's2', projeId: 'prj1', daireNo: 'A-201', tip: '3+1', brutM2: 148, netM2: 124, satisFiyati: 5180000, kdvOran: 20, alici: 'Fatma Kaya', tarih: '2024-06-20', durum: 'satildi', tapuTarihi: '' },
    { id: 's3', projeId: 'prj1', daireNo: 'B-101', tip: '2+1', brutM2: 108, netM2: 90, satisFiyati: 3780000, kdvOran: 1, alici: 'Mehmet Demir', tarih: '2024-08-10', durum: 'satildi', tapuTarihi: '' },
    { id: 's4', projeId: 'prj2', daireNo: 'A-101', tip: '2+1', brutM2: 112, netM2: 94, satisFiyati: 3200000, kdvOran: 1, alici: 'Zeynep Arslan', tarih: '2024-09-05', durum: 'satildi', tapuTarihi: '' },
  ],
  tahsilatlar: [
    { id: 'tc1', satisId: 's1', projeId: 'prj1', tarih: '2024-05-15', tutar: 1155000, tip: 'pesinat', aciklama: 'Peşinat %30' },
    { id: 'tc2', satisId: 's1', projeId: 'prj1', tarih: '2024-08-15', tutar: 1155000, tip: 'taksit', aciklama: '1. Taksit' },
    { id: 'tc3', satisId: 's2', projeId: 'prj1', tarih: '2024-06-20', tutar: 1554000, tip: 'pesinat', aciklama: 'Peşinat %30' },
  ],
  personel: [
    { id: 'p1', projeId: 'prj1', ad: 'Mustafa Çelik', tc: '12345678901', pozisyon: 'Şef', brutMaas: 45000, baslangic: '2024-03-01' },
    { id: 'p2', projeId: 'prj1', ad: 'Ali Kara', tc: '98765432109', pozisyon: 'İşçi', brutMaas: 28000, baslangic: '2024-04-01' },
  ],
  puantaj: [],
  bordrolar: [],
  sunumlar: [],
  kullanicilar: [
    { id: 'usr1', ad: 'Sistem Yöneticisi', kullaniciAdi: 'admin', sifre: 'admin123', rol: 'yonetici', aktif: true, olusturma: '2024-01-01' },
  ],
}
