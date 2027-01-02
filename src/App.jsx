import { useEffect, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'
import { duesFor, mapsUrl, moroccoToday, nextMonths, pickLanguage, telUrl, whatsappUrl } from './rules.js'
import { applyTheme, startsDark } from './theme.js'
import Calendar from './Calendar.jsx'
import Estimate from './Estimate.jsx'
import Contact from './Contact.jsx'
import MadeBy from './MadeBy.jsx'
import { entries } from './entries.js'
import { common, texts } from './helper-texts.js'
import { reveal } from './search.js'
import Search from './Search.jsx'
import Helper, { HelperButton } from './Helper.jsx'
import { Drawer, MenuButton } from './Menu.jsx'

const languages = { fr: 'Français', en: 'English', ar: 'العربية' }

// Some phones block storage (private browsing); the site must still work.
const savedLang = () => { try { return localStorage.getItem('acc-lang') } catch { return null } }

export default function App() {
  const [lang, setLang] = useState(() => pickLanguage(savedLang(), navigator.languages))
  const [dark, setDark] = useState(startsDark)
  const t = strings[lang]
  const [contactInView, setContactInView] = useState(true)
  const [month, setMonth] = useState(null) // the month chosen in the calendar
  const [menu, setMenu] = useState(false)
  const [helper, setHelper] = useState(false)
  const words = texts[lang]
  const found = entries(lang)
  const ask = (s) => whatsappUrl(config.whatsappNumber, t.askText.replace('{s}', config.name).replace('{n}', s.name[lang]))

  const show = (id) => {
    const [kind, key] = id.split(':')
    if (kind === 'service') reveal(`service-${key}`)
    if (kind === 'price') reveal('price', 'start')
    if (kind === 'faq') { document.getElementById(`faq-${key}`).open = true; reveal(`faq-${key}`) }
    if (kind === 'date') {
      // The first month in which this date is still ahead.
      const today = moroccoToday()
      setMonth(nextMonths(today).findIndex((m) => duesFor(config.deadlines, m, today).some((d) => d.id === key && d.daysLeft >= 0)))
      reveal(`date-${key}`)
    }
  }
  const suggestion = (id) => {
    const x = found.find((e) => e.id === id)
    const service = config.services.find((s) => `service:${s.id}` === id)
    const act = service ? { label: words.askFor, run: () => window.open(ask(service), '_blank', 'noopener') } : { label: words.see, run: () => show(id) }
    return x && { ...x, show: () => show(id), act }
  }
  const groups = [
    { title: t.services, links: config.services.map((s) => ({ label: s.name[lang], onClick: () => show(`service:${s.id}`) })) },
    { title: words.dates, links: config.deadlines.map((d) => ({ label: d.name[lang], onClick: () => show(`date:${d.id}`) })) },
    { title: words.office, links: [
      { label: t.price, onClick: () => reveal('price', 'start') },
      { label: words.button, onClick: () => setHelper(true) },
      { label: t.how, onClick: () => reveal('how', 'start') },
      { label: t.team, onClick: () => reveal('team', 'start') },
      { label: t.reviews, onClick: () => reveal('reviews', 'start') },
      { label: t.faq, onClick: () => reveal('faq', 'start') },
      { label: t.write, onClick: () => reveal('contact', 'start') },
    ] },
  ]

  // The floating button would only cover content while other contact buttons are on screen.
  useEffect(() => {
    const seen = new Set()
    const watcher = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)
      setContactInView(seen.size > 0)
    })
    document.querySelectorAll('.mess, .contact').forEach((section) => watcher.observe(section))
    return () => watcher.disconnect()
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = `${config.name}, ${config.tagline[lang]}`
    document.querySelector('meta[name="description"]').content = config.description[lang]
  }, [lang])

  // Save only when the visitor chooses, so others keep following their phone.
  function chooseLang(code) {
    setLang(code)
    try { localStorage.setItem('acc-lang', code) } catch { /* ignore */ }
  }

  // Save only when the visitor chooses, so others keep following their phone.
  function toggleDark() {
    applyTheme(!dark)
    setDark(!dark)
    try { localStorage.setItem('acc-theme', dark ? 'light' : 'dark') } catch { /* ignore */ }
  }

  const hours = (range) => (range ? <bdi dir="ltr">{range.join(' – ')}</bdi> : t.closed)

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header>
        <MenuButton label={words.menu} onClick={() => setMenu(true)} />
        <a className="brand" href="#"><img src={`${import.meta.env.BASE_URL}${config.logo}`} alt="" width="34" height="34" /><span>{config.name}<small>{config.tagline[lang]}</small></span></a>
        <a className="phone" href={telUrl(config.phone)} dir="ltr">{config.phone}</a>
        <div className="tools">
          <div role="group" aria-label={t.language} className="languages">
            {Object.entries(languages).map(([code, label]) => (
              <button key={code} lang={code} aria-pressed={lang === code} onClick={() => chooseLang(code)}>{label}</button>
            ))}
          </div>
          <button className="theme" aria-pressed={dark} aria-label={t.darkMode} title={t.darkMode} onClick={toggleDark}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {dark
                ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19" /></>
                : <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />}
            </svg>
          </button>
        </div>
        <Search lang={lang} entries={found} onPick={show} onHelp={() => setHelper(true)} />
      </header>

      <main id="main" tabIndex={-1}>
        <section className="mess" aria-labelledby="mess-title">
          <p id="mess-title" className="mess-title">{t.messTitle}</p>
          <p>{t.messText}</p>
          <div>
            <a className="button" href={whatsappUrl(config.whatsappNumber, t.chatText.replace('{s}', config.name))} target="_blank" rel="noreferrer">{t.chat}</a>
            <a className="call" href={telUrl(config.phone)}>{t.call}</a>
          </div>
        </section>
        <Calendar lang={lang} t={t} chosen={month} setIndex={setMonth} />
        <Estimate lang={lang} t={t} />

        <section aria-labelledby="services-title">
          <h2 id="services-title">{t.services}</h2>
          <ul className="services">
            {config.services.map((s) => (
              <li key={s.id} id={`service-${s.id}`} tabIndex={-1} style={{ '--tint': `var(--${s.tint})` }}>
                <h3>{s.name[lang]}</h3>
                <p>{s.info[lang]}</p>
                <details>
                  <summary>{t.bring}</summary>
                  <ul>{s.bring[lang].map((item) => <li key={item}>{item}</li>)}</ul>
                </details>
                <strong>{t.from.replace('{p}', s.price)}</strong>
                <a href={ask(s)} target="_blank" rel="noreferrer">{t.ask}</a>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" tabIndex={-1} aria-labelledby="how-title">
          <h2 id="how-title">{t.how}</h2>
          <ol className="steps">
            {t.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </section>

        <section id="team" tabIndex={-1} aria-labelledby="team-title">
          <h2 id="team-title">{t.team}</h2>
          <p className="lead">{t.since.replace('{y}', config.team.since)}</p>
          <ul className="team">
            {config.team.members.map((m) => (
              <li key={m.name}>
                <span aria-hidden="true" style={{ '--tint': `var(--${m.tint})` }}>{m.name.split(' ').map((word) => word[0]).join('')}</span>
                <div><h3>{m.name}</h3><p>{m.role[lang]}</p></div>
              </li>
            ))}
          </ul>
          <p className="note">{t.sampleTeam}</p>
        </section>

        <section id="reviews" tabIndex={-1} aria-labelledby="reviews-title">
          <h2 id="reviews-title">{t.reviews}</h2>
          <ul className="reviews">
            {config.reviews.map((r) => <li key={r.name}><blockquote>{r.text[lang]}</blockquote><p>{r.name}</p></li>)}
          </ul>
          <p className="note">{t.sampleReviews}</p>
        </section>

        <section id="faq" tabIndex={-1} aria-labelledby="faq-title" className="faq">
          <h2 id="faq-title">{t.faq}</h2>
          {t.faqs.map(([question, answer], i) => <details key={question} id={`faq-${i}`} tabIndex={-1}><summary>{question}</summary><p>{answer}</p></details>)}
        </section>

        <section className="contact" id="contact" tabIndex={-1}>
          <Contact t={t} />
          <div>
            <h2>{t.hours}</h2>
            <dl>
              <div><dt>{t.week}</dt><dd>{hours(config.hours.week)}</dd></div>
              <div><dt>{t.saturday}</dt><dd>{hours(config.hours.saturday)}</dd></div>
              <div><dt>{t.sunday}</dt><dd>{t.closed}</dd></div>
            </dl>
            <p>{config.address[lang]}</p>
            <p className="links">
              <a href={telUrl(config.phone)}>{t.call}</a>
              <a href={mapsUrl(config.mapsQuery)} target="_blank" rel="noreferrer">{t.directions}</a>
            </p>
          </div>
        </section>
      </main>

      <footer>{config.name}<MadeBy lang={lang} /></footer>

      {/* Above the WhatsApp button while that one is on screen. */}
      <HelperButton lang={lang} raised={!contactInView} onClick={() => setHelper(true)} />
      <Drawer open={menu} onClose={() => setMenu(false)} label={words.menu} closeLabel={common[lang].close} groups={groups} />
      <Helper open={helper} onClose={() => setHelper(false)} lang={lang} item={suggestion} contactUrl={(text) => whatsappUrl(config.whatsappNumber, text)} />
      <a className={contactInView ? 'float away' : 'float'} href={whatsappUrl(config.whatsappNumber, t.chatText.replace('{s}', config.name))} target="_blank" rel="noreferrer">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.500a8.500 8.500 0 0 1-12.600 7.400L3 21l2.100-5.400A8.500 8.500 0 1 1 21 11.500z" /></svg>
        <span>{t.chat}</span>
      </a>
    </>
  )
}
