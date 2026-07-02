import { useEffect, useState } from 'react'
import { listDemoRequests } from '../api'

export default function DemoRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    listDemoRequests()
      .then(setRequests)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-slate-400">Loading...</p>
  if (error) return <p className="text-red-400">{error}</p>

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Demo Requests</h1>

      {requests.length === 0 && (
        <p className="text-slate-400">No demo requests yet.</p>
      )}

      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-semibold text-white">{r.restaurant_name}</h3>
                <p className="text-slate-400 text-sm">{r.name}</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-amber-900 text-amber-300">
                {r.status}
              </span>
            </div>
            <p className="text-slate-300 text-sm">📞 {r.phone}</p>
            {r.email && <p className="text-slate-300 text-sm">✉️ {r.email}</p>}
            {r.message && <p className="text-slate-400 text-sm mt-2 italic">"{r.message}"</p>}
            <p className="text-slate-600 text-xs mt-2">{new Date(r.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
