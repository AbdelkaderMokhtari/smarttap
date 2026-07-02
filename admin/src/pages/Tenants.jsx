import { useEffect, useState } from 'react'
import { listTenants, createTenant } from '../api'

export default function Tenants() {
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    slug: '',
    owner_name: '',
    owner_email: '',
    owner_password: '',
    plan_slug: 'starter',
  })
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)

  const loadTenants = () => {
    setLoading(true)
    listTenants()
      .then(setTenants)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadTenants()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    setCreating(true)
    try {
      await createTenant(form)
      setForm({ slug: '', owner_name: '', owner_email: '', owner_password: '', plan_slug: 'starter' })
      setShowForm(false)
      loadTenants()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Tenants</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2 rounded-md"
        >
          {showForm ? 'Cancel' : '+ Create Tenant'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 rounded-lg p-6 mb-6 space-y-4">
          {formError && (
            <div className="text-sm text-red-400 bg-red-950 border border-red-800 rounded-md px-3 py-2">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-sm text-slate-300 mb-1">Slug (subdomain)</label>
            <input
              name="slug"
              value={form.slug}
              onChange={handleChange}
              placeholder="e.g. restaurant6"
              required
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Owner Name</label>
            <input
              name="owner_name"
              value={form.owner_name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Owner Email</label>
            <input
              type="email"
              name="owner_email"
              value={form.owner_email}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Owner Password</label>
            <input
              type="text"
              name="owner_password"
              value={form.owner_password}
              onChange={handleChange}
              required
              minLength={8}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Plan</label>
            <select
              name="plan_slug"
              value={form.plan_slug}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="starter">Starter</option>
              <option value="pro">Pro</option>
              <option value="premium">Premium</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-slate-700 text-white font-semibold py-2 rounded-md"
          >
            {creating ? 'Creating...' : 'Create Tenant'}
          </button>
        </form>
      )}

      {loading && <p className="text-slate-400">Loading...</p>}
      {error && <p className="text-red-400">{error}</p>}

      <div className="space-y-3">
        {tenants.map((t) => (
          <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white">{t.id}</h3>
            {t.domains?.map((d) => (
              <p key={d.id} className="text-slate-400 text-sm">{d.domain}</p>
            ))}
            {t.subscriptions?.[0] && (
              <p className="text-slate-400 text-sm mt-1">
                Status: <span className="text-amber-400">{t.subscriptions[0].status}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
