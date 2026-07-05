import PricingSection from './components/PricingSection'
import { CONTACT_PHONE } from './pricingData'

const FEATURES = [
  { title: 'QR Menus', desc: 'Customers scan and order instantly from their table, no app required.' },
  { title: 'Live Kitchen Display', desc: 'Orders appear in your kitchen in real time, no printer needed.' },
  { title: 'Owner Dashboard', desc: 'Manage your menu, tables, and orders from any device.' },
]

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-6 py-24 text-center">
          <h1 className="text-5xl font-bold mb-4">SmartTab</h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
            The all-in-one restaurant platform for Algeria. QR menus, live orders, and a kitchen display that just works.
          </p>
          <a href="#pricing" className="inline-block bg-amber-600 hover:bg-amber-700 text-white font-semibold px-8 py-3 rounded-md">
            See Pricing
          </a>
          <p className="text-slate-400 text-sm mt-4">
            Or call us directly:{' '}
            <a href={`tel:${CONTACT_PHONE}`} className="text-amber-500 font-medium">
              {CONTACT_PHONE}
            </a>
          </p>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">
          Everything your restaurant needs
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <PricingSection />

      <footer className="text-center text-slate-400 text-sm py-8">SmartTab</footer>
    </div>
  )
}