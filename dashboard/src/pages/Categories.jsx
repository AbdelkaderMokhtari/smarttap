import { useState, useEffect } from 'react'
import { listCategories, createCategory, updateCategory, deleteCategory } from '../api'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [newName, setNewName] = useState('')
  const [newOrder, setNewOrder] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editOrder, setEditOrder] = useState(0)

  const loadCategories = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listCategories()
      setCategories(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await createCategory(newName, Number(newOrder))
      setNewName('')
      setNewOrder(0)
      await loadCategories()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (cat) => {
    setEditingId(cat.id)
    setEditName(cat.name)
    setEditOrder(cat.display_order)
  }

  const cancelEdit = () => {
    setEditingId(null)
  }

  const saveEdit = async (id) => {
    setError('')
    try {
      await updateCategory(id, editName, Number(editOrder))
      setEditingId(null)
      await loadCategories()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"? This cannot be undone.`)) return
    setError('')
    try {
      await deleteCategory(id)
      await loadCategories()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Categories</h1>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="bg-white rounded-lg shadow-sm p-4 mb-6 flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="w-32">
          <label className="block text-xs font-medium text-slate-500 mb-1">Display Order</label>
          <input
            type="number"
            value={newOrder}
            onChange={(e) => setNewOrder(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold px-4 py-2 rounded-md"
        >
          {submitting ? 'Adding…' : 'Add Category'}
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading categories…</p>
      ) : categories.length === 0 ? (
        <p className="text-slate-500">No categories yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {categories
            .sort((a, b) => a.display_order - b.display_order)
            .map((cat) => (
              <div key={cat.id} className="flex items-center justify-between px-4 py-3">
                {editingId === cat.id ? (
                  <>
                    <div className="flex gap-3 flex-1">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 px-2 py-1 border border-slate-300 rounded-md"
                      />
                      <input
                        type="number"
                        value={editOrder}
                        onChange={(e) => setEditOrder(e.target.value)}
                        className="w-24 px-2 py-1 border border-slate-300 rounded-md"
                      />
                    </div>
                    <div className="flex gap-2 ml-3">
                      <button
                        onClick={() => saveEdit(cat.id)}
                        className="text-sm font-medium text-emerald-600 hover:text-emerald-800"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="text-sm font-medium text-slate-500 hover:text-slate-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <span className="font-medium text-slate-900">{cat.name}</span>
                      <span className="ml-3 text-sm text-slate-400">order: {cat.display_order}</span>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => startEdit(cat)}
                        className="text-sm font-medium text-amber-600 hover:text-amber-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        className="text-sm font-medium text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}