import { useState, useEffect } from 'react'
import { listTables, createTable, updateTable, deleteTable } from '../api'

const qrCodeUrl = (data, size = 400) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`

export default function Tables() {
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editLabel, setEditLabel] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)

  const loadTables = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listTables()
      setTables(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTables()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await createTable(newLabel)
      setNewLabel('')
      await loadTables()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (table) => {
    setEditingId(table.id)
    setEditLabel(table.label)
  }

  const cancelEdit = () => setEditingId(null)

  const saveEdit = async (id) => {
    setError('')
    try {
      await updateTable(id, editLabel)
      setEditingId(null)
      await loadTables()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Delete table "${label}"? Its QR code will stop working immediately.`)) return
    setError('')
    try {
      await deleteTable(id)
      await loadTables()
    } catch (err) {
      setError(err.message)
    }
  }

  const copyUrl = (table) => {
    navigator.clipboard.writeText(table.menu_url)
    setCopiedId(table.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const downloadQr = async (table) => {
    setError('')
    setDownloadingId(table.id)
    try {
      const url = qrCodeUrl(table.menu_url)
      const res = await fetch(url)
      if (!res.ok) throw new Error('Could not generate QR code image.')
      const blob = await res.blob()

      const objectUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      const safeLabel = table.label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
      link.download = `smarttab-qr-${safeLabel || table.id}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(objectUrl)
    } catch (err) {
      setError(err.message)
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Tables & QR Codes</h1>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="bg-white rounded-lg shadow-sm p-4 mb-6 flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-500 mb-1">Table Label</label>
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="e.g. Table 4, Terrace 2"
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold px-4 py-2 rounded-md"
        >
          {submitting ? 'Adding…' : 'Add Table'}
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading tables…</p>
      ) : tables.length === 0 ? (
        <p className="text-slate-500">No tables yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {tables.map((table) => (
            <div key={table.id} className="px-4 py-4">
              {editingId === table.id ? (
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    className="flex-1 px-2 py-1 border border-slate-300 rounded-md"
                  />
                  <button onClick={() => saveEdit(table.id)} className="text-sm font-medium text-emerald-600 hover:text-emerald-800">Save</button>
                  <button onClick={cancelEdit} className="text-sm font-medium text-slate-500 hover:text-slate-700">Cancel</button>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900">{table.label}</div>
                    <div className="text-xs text-slate-400 mt-1 font-mono truncate">{table.menu_url}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => copyUrl(table)}
                      className={`text-xs px-2 py-1 rounded border font-medium transition-colors ${
                        copiedId === table.id
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-white border-slate-300 text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      {copiedId === table.id ? 'Copied!' : 'Copy URL'}
                    </button>
                    <button
                      onClick={() => downloadQr(table)}
                      disabled={downloadingId === table.id}
                      className="text-xs px-2 py-1 rounded border font-medium bg-white border-slate-300 text-slate-600 hover:border-slate-400 disabled:opacity-50"
                    >
                      {downloadingId === table.id ? 'Generating…' : 'Download QR'}
                    </button>
                    <button onClick={() => startEdit(table)} className="text-sm font-medium text-amber-600 hover:text-amber-800">Edit</button>
                    <button onClick={() => handleDelete(table.id, table.label)} className="text-sm font-medium text-red-500 hover:text-red-700">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}