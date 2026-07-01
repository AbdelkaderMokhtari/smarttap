import { useEffect, useState, useCallback } from 'react'
import { useAuth } from './context/AuthContext'
import { getEcho } from './echo'
import { listOrders, updateOrderStatus } from './api'
import Login from './pages/Login'

const NEXT_STATUS = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'completed',
  completed: null,
}

const COLUMNS = [
  { key: 'pending', label: 'PENDING', color: 'border-red-600' },
  { key: 'preparing', label: 'PREPARING', color: 'border-amber-500' },
  { key: 'ready', label: 'READY', color: 'border-emerald-500' },
  { key: 'completed', label: 'COMPLETED', color: 'border-slate-600' },
]

function OrderCard({ order, onAdvance }) {
  const next = NEXT_STATUS[order.status]

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-3">
      <div className="flex justify-between items-center mb-2">
        <span className="text-2xl font-bold text-white">
          Table {order.restaurant_table?.label ?? '—'}
        </span>
        <span className="text-lg text-slate-400">#{order.id}</span>
      </div>

      <ul className="mb-3">
        {order.order_items?.map((item) => (
          <li key={item.id} className="text-lg text-slate-200">
            {item.quantity}× {item.menu_item?.name}
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="text-sm text-amber-400 mb-3 italic">Note: {order.notes}</p>
      )}

      {next && (
        <button
          onClick={() => onAdvance(order.id, next)}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-lg text-lg"
        >
          Mark as {next.toUpperCase()}
        </button>
      )}
    </div>
  )
}

function Board() {
  const { user, logout } = useAuth()
  const [orders, setOrders] = useState([])

  const upsertOrder = useCallback((incoming) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === incoming.id)
      if (exists) {
        return prev.map((o) => (o.id === incoming.id ? incoming : o))
      }
      return [incoming, ...prev]
    })
  }, [])

  useEffect(() => {
    listOrders().then(setOrders).catch(console.error)
  }, [])

  useEffect(() => {
    if (!user?.tenant_id) return

    const echo = getEcho()
    const channel = echo.channel(`orders.${user.tenant_id}`)

    channel.listen('.order.placed', (e) => upsertOrder(e.order))
    channel.listen('.order.status.updated', (e) => upsertOrder(e.order))

    return () => {
      echo.leave(`orders.${user.tenant_id}`)
    }
  }, [user, upsertOrder])

  const handleAdvance = async (id, nextStatus) => {
    try {
      const updated = await updateOrderStatus(id, nextStatus)
      upsertOrder(updated)
    } catch (err) {
      console.error(err)
      alert(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-white">Kitchen Display</h1>
        <button
          onClick={logout}
          className="text-slate-400 hover:text-white text-sm underline"
        >
          Log out
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map((col) => (
          <div key={col.key} className={`border-t-4 ${col.color} pt-3`}>
            <h2 className="text-xl font-bold text-white mb-3">{col.label}</h2>
            {orders
              .filter((o) => o.status === col.key)
              .map((order) => (
                <OrderCard key={order.id} order={order} onAdvance={handleAdvance} />
              ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Board /> : <Login />
}