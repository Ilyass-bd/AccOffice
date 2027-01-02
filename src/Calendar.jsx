import config from '../site.config.json'
import { duesFor, moroccoToday, nextMonths, whatsappUrl } from './rules.js'

const locales = { fr: 'fr', en: 'en', ar: 'ar-MA' }
const monthName = ({ year, month }, lang, options) =>
  new Intl.DateTimeFormat(locales[lang], { ...options, timeZone: 'UTC' }).format(Date.UTC(year, month - 1, 1, 12))

/** "today", "tomorrow", "in 7 days": the browser knows each language's plurals. */
const when = (daysLeft, lang, t) => (daysLeft < 0 ? t.passed : new Intl.RelativeTimeFormat(locales[lang], { numeric: 'auto' }).format(daysLeft, 'day'))

/** The signature of the site: a month strip, a carbon-copy sheet of dates and a rubber stamp. */
export default function Calendar({ lang, t, chosen, setIndex }) {
  const today = moroccoToday()
  const months = nextMonths(today)
  // Open on the first month that still has something ahead.
  const index = chosen ?? (duesFor(config.deadlines, months[0], today).some((d) => d.daysLeft >= 0) ? 0 : 1)
  const month = months[index]
  const dues = duesFor(config.deadlines, month, today)
  const ahead = dues.filter((d) => d.daysLeft >= 0).length

  return (
    <section className="hero" id="dates" tabIndex={-1}>
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <a className="to-price" href="#price-title">{t.toPrice}</a>
      <p className="free">{t.free}</p>
      <div className="months" role="group" aria-label={t.months}>
        {months.map((m, i) => (
          <button key={m.month} aria-pressed={i === index} aria-label={monthName(m, lang, { month: 'long', year: 'numeric' })} onClick={() => setIndex(i)}>
            {monthName(m, lang, { month: 'short' })}
          </button>
        ))}
      </div>
      <div className="book">
        <div className="sheet" aria-live="polite">
          <h2>{monthName(month, lang, { month: 'long', year: 'numeric' })}</h2>
          <ul>
            {dues.map((d) => (
              <li key={d.id} id={`date-${d.id}`} tabIndex={-1} className={d.daysLeft < 0 ? 'past' : undefined}>
                <b>{d.day}</b>
                <div><strong>{d.name[lang]}</strong><small>{d.info[lang]}</small></div>
                <span className={d.daysLeft >= 0 && d.daysLeft <= 7 ? 'soon' : 'later'}>{when(d.daysLeft, lang, t)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="side">
          {/* A new key restarts the stamping motion for each month. */}
          <div className="stamp" key={index}>
            {ahead ? <><b>{ahead}</b><span>{t.left[ahead > 1 ? 1 : 0]}</span></> : <span>{t.allPast}</span>}
          </div>
          <a className="button" href={whatsappUrl(config.whatsappNumber, t.remindText.replace('{s}', config.name))} target="_blank" rel="noreferrer">{t.remind}</a>
          <p className="note">{t.indicative}</p>
        </div>
      </div>
    </section>
  )
}
