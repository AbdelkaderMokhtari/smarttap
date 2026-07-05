import { useEffect, useState } from 'react'
import {
  listSubscriptionRequests,
  approveSubscriptionRequest,
  rejectSubscriptionRequest,
} from '../api'

const API_BASE = import.meta.env.VITE_API_BASE
const DASHBOARD_PORT = '5173'
const KDS_PORT = '5175'

const STATUS_STYLES = {
  pending: 'bg-amber-900 text-amber-300',
  approved: 'bg-emerald-900 text-emerald-300',
  rejected: 'bg-red-900 text-red-300',
}

const PLAN_LABELS = {
  trial: 'Free Trial',
  monthly: 'Monthly',
  yearly: 'Yearly',
  lifetime: 'Lifetime',
}

export default function SubscriptionRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actioningId, setActioningId] = useState(null)
  const [justApproved, setJustApproved] = useState(null)

  const load = () => {
    setLoading(true)
    listSubscriptionRequests()
      .then(setRequests)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const suggestSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const buildLinksFromDomain = (domain, ownerPhone) => {
    const dashboardUrl = 'http://' + domain + ':' + DASHBOARD_PORT
    const kdsUrl = 'http://' + domain + ':' + KDS_PORT
    const message =
      'Congratulations, your SmartTab subscription has been approved! Here is your dashboard link: ' +
      dashboardUrl +
      ' and your kitchen display link: ' +
      kdsUrl +
      '. Log in with the same email and password you registered with.'
    const cleanPhone = (ownerPhone || '').replace(/[^0-9]/g, '')
    const whatsappUrl =
      'https://wa.me/213' + cleanPhone.replace(/^0/, '') + '?text=' + encodeURIComponent(message)

    setJustApproved({
      domain: domain,
      hostsCommand:
        'Add-Content -Path "C:\\Windows\\System32\\drivers\\etc\\hosts" -Value "127.0.0.1 ' + domain + '"',
      dashboardUrl: dashboardUrl,
      kdsUrl: kdsUrl,
      whatsappUrl: whatsappUrl,
    })
  }

  const handleApprove = async (id, restaurantName, ownerPhone) => {
    const suggested = suggestSlug(restaurantName)
    const customSlug = prompt(
      'Enter the subdomain slug for this tenant (letters, numbers, dashes only). This becomes: slug.smarttab.test',
      suggested
    )

    if (customSlug === null) return

    const cleanSlug = customSlug.trim()
    if (!cleanSlug) {
      alert('Slug cannot be empty.')
      return
    }

    setActioningId(id)
    try {
      const result = await approveSubscriptionRequest(id, cleanSlug)
      buildLinksFromDomain(result.domain, ownerPhone)
      load()
    } catch (err) {
      alert(err.message)
    } finally {
      setActioningId(null)
    }
  }

  const handleReject = async (id) => {
    const note = prompt('Optional reason for rejection:') || ''
    setActioningId(id)
    try {
      await rejectSubscriptionRequest(id, note)
      load()
    } catch (err) {
      alert(err.message)
    } finally {
      setActioningId(null)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  if (loading) return <p className="text-slate-400">Loading...</p>
  if (error) return <p className="text-red-400">{error}</p>

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Subscription Requests</h1>

      {justApproved && (
        <div className="bg-emerald-950 border border-emerald-700 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-emerald-300 font-semibold">Tenant: {justApproved.domain}</h3>
            <button onClick={() => setJustApproved(null)} className="text-slate-500 hover:text-white text-sm">✕</button>
          </div>

          <p className="text-slate-300 text-sm mb-2">1. Run this once in an Admin PowerShell (only needed the first time this tenant logs in):</p>
          <div className="flex gap-2 mb-4">
            <code className="flex-1 bg-slate-900 text-emerald-400 text-xs p-2 rounded overflow-x-auto">{justApproved.hostsCommand}</code>
            <button onClick={() => copyToClipboard(justApproved.hostsCommand)} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded">Copy</button>
          </div>

          <p className="text-slate-300 text-sm mb-2">2. Dashboard link (menu, tables, orders):</p>
          <div className="flex gap-2 mb-4">
            <a href={justApproved.dashboardUrl} target="_blank" rel="noreferrer" className="flex-1 bg-slate-900 text-amber-400 text-xs p-2 rounded overflow-x-auto underline">{justApproved.dashboardUrl}</a>
            <button onClick={() => copyToClipboard(justApproved.dashboardUrl)} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded">Copy</button>
          </div>

          <p className="text-slate-300 text-sm mb-2">3. Kitchen display link (KDS):</p>
          <div className="flex gap-2 mb-4">
            <a href={justApproved.kdsUrl} target="_blank" rel="noreferrer" className="flex-1 bg-slate-900 text-amber-400 text-xs p-2 rounded overflow-x-auto underline">{justApproved.kdsUrl}</a>
            <button onClick={() => copyToClipboard(justApproved.kdsUrl)} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded">Copy</button>
          </div>

          <a href={justApproved.whatsappUrl} target="_blank" rel="noreferrer" className="inline-block px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-sm rounded-md">Send both links via WhatsApp</a>
        </div>
      )}

      {requests.length === 0 && (
        <p className="text-slate-400">No subscription requests yet.</p>
      )}

      <div className="space-y-3">
        {requests.map((r) => {
          const proofUrl = API_BASE + '/storage/' + r.payment_proof_path
          const planLabel = PLAN_LABELS[r.plan_type] + (r.tier ? ' — Tier ' + r.tier : '')

          return (
            <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-semibold text-white">{r.restaurant_name}</h3>
                  <p className="text-slate-400 text-sm">{r.owner_name}</p>
                </div>
                <span className={'text-xs px-2 py-1 rounded-full ' + STATUS_STYLES[r.status]}>
                  {r.status}
                </span>
              </div>

              <p className="text-slate-300 text-sm">📦 {planLabel} · {r.num_tables} tables</p>
              <p className="text-slate-300 text-sm">📞 {r.owner_phone}</p>
              <p className="text-slate-300 text-sm">✉️ {r.owner_email}</p>

              {r.payment_proof_path && (
                <a href={proofUrl} target="_blank" rel="noreferrer" className="inline-block text-amber-400 text-sm underline mt-2">View payment proof</a>
              )}

              {r.admin_note && (
                <p className="text-slate-400 text-sm mt-2 italic">Note: "{r.admin_note}"</p>
              )}

              <p className="text-slate-600 text-xs mt-2">{new Date(r.created_at).toLocaleString()}</p>

              {r.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleApprove(r.id, r.restaurant_name, r.owner_phone)}
                    disabled={actioningId === r.id}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-sm rounded-md"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(r.id)}
                    disabled={actioningId === r.id}
                    className="px-3 py-1.5 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white text-sm rounded-md"
                  >
                    Reject
                  </button>
                </div>
              )}

              {r.status === 'approved' && r.tenant_domain && (
                <button
                  onClick={() => buildLinksFromDomain(r.tenant_domain, r.owner_phone)}
                  className="mt-3 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-md"
                >
                  View Links
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}