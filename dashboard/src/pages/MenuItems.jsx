import { useState, useEffect } from 'react'
import {
  listMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  listCategories,
} from '../api'

export default function MenuItems() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const emptyForm = { category_id: '', name: '', description: '', price_da: '', is_available: true }
  const [newItem, setNewItem] = useState(emptyForm)

  const [editingId, setEditingId] = useState(null)
  const [editItem, setEditItem] = useState(emptyForm)

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [itemsData, catsData] = await Promise.all([listMenuItems(), listCategories()])
      setItems(itemsData)
      setCategories(catsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await createMenuItem(newItem)
      setNewItem(emptyForm)
      await loadAll()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (item) => {
    setEditingId(item.id)
    setEditItem({
      category_id: item.category_id,
      name: item.name,
      description: item.description || '',
      price_da: item.price_da,
      is_available: item.is_available,
    })
  }

  const cancelEdit = () => setEditingId(null)

  const saveEdit = async (id) => {
    setError('')
    try {
      await updateMenuItem(id, editItem)
      setEditingId(null)
      await loadAll()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete menu item "${name}"? This cannot be undone.`)) return
    setError('')
    try {
      await deleteMenuItem(id)
      await loadAll()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Menu Items</h1>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="bg-white rounded-lg shadow-sm p-4 mb-6 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
            <select
              value={newItem.category_id}
              onChange={(e) => setNewItem({ ...newItem, category_id: e.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Description (optional)</label>
          <input
            type="text"
            value={newItem.description}
            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-end gap-4">
          <div className="w-32">
            <label className="block text-xs font-medium text-slate-500 mb-1">Price (DA)</label>
            <input
              type="number"
              value={newItem.price_da}
              onChange={(e) => setNewItem({ ...newItem, price_da: e.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 pb-2">
            <input
              type="checkbox"
              checked={newItem.is_available}
              onChange={(e) => setNewItem({ ...newItem, is_available: e.target.checked })}
              className="rounded border-slate-300"
            />
            Available
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="ml-auto bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold px-4 py-2 rounded-md"
          >
            {submitting ? 'Adding…' : 'Add Menu Item'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading menu items…</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">No menu items yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.id} className="px-4 py-3">
              {editingId === item.id ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={editItem.category_id}
                      onChange={(e) => setEditItem({ ...editItem, category_id: e.target.value })}
                      className="px-2 py-1 border border-slate-300 rounded-md"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editItem.name}
                      onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                      className="px-2 py-1 border border-slate-300 rounded-md"
                    />
                  </div>
                  <input
                    type="text"
                    value={editItem.description}
                    onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                    placeholder="Description"
                    className="w-full px-2 py-1 border border-slate-300 rounded-md"
                  />
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={editItem.price_da}
                      onChange={(e) => setEditItem({ ...editItem, price_da: e.target.value })}
                      className="w-24 px-2 py-1 border border-slate-300 rounded-md"
                    />
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={editItem.is_available}
                        onChange={(e) => setEditItem({ ...editItem, is_available: e.target.checked })}
                      />
                      Available
                    </label>
                    <div className="ml-auto flex gap-2">
                      <button onClick={() => saveEdit(item.id)} className="text-sm font-medium text-emerald-600 hover:text-emerald-800">
                        Save
                      </button>
                      <button onClick={cancelEdit} className="text-sm font-medium text-slate-500 hover:text-slate-700">
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-slate-900">{item.name}</span>
                    <span className="ml-2 text-sm text-slate-400">({item.category?.name})</span>
                    {item.description && <div className="text-sm text-slate-500">{item.description}</div>}
                    <div className="text-sm text-slate-700 mt-1">
                      {item.price_da} DA —{' '}
                      <span className={item.is_available ? 'text-emerald-600' : 'text-red-500'}>
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => startEdit(item)} className="text-sm font-medium text-amber-600 hover:text-amber-800">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(item.id, item.name)} className="text-sm font-medium text-red-500 hover:text-red-700">
                      Delete
                    </button>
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