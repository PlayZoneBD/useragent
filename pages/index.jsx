import { useState } from 'react'
import UaList from '../components/UaList'

const OS_OPTIONS = [
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iOS' },
  { id: 'mac', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
  { id: 'linux', label: 'Linux' },
]

export default function Home() {
  const [selected, setSelected] = useState({
    android: true,
    ios: true,
    mac: true,
    windows: true,
    linux: false,
  })
  const [count, setCount] = useState(10)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function toggle(id) {
    setSelected(prev => ({ ...prev, [id]: !prev[id] }))
  }

  async function generate() {
    setError(null)
    const os = Object.keys(selected).filter(k => selected[k])
    if (os.length === 0) {
      setError('কমপক্ষে একটি OS সিলেক্ট করুন')
      return
    }
    if (count <= 0 || count > 500) {
      setError('Count must be between 1 and 500')
      return
    }
    setLoading(true)
    setResults([])

    try {
      const res = await fetch('/api/uagents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ os, count }),
      })
      if (!res.ok) {
        const t = await res.text()
        throw new Error(t || 'Server error')
      }
      const json = await res.json()
      setResults(json.uagents || [])
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-6xl bg-white shadow-2xl rounded-2xl p-6">
        <header className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">User-Agent Generator</h1>
            <p className="mt-1 text-sm text-slate-500">
              Generate authoritative or realistic User-Agent strings by OS. Trusted & production ready.
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-emerald-100 to-cyan-50 text-emerald-800">
              Trusted • Colorful • Pro
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="md:col-span-2 p-4 border rounded-lg">
            <h3 className="font-semibold mb-3">Operating Systems</h3>
            <div className="grid grid-cols-2 gap-2">
              {OS_OPTIONS.map(o => (
                <label key={o.id} className="flex items-center gap-3 p-2 border rounded hover:shadow-sm">
                  <input
                    type="checkbox"
                    checked={!!selected[o.id]}
                    onChange={() => toggle(o.id)}
                    className="w-4 h-4"
                  />
                  <div>
                    <div className="text-sm font-medium">{o.label}</div>
                    <div className="text-xs text-slate-400">Generate popular {o.label} UAs</div>
                  </div>
                </label>
              ))}
            </div>
            <div className="mt-4">
              <label className="text-sm block mb-1">Count</label>
              <input
                type="number"
                min={1}
                max={500}
                value={count}
                onChange={e => setCount(Number(e.target.value))}
                className="w-40 p-2 border rounded"
              />
              <div className="mt-2 text-xs text-slate-400">Max 500 per request (caching applied)</div>
            </div>
          </div>

          <div className="p-4 border rounded-lg flex flex-col justify-between">
            <div>
              <h3 className="font-semibold mb-2">Actions</h3>
              <p className="text-sm text-slate-500 mb-3">Generate UAs (API if configured, otherwise realistic fallback)</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={generate}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 text-white rounded-lg shadow"
                >
                  {loading ? 'Generating...' : 'Generate'}
                </button>
                <button
                  onClick={() => {
                    setResults([])
                    setError(null)
                  }}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-400">
              <div>Note: For official latest UAs, configure WhatIsMyBrowser API key in your Vercel Environment Variables.</div>
            </div>
          </div>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 border rounded text-red-700">{error}</div>}

        <UaList items={results} loading={loading} />
        <footer className="mt-8 text-center text-xs text-slate-400">© {new Date().getFullYear()} UA Generator — Built with care</footer>
      </div>
    </div>
  )
}
