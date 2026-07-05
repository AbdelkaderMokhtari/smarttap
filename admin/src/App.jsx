import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import DemoRequests from './pages/DemoRequests'
import Tenants from './pages/Tenants'
import SubscriptionRequests from './pages/SubscriptionRequests'

function Dashboard() {
  const { logout } = useAuth()
  const [page, setPage] = useState('subscription-requests')

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="w-56 bg-slate-900 border-r border-slate-800 p-4 flex flex-col">
        <h2 className="text-white font-bold text-lg mb-8">SmartTab Admin</h2>

        <nav className="space-y-2 flex-1">
          <button
            onClick={() => setPage('subscription-requests')}
            className={`w-full text-left px-3 py-2 rounded-md ${page === 'subscription-requests' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            Subscription Requests
          </button>
          <button
            onClick={() => setPage('demo-requests')}
            className={`w-full text-left px-3 py-2 rounded-md ${page === 'demo-requests' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            Demo Requests
          </button>
          <button
            onClick={() => setPage('tenants')}
            className={`w-full text-left px-3 py-2 rounded-md ${page === 'tenants' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            Tenants
          </button>
        </nav>

        <button onClick={logout} className="text-slate-500 hover:text-white text-sm text-left">
          Log out
        </button>
      </aside>

      <main className="flex-1 p-8">
        {page === 'subscription-requests' && <SubscriptionRequests />}
        {page === 'demo-requests' && <DemoRequests />}
        {page === 'tenants' && <Tenants />}
      </main>
    </div>
  )
}

export default function App() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Dashboard /> : <Login />
}