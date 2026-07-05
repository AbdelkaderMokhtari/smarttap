import { useState } from 'react'
import { PAYMENT_DETAILS } from '../paymentDetails'

function CopyRow({ label, value }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-dashed border-[color:var(--stg-green)]/30 last:border-0">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wide text-[color:var(--stg-green)]/60 mb-1">
          {label}
        </div>
        <div className="font-mono-price text-lg text-[color:var(--stg-ink)] truncate">
          {value}
        </div>
      </div>
      <button
        type="button"
        onClick={copy}
        className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors ${
          copied
            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
            : 'bg-white border-[color:var(--stg-green)]/30 text-[color:var(--stg-green)] hover:border-[color:var(--stg-green)]'
        }`}
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  )
}

export default function PaymentInfo() {
  return (
    <div className="ticket-card rounded-md shadow-xl px-6 pt-8 pb-8 mx-1">
      <div className="flex items-start justify-between mb-1">
        <div>
          <p className="text-xs uppercase tracking-widest text-[color:var(--stg-green)]/60 mb-1">
            Payment details
          </p>
          <h3 className="font-display text-2xl font-bold text-[color:var(--stg-ink)]">
            Send your payment here
          </h3>
        </div>
        <span className="stamp-badge text-[10px] font-bold px-2 py-1 rounded-sm shrink-0 mt-1">
          MANUAL REVIEW
        </span>
      </div>

      <p className="text-sm text-[color:var(--stg-ink)]/70 mb-4">
        Transfer the plan amount using either method below, then upload your receipt in the
        form. We activate accounts by hand, usually within a few hours.
      </p>

      <div className="bg-white/50 rounded-md px-4">
        <CopyRow label="Account holder" value={PAYMENT_DETAILS.accountName} />
        <CopyRow label="CCP account" value={PAYMENT_DETAILS.ccp} />
        <CopyRow label="RIP (BaridiMob)" value={PAYMENT_DETAILS.ripBaridimob} />
      </div>

      <p className="text-xs text-[color:var(--stg-ink)]/50 mt-4">
        Double-check the name on the receiver matches the one above before sending.
      </p>
    </div>
  )
}