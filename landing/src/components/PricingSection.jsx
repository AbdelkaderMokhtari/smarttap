import { useState } from 'react'
import { PLANS, CONTACT_PHONE, TABLE_TIERS } from '../pricingData'
import SubscriptionForm from './SubscriptionForm'

export default function PricingSection() {
  const [selectedType, setSelectedType] = useState(null)

  const handleSelect = (type) => {
    setSelectedType(type)
    setTimeout(() => {
      document.getElementById('subscription-form')?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  return (
    <section id="pricing" className="max-w-6xl mx-auto px-6 py-20">
      <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">Choose your plan</h2>
      <p className="text-slate-500 text-center mb-12">
        Call us anytime to confirm your order:{' '}
        <a href={`tel:${CONTACT_PHONE}`} className="text-amber-600 font-semibold">
          {CONTACT_PHONE}
        </a>
      </p>

      <div className="grid md:grid-cols-4 gap-6">
        {PLANS.map((plan) => (
          <div
            key={plan.type}
            className={`bg-white rounded-xl p-6 flex flex-col ${
              plan.highlight ? 'ring-2 ring-amber-500 shadow-xl' : 'shadow-md'
            }`}
          >
            <h3 className="text-xl font-bold text-slate-900 mb-1">{plan.name}</h3>
            <p className="text-slate-500 text-sm mb-4">{plan.description}</p>

            <div className="mt-auto">
              <p className="text-2xl font-bold text-slate-900 mb-1">
                {plan.priceRangeLabel || plan.priceLabel}
              </p>
              <p className="text-slate-400 text-sm mb-4">{plan.periodLabel}</p>

              {plan.tiers && (
                <ul className="text-xs text-slate-400 mb-4 space-y-0.5">
                  {TABLE_TIERS.map((t) => (
                    <li key={t.tier}>Tier {t.tier}: {t.label}</li>
                  ))}
                </ul>
              )}

              <button
                onClick={() => handleSelect(plan.type)}
                className={`w-full px-4 py-2 rounded-md font-semibold text-sm ${
                  selectedType === plan.type
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-900 hover:bg-amber-600 text-white'
                }`}
              >
                {plan.type === 'trial' ? 'Start Free Trial' : plan.type === 'lifetime' ? 'Choose Lifetime' : `Choose ${plan.name}`}
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedType && (
        <div id="subscription-form" className="max-w-2xl mx-auto mt-16">
          <SubscriptionForm
            planType={selectedType}
            onChangePlan={() => setSelectedType(null)}
          />
        </div>
      )}
    </section>
  )
}