import { useApp } from '../contexts/AppContext'

export default function YakindaGeliyor({ modul }) {
  const { tema, TEMALAR } = useApp()
  const t = TEMALAR[tema]
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: t['--bg-page'] }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🚧</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: t['--text-primary'], marginBottom: 8 }}>{modul}</div>
        <div style={{ fontSize: 14, color: t['--text-secondary'] }}>Bu modül yakında eklenecek.</div>
      </div>
    </div>
  )
}
