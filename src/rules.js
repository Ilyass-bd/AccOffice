// Deadlines, estimate and links. No React here, so they are easy to test.

/** Today's date in Morocco (YYYY-MM-DD), whatever the phone's time zone. */
export const moroccoToday = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

/** The current month and the eleven after it, as { year, month } with month from 1 to 12. */
export function nextMonths(today) {
  const [year, month] = today.split('-').map(Number)
  return Array.from({ length: 12 }, (_, i) => ({ year: year + Math.floor((month - 1 + i) / 12), month: ((month - 1 + i) % 12) + 1 }))
}

/** What falls due in a month, earliest first. daysLeft is negative once the date has passed. */
export function duesFor(deadlines, { year, month }, today) {
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return deadlines
    .filter((d) => !d.months || d.months.includes(month))
    .map((d) => {
      const day = d.day === 'end' ? last : d.day
      return { ...d, day, daysLeft: Math.round((Date.UTC(year, month - 1, day) - Date.parse(today)) / 864e5) }
    })
    .sort((a, b) => a.day - b.day)
}

/** The visitor's saved choice, otherwise the first of the phone's languages the site speaks. */
export const pickLanguage = (saved, preferred = []) =>
  [saved, ...preferred].map((code) => code?.slice(0, 2).toLowerCase()).find((code) => ['fr', 'en', 'ar'].includes(code)) ?? 'fr'

/** One line per answer, and their total per month. */
export function estimate(pricing, answers) {
  const lines = Object.entries(pricing).map(([question, options]) => ({ question, ...options.find((o) => o.id === answers[question]) }))
  return { lines, total: lines.reduce((sum, line) => sum + line.price, 0) }
}

/** With no number (demo), WhatsApp lets you choose who receives the message. */
export const whatsappUrl = (number, text) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
export const mapsUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
export const telUrl = (phone) => `tel:${phone.replaceAll(' ', '')}`
