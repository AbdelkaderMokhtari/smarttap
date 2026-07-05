import { useState } from 'react'
import { PLANS, CONTACT_PHONE, TABLE_TIERS } from '../pricingData'
import SubscriptionForm from './SubscriptionForm'
import PaymentInfo from './PaymentInfo'

export default function PricingSection() {
  const [selectedType, setSelectedType] = useState(null)

  const handleSelect = (type) => {
    setSelectedType(type)
    setTimeout(() => {
      document.getElementById('subscription-form')?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  const requiresPayment = selectedType && selectedType !== 'trial'

  return (
    <section id="pricing" className="max-w-6xl mx-auto px-6 py-24">
      <div className="text-center mb-16">
        <p className="font-mono-price text-xs tracking-widest text-[color:var(--stg-gold)] mb-3">
          NO SETUP FEES · CANCEL ANYTIME
        </p>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-[color:var(--stg-paper)] mb-4">
          Pick your plan
        </h2>
        <p className="text-[color:var(--stg-paper)]/70">
          Prefer to talk it through first? Call us anytime:{' '}
          <a href={`tel:${CONTACT_PHONE}`} className="text-[color:var(--stg-gold)] font-semibold">
            {CONTACT_PHONE}
          </a>
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-8 pt-2">
        {PLANS.map((plan) => (
          <div
            key={plan.type}
            className={`ticket-card rounded-md p-6 flex flex-col ${
              plan.highlight ? 'shadow-2xl ring-2 ring-[color:var(--stg-gold)]' : 'shadow-lg'
            }`}
          >
            {plan.highlight && (
              <span className="stamp-badge self-start text-[10px] font-bold px-2 py-1 rounded-sm mb-3">
                MOST CHOSEN
              </span>
            )}

            <h3 className="font-display text-xl font-bold text-[color:var(--stg-ink)] mb-1">
              {plan.name}
            </h3>
            <p className="text-[color:var(--stg-ink)]/60 text-sm mb-6">{plan.description}</p>

            <div className="mt-auto">
              <p className="font-mono-price text-2xl font-bold text-[color:var(--stg-ink)] mb-1">
                {plan.priceRangeLabel || plan.priceLabel}
              </p>
              <p className="text-[color:var(--stg-ink)]/50 text-sm mb-4">{plan.periodLabel}</p>

              {plan.tiers && (
                <ul className="font-mono-price text-xs text-[color:var(--stg-ink)]/60 mb-5 space-y-1 border-t border-dashed border-[color:var(--stg-ink)]/20 pt-3">
                  {TABLE_TIERS.map((t) => (
                    <li key={t.tier} className="flex justify-between">
                      <span>Tier {t.tier}</span>
                      <span>{t.label}</span>
                    </li>
                  ))}
                </ul>
              )}

              <button
                onClick={() => handleSelect(plan.type)}
                className={`w-full px-4 py-2.5 rounded-md font-semibold text-sm transition-colors ${
                  selectedType === plan.type
                    ? 'bg-[color:var(--stg-clay)] text-white'
                    : 'bg-[color:var(--stg-green)] hover:bg-[color:var(--stg-clay)] text-white'
                }`}
              >
                {plan.type === 'trial'
                  ? 'Start Free Trial'
                  : plan.type === 'lifetime'
                  ? 'Choose Lifetime'
                  : `Choose ${plan.name}`}
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedType && (
        <div id="subscription-form" className="max-w-2xl mx-auto mt-20 space-y-8">
          {requiresPayment && <PaymentInfo />}
          <SubscriptionForm planType={selectedType} onChangePlan={() => setSelectedType(null)} />
        </div>
      )}
    </section>
  )
}