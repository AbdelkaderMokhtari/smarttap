import PricingSection from './components/PricingSection'
import { CONTACT_PHONE } from './pricingData'
import { useLanguage } from './i18n/LanguageContext'

function LanguageSwitcher() {
  const { lang, setLang } = useLanguage()
  const options = [
    { code: 'en', label: 'EN' },
    { code: 'fr', label: 'FR' },
    { code: 'ar', label: 'AR' },
  ]

  return (
    <div className="fixed top-4 end-4 z-50 flex bg-[color:var(--stg-paper)] rounded-full shadow-lg p-1 gap-1">
      {options.map((opt) => (
        <button
          key={opt.code}
          onClick={() => setLang(opt.code)}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
            lang === opt.code
              ? 'bg-[color:var(--stg-clay)] text-white'
              : 'text-[color:var(--stg-ink)]/60 hover:text-[color:var(--stg-ink)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function Hero() {
  const { t } = useLanguage()

  return (
    <header className="bg-[color:var(--stg-green)] text-white">
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20 text-center">
        <p className="font-mono-price text-xs tracking-widest text-[color:var(--stg-gold)] mb-5">
          {t.hero.eyebrow}
        </p>
        <h1 className="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight">
          {t.hero.title}
        </h1>
        <p className="text-lg text-[color:var(--stg-paper)]/80 max-w-2xl mx-auto mb-10">
          {t.hero.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <a
            href="#pricing"
            className="inline-block bg-[color:var(--stg-clay)] hover:opacity-90 text-white font-semibold px-8 py-3 rounded-md"
          >
            {t.hero.ctaPrimary}
          </a>
          <a
            href="#pricing"
            className="inline-block bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold px-8 py-3 rounded-md"
          >
            {t.hero.ctaSecondary}
          </a>
        </div>

        <p className="text-[color:var(--stg-paper)]/60 text-sm mb-16">
          {t.hero.callUs}{' '}
          <a href={`tel:${CONTACT_PHONE}`} className="text-[color:var(--stg-gold)] font-medium">
            {CONTACT_PHONE}
          </a>
        </p>

        <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto">
          {t.hero.stats.map((s) => (
            <div key={s.label} className="ticket-card rounded-md py-4 px-2">
              <p className="font-mono-price text-xl font-bold text-[color:var(--stg-ink)]">
                {s.value}
              </p>
              <p className="text-xs text-[color:var(--stg-ink)]/60 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}

function TrustBar() {
  const { t } = useLanguage()
  return (
    <div className="bg-[color:var(--stg-green-dark)] py-4">
      <div className="max-w-5xl mx-auto px-6 flex flex-wrap justify-center gap-x-8 gap-y-2">
        {t.trust.items.map((item) => (
          <span key={item} className="text-[color:var(--stg-paper)]/70 text-sm">
            ✓ {item}
          </span>
        ))}
      </div>
    </div>
  )
}

function Features() {
  const { t } = useLanguage()
  return (
    <section className="max-w-6xl mx-auto px-6 py-24">
      <h2 className="font-display text-3xl font-bold text-[color:var(--stg-paper)] text-center mb-12">
        {t.features.title}
      </h2>
      <div className="grid md:grid-cols-3 gap-8">
        {t.features.items.map((f) => (
          <div key={f.title} className="ticket-card rounded-md p-6 shadow-lg">
            <h3 className="font-display text-xl font-bold text-[color:var(--stg-ink)] mb-2">
              {f.title}
            </h3>
            <p className="text-[color:var(--stg-ink)]/70">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function HowItWorks() {
  const { t } = useLanguage()
  return (
    <section className="bg-[color:var(--stg-green-dark)] py-24">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="font-display text-3xl font-bold text-[color:var(--stg-paper)] text-center mb-16">
          {t.howItWorks.title}
        </h2>
        <div className="grid md:grid-cols-3 gap-10">
          {t.howItWorks.steps.map((step, i) => (
            <div key={step.title} className="text-center">
              <div className="font-mono-price w-12 h-12 rounded-full bg-[color:var(--stg-gold)] text-[color:var(--stg-ink)] font-bold flex items-center justify-center mx-auto mb-4 text-lg">
                {i + 1}
              </div>
              <h3 className="font-display text-lg font-bold text-[color:var(--stg-paper)] mb-2">
                {step.title}
              </h3>
              <p className="text-[color:var(--stg-paper)]/70 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  const { t } = useLanguage()
  return (
    <section className="max-w-3xl mx-auto px-6 py-24">
      <h2 className="font-display text-3xl font-bold text-[color:var(--stg-paper)] text-center mb-12">
        {t.faq.title}
      </h2>
      <div className="space-y-3">
        {t.faq.items.map((item) => (
          <details key={item.q} className="ticket-card rounded-md p-5 shadow-md group">
            <summary className="font-semibold text-[color:var(--stg-ink)] cursor-pointer list-none flex justify-between items-center gap-4">
              {item.q}
              <span className="text-[color:var(--stg-gold)] group-open:rotate-45 transition-transform text-xl leading-none">
                +
              </span>
            </summary>
            <p className="text-[color:var(--stg-ink)]/70 text-sm mt-3">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="text-center text-[color:var(--stg-paper)]/50 text-sm py-8 border-t border-white/10">
      SmartTab — {new Date().getFullYear()} · {t.footer.rights}
    </footer>
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <LanguageSwitcher />
      <Hero />
      <TrustBar />
      <Features />
      <HowItWorks />
      <PricingSection />
      <Faq />
      <Footer />
    </div>
  )
}