import { useState, useMemo } from 'react'
import { submitSubscriptionRequest } from '../api'
import { getTierForTables, getPriceForPlan } from '../pricingData'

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
      <div className="ticket-card rounded-md p-8 text-center shadow-xl mx-1">
        <span className="stamp-badge inline-block text-xs font-bold px-3 py-1.5 rounded-sm mb-4">
          RECEIVED
        </span>
        <h3 className="font-display text-2xl font-bold text-[color:var(--stg-ink)] mb-2">
          Request received!
        </h3>
        <p className="text-[color:var(--stg-ink)]/70">
          We'll review your submission and activate your account shortly. Feel free to call us
          to speed things up.
        </p>
      </div>
    )
  }

  const inputClass =
    'w-full px-3 py-2 border border-[color:var(--stg-ink)]/20 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--stg-gold)]'
  const labelClass = 'block text-sm font-medium text-[color:var(--stg-ink)]/80 mb-1'

  return (
    <form onSubmit={handleSubmit} className="ticket-card rounded-md shadow-xl p-8 space-y-4 mx-1">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display text-2xl font-bold text-[color:var(--stg-ink)]">
          {PLAN_LABELS[planType]}
        </h3>
        <button
          type="button"
          onClick={onChangePlan}
          className="text-sm text-[color:var(--stg-ink)]/50 hover:text-[color:var(--stg-clay)] underline"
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
        <label className={labelClass}>Restaurant Name</label>
        <input
          name="restaurant_name"
          value={form.restaurant_name}
          onChange={handleChange}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Number of Tables</label>
        <input
          type="number"
          name="num_tables"
          min={1}
          value={form.num_tables}
          onChange={handleChange}
          required
          className={inputClass}
        />
        {needsTier && computedTier && (
          <p className="font-mono-price text-sm text-[color:var(--stg-ink)] bg-[color:var(--stg-gold)]/20 border border-[color:var(--stg-gold)]/40 rounded-md px-3 py-2 mt-2">
            Tier {computedTier} — {computedPrice?.toLocaleString()} DA
            {planType === 'monthly' ? ' / month' : ' / year'}
          </p>
        )}
      </div>

      <div>
        <label className={labelClass}>Owner Name</label>
        <input
          name="owner_name"
          value={form.owner_name}
          onChange={handleChange}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Owner Email</label>
        <input
          type="email"
          name="owner_email"
          value={form.owner_email}
          onChange={handleChange}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Choose a Password</label>
        <input
          type="password"
          name="owner_password"
          value={form.owner_password}
          onChange={handleChange}
          required
          minLength={8}
          className={inputClass}
        />
        <p className="text-xs text-[color:var(--stg-ink)]/50 mt-1">
          At least 8 characters. This logs you into your dashboard once approved.
        </p>
      </div>

      <div>
        <label className={labelClass}>Phone</label>
        <input
          name="owner_phone"
          value={form.owner_phone}
          onChange={handleChange}
          required
          className={inputClass}
        />
      </div>

      {requiresProof && (
        <div>
          <label className={labelClass}>Payment Proof (CCP or BaridiMob receipt)</label>
          <input
            type="file"
            accept="image/png,image/jpeg,application/pdf"
            onChange={(e) => setPaymentProof(e.target.files[0])}
            required
            className="w-full text-sm text-[color:var(--stg-ink)]/70 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-[color:var(--stg-gold)]/20 file:text-[color:var(--stg-ink)] file:font-medium hover:file:bg-[color:var(--stg-gold)]/30"
          />
          <p className="text-xs text-[color:var(--stg-ink)]/50 mt-1">Image or PDF, max 5MB.</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full bg-[color:var(--stg-clay)] hover:opacity-90 disabled:opacity-50 text-white font-semibold py-3 rounded-md"
      >
        {status === 'loading' ? 'Submitting…' : 'Submit Request'}
      </button>
    </form>
  )
}