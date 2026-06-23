// Eskiden Supabase'e bağlanıyordu — o proje artık mevcut değil (DNS çözülmüyordu).
// Şimdi aynı arayüzü (from().select().eq().single() / from().upsert()) taklit eden
// küçük bir shim ile yerel insaat-backend'e (Postgres) bağlanıyor.
// AppContext.jsx ve AuthContext.jsx'in hiçbir satırı değişmedi.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5002'

async function getJson(url) {
  const res  = await fetch(url)
  const json = await res.json()
  if (!json.ok) throw new Error(json.error || 'İstek başarısız')
  return json.data
}

function from(table) {
  return {
    select() {
      return {
        async then(resolve) {
          try {
            const data = await getJson(`${API_BASE}/api/${table}`)
            resolve({ data, error: null })
          } catch (err) {
            resolve({ data: null, error: err.message })
          }
        },
        eq(col, val) {
          return {
            single() {
              return {
                async then(resolve) {
                  try {
                    const data = await getJson(`${API_BASE}/api/${table}?${col}=${encodeURIComponent(val)}`)
                    resolve({ data, error: null })
                  } catch (err) {
                    resolve({ data: null, error: err.message })
                  }
                }
              }
            }
          }
        }
      }
    },
    async upsert(rows) {
      try {
        const res  = await fetch(`${API_BASE}/api/${table}`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(rows),
        })
        const json = await res.json()
        return { data: null, error: json.ok ? null : json.error }
      } catch (err) {
        return { data: null, error: err.message }
      }
    }
  }
}

export const supabase = { from }
