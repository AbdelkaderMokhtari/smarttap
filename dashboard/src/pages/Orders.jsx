import { useState, useEffect } from 'react'
import { listOrders, updateOrderStatus } from '../api'

const STATUS_ORDER = ['pending', 'preparing', 'ready', 'completed']

const STATUS_NEXT = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'completed',
}

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  preparing: 'bg-blue-100 text-blue-800',
  ready: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-slate-100 text-slate-500',
}

const STATUS_LABELS = {
  pending: 'Pending',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [advancing, setAdvancing] = useState(null)

  const loadOrders = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listOrders()
      setOrders(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
    const interval = setInterval(loadOrders, 15000)
    return () => clearInterval(interval)
  }, [])

  const handleAdvance = async (order) => {
    const next = STATUS_NEXT[order.status]
    if (!next) return
    setAdvancing(order.id)
    setError('')
    try {
      await updateOrderStatus(order.id, next)
      await loadOrders()
    } catch (err) {
      setError(err.message)
    } finally {
      setAdvancing(null)
    }
  }

  const activeOrders = orders.filter(o => o.status !== 'completed')
  const completedOrders = orders.filter(o => o.status === 'completed')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
        <button
          onClick={loadOrders}
          className="text-sm text-slate-500 hover:text-slate-700 border border-slate-300 rounded-md px-3 py-1"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      {loading && orders.length === 0 ? (
        <p className="text-slate-500">Loading orders…</p>
      ) : orders.length === 0 ? (
        <p className="text-slate-500">No orders yet.</p>
      ) : (
        <>
          {activeOrders.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Active ({activeOrders.length})
              </h2>
              <div className="space-y-3">
                {activeOrders
                  .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status))
                  .map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onAdvance={handleAdvance}
                      advancing={advancing === order.id}
                    />
                  ))}
              </div>
            </div>
          )}

          {completedOrders.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Completed ({completedOrders.length})
              </h2>
              <div className="space-y-3">
                {completedOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onAdvance={handleAdvance}
                    advancing={advancing === order.id}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function OrderCard({ order, onAdvance, advancing }) {
  const next = STATUS_NEXT[order.status]

  return (
    <div className="bg-white rounded-lg shadow-sm px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-slate-900">Order #{order.id}</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>
          <div className="text-sm text-slate-500">
            {order.restaurant_table?.label ?? `Table #${order.restaurant_table_id}`}
            {' · '}
            {formatTime(order.created_at)}
            {order.notes && <span className="ml-2 italic">"{order.notes}"</span>}
          </div>
          <div className="mt-2 space-y-0.5">
            {(order.order_items || []).map(item => (
              <div key={item.id} className="text-sm text-slate-700">
                {item.quantity}× {item.menu_item?.name ?? `Item #${item.menu_item_id}`}
                <span className="text-slate-400 ml-1">({item.price_da_at_order_time} DA each)</span>
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm font-semibold text-slate-900">
            Total: {order.total_da} DA
          </div>
        </div>

        {next && (
          <button
            onClick={() => onAdvance(order)}
            disabled={advancing}
            className="shrink-0 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white text-sm font-semibold px-3 py-2 rounded-md"
          >
            {advancing ? '…' : `Mark ${STATUS_LABELS[next]}`}
          </button>
        )}
      </div>
    </div>
  )
}