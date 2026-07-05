export const CONTACT_PHONE = '0779906247'

export const TABLE_TIERS = [
  { tier: 1, maxTables: 8, label: '1–8 tables' },
  { tier: 2, maxTables: 20, label: '9–20 tables' },
  { tier: 3, maxTables: Infinity, label: '21+ tables' },
]

export function getTierForTables(numTables) {
  const n = Number(numTables)
  if (!n || n < 1) return null
  const found = TABLE_TIERS.find((t) => n <= t.maxTables)
  return found ? found.tier : 3
}

export const PLANS = [
  {
    type: 'trial',
    name: 'Free Trial',
    priceLabel: 'Free',
    periodLabel: '30 days',
    description: 'Try every feature free for one month. No payment required.',
    highlight: false,
    tiers: null,
  },
  {
    type: 'monthly',
    name: 'Monthly',
    periodLabel: '/ month',
    description: 'Billed monthly. Price depends on your number of tables.',
    highlight: true,
    priceRangeLabel: '1,500 – 3,500 DA',
    tiers: [
      { tier: 1, price: 1500 },
      { tier: 2, price: 2500 },
      { tier: 3, price: 3500 },
    ],
  },
  {
    type: 'yearly',
    name: 'Yearly',
    periodLabel: '/ year',
    description: 'Billed yearly, same table-based tiers. Best value.',
    highlight: false,
    priceRangeLabel: '15,000 – 35,000 DA',
    tiers: [
      { tier: 1, price: 15000 },
      { tier: 2, price: 25000 },
      { tier: 3, price: 35000 },
    ],
  },
  {
    type: 'lifetime',
    name: 'Lifetime',
    priceLabel: '59,000 DA',
    periodLabel: 'one-time',
    description: 'Pay once. Use SmartTab forever, no renewals.',
    highlight: false,
    tiers: null,
  },
]

export function getPriceForPlan(planType, tier) {
  const plan = PLANS.find((p) => p.type === planType)
  if (!plan || !plan.tiers) return null
  const found = plan.tiers.find((t) => t.tier === tier)
  return found ? found.price : null
}