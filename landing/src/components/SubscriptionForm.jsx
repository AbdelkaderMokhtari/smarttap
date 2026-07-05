import { useState, useMemo } from 'react'
import { submitSubscriptionRequest } from '../api'
import { getTierForTables, getPriceForPlan, PLANS } from '../pricingData'

const PLAN_LABELS = {
  trial: 'Free Trial',
  monthly: 'Monthly',
  yearly: 'Yearly',
  lifetime: 'Lifetime',
}

export default function SubscriptionForm({ planType, onChangePlan }) {
  const [form, setForm] = useState({
    owner_name: '',
    owner_email: '',
    owner_password: '',
    owner_phone: '',
    restaurant_name: '',
    num_tables: '',
  })
  const [paymentProof, setPaymentProof] = useState(null)
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const requiresProof = planType !== 'trial'
  const needsTier = planType === 'monthly' || planType === 'yearly'

  const computedTier = useMemo(
    () => (needsTier ? getTierForTables(form.num_tables) : null),
    [needsTier, form.num_tables]
  )
  const computedPrice = useMemo(
    () => (computedTier ? getPriceForPlan(planType, computedTier) : null),
    [planType, computedTier]
  )

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (needsTier && !computedTier) {
      setStatus('error')
      setErrorMsg('Please enter your number of tables.')
      return
    }

    setStatus('loading')
    setErrorMsg('')

    try {
      await submitSubscriptionRequest({
        plan_type: planType,
        tier: computedTier,
        ...form,
        payment_proof: paymentProof,
      })
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setErrorMsg(err.message)
    }
  }

  if (status === 'success') {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8 text-center">
        <h3 className="text-xl font-bold text-emerald-800 mb-2">Request received!</h3>
        <p className="text-emerald-700">
          We'll review your submission and activate your account shortly. Feel free to call us to speed things up.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-2xl font-bold text-slate-900">{PLAN_LABELS[planType]}</h3>
        <button
          type="button"
          onClick={onChangePlan}
          className="text-sm text-slate-500 hover:text-amber-600 underline"
        >
          Change plan
        </button>
      </div>

      {status === 'error' && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-2 text-sm">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Restaurant Name</label>
        <input
          name="restaurant_name"
          value={form.restaurant_name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Number of Tables</label>
        <input
          type="number"
          name="num_tables"
          min={1}
          value={form.num_tables}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        {needsTier && computedTier && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 mt-2">
            This puts you in <strong>Tier {computedTier}</strong> — {computedPrice?.toLocaleString()} DA
            {planType === 'monthly' ? ' / month' : ' / year'}.
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Owner Name</label>
        <input
          name="owner_name"
          value={form.owner_name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Owner Email</label>
        <input
          type="email"
          name="owner_email"
          value={form.owner_email}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Choose a Password</label>
        <input
          type="password"
          name="owner_password"
          value={form.owner_password}
          onChange={handleChange}
          required
          minLength={8}
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <p className="text-xs text-slate-400 mt-1">
          At least 8 characters. This logs you into your dashboard once approved.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
        <input
          name="owner_phone"
          value={form.owner_phone}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {requiresProof && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Payment Proof (CCP or BaridiMob receipt)
          </label>
          <input
            type="file"
            accept="image/png,image/jpeg,application/pdf"
            onChange={(e) => setPaymentProof(e.target.files[0])}
            required
            className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-amber-50 file:text-amber-700 file:font-medium hover:file:bg-amber-100"
          />
          <p className="text-xs text-slate-400 mt-1">Image or PDF, max 5MB.</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold py-3 rounded-md"
      >
        {status === 'loading' ? 'Submitting…' : 'Submit Request'}
      </button>
    </form>
  )
}