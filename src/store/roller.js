export const ROL_TANIMLARI = {
  yonetici: {
    label: 'Yönetici',
    aciklama: 'Tüm modüllere tam erişim + kullanıcı yönetimi',
    izinler: ['dashboard', 'projeler', 'fizibilite', 'maliyet', 'satis', 'nakit', 'vergi', 'personel', 'raporlar', 'sunum', 'ayarlar', 'kullanicilar'],
    renk: '#f97316',
    ikon: '👑',
  },
  proje_muduru: {
    label: 'Proje Müdürü',
    aciklama: 'Proje, maliyet, fizibilite ve raporlara erişim',
    izinler: ['dashboard', 'projeler', 'fizibilite', 'maliyet', 'nakit', 'raporlar', 'sunum'],
    renk: '#3b82f6',
    ikon: '🏗',
  },
  muhasebe: {
    label: 'Muhasebe',
    aciklama: 'Maliyet, nakit akışı, vergi ve raporlara erişim',
    izinler: ['dashboard', 'maliyet', 'nakit', 'vergi', 'raporlar'],
    renk: '#10b981',
    ikon: '💼',
  },
  satis: {
    label: 'Satış Temsilcisi',
    aciklama: 'Satış & tahsilat ve raporlara erişim',
    izinler: ['dashboard', 'satis', 'raporlar', 'sunum'],
    renk: '#8b5cf6',
    ikon: '🏠',
  },
  ik: {
    label: 'İnsan Kaynakları',
    aciklama: 'Personel yönetimi ve raporlara erişim',
    izinler: ['dashboard', 'personel', 'raporlar'],
    renk: '#ec4899',
    ikon: '👷',
  },
  izleyici: {
    label: 'İzleyici',
    aciklama: 'Yalnızca Dashboard ve Raporlar görüntülenebilir',
    izinler: ['dashboard', 'raporlar'],
    renk: '#94a3b8',
    ikon: '👁',
  },
}

export const ROL_LISTESI = Object.entries(ROL_TANIMLARI).map(([id, v]) => ({ id, ...v }))
