// What the search bar can find: services, tax dates, the price calculator and the questions. `text` holds every language, because clients mix them.
import config from '../site.config.json' with { type: 'json' }
import { strings } from './i18n.js'

const all = (text) => Object.values(text).join(' ')
const every = (read) => Object.values(strings).map(read).join(' ')
const monthly = { fr: 'chaque mois', en: 'every month', ar: 'كل شهر' }
const onDay = { fr: 'le {d}', en: 'on day {d}', ar: 'يوم {d}' }
const atEnd = { fr: 'fin du mois', en: 'end of the month', ar: 'نهاية الشهر' }
const month = (m, lang) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2024, m - 1, 1, 12))

/** When a date comes back, in words: "fin du mois : mars, juin". */
export const when = (d, lang) => `${d.day === 'end' ? atEnd[lang] : onDay[lang].replace('{d}', d.day)}, ${d.months ? d.months.map((m) => month(m, lang)).join(', ') : monthly[lang]}`

export const entries = (lang) => {
  const t = strings[lang]
  return [
    ...config.services.map((s) => ({
      id: `service:${s.id}`, name: s.name[lang], info: s.info[lang], price: t.from.replace('{p}', s.price),
      text: `${all(s.name)} ${all(s.info)} ${Object.values(s.bring).flat().join(' ')} service خدمة`,
    })),
    ...config.deadlines.map((d) => ({
      id: `date:${d.id}`, name: d.name[lang], info: `${d.info[lang]}. ${when(d, lang)}`,
      text: `${all(d.name)} ${all(d.info)} ${Object.keys(strings).map((l) => when(d, l)).join(' ')} date échéance délai deadline أجل موعد`,
    })),
    { id: 'price', name: t.price, info: t.priceLead, text: `${every((s) => `${s.price} ${s.priceLead}`)} tarif prix devis cost quote ثمن تقدير` },
    ...t.faqs.map(([question, answer], i) => ({ id: `faq:${i}`, name: question, info: answer, text: every((s) => s.faqs[i].join(' ')) })),
  ]
}
