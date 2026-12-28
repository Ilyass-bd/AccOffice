import { useEffect, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'
import { mapsUrl, pickLanguage, telUrl, whatsappUrl } from './rules.js'
import { applyTheme, startsDark } from './theme.js'
import Calendar from './Calendar.jsx'
import Estimate from './Estimate.jsx'
import Contact from './Contact.jsx'
import MadeBy from './MadeBy.jsx'

const languages = { fr: 'Français', en: 'English', ar: 'العربية' }

// Some phones block storage (private browsing); the site must still work.
const savedLang = () => { try { return localStorage.getItem('acc-lang') } catch { return null } }

export default function App() {
  const [lang, setLang] = useState(() => pickLanguage(savedLang(), navigator.languages))
  const [dark, setDark] = useState(startsDark)
  const t = strings[lang]
  const [contactInView, setContactInView] = useState(true)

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
        <Calendar lang={lang} t={t} />
        <Estimate lang={lang} t={t} />

        <section aria-labelledby="services-title">
          <h2 id="services-title">{t.services}</h2>
          <ul className="services">
            {config.services.map((s) => (
              <li key={s.id} style={{ '--tint': `var(--${s.tint})` }}>
                <h3>{s.name[lang]}</h3>
                <p>{s.info[lang]}</p>
                <details>
                  <summary>{t.bring}</summary>
                  <ul>{s.bring[lang].map((item) => <li key={item}>{item}</li>)}</ul>
                </details>
                <strong>{t.from.replace('{p}', s.price)}</strong>
                <a href={whatsappUrl(config.whatsappNumber, t.askText.replace('{s}', config.name).replace('{n}', s.name[lang]))} target="_blank" rel="noreferrer">{t.ask}</a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-title">
          <h2 id="how-title">{t.how}</h2>
          <ol className="steps">
            {t.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </section>

        <section aria-labelledby="team-title">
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

        <section aria-labelledby="reviews-title">
          <h2 id="reviews-title">{t.reviews}</h2>
          <ul className="reviews">
            {config.reviews.map((r) => <li key={r.name}><blockquote>{r.text[lang]}</blockquote><p>{r.name}</p></li>)}
          </ul>
          <p className="note">{t.sampleReviews}</p>
        </section>

        <section aria-labelledby="faq-title" className="faq">
          <h2 id="faq-title">{t.faq}</h2>
          {t.faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
        </section>

        <section className="contact">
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

      <a className={contactInView ? 'float away' : 'float'} href={whatsappUrl(config.whatsappNumber, t.chatText.replace('{s}', config.name))} target="_blank" rel="noreferrer">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.500a8.500 8.500 0 0 1-12.600 7.400L3 21l2.100-5.400A8.500 8.500 0 1 1 21 11.500z" /></svg>
        <span>{t.chat}</span>
      </a>
    </>
  )
}
