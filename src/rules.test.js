import test from 'node:test'
import assert from 'node:assert/strict'
import config from '../site.config.json' with { type: 'json' }
import { duesFor, estimate, moroccoToday, nextMonths, pickLanguage, whatsappUrl } from './rules.js'
import { strings } from './i18n.js'

const langs = ['fr', 'en', 'ar']

test('the date is the one in Morocco', () => {
  assert.equal(moroccoToday(new Date('2026-07-31T23:30:00Z')), '2026-08-01') // Morocco was on GMT+1 that summer
})

test('the strip starts this month and crosses into next year', () => {
  const months = nextMonths('2026-12-24')
  assert.equal(months.length, 12)
  assert.deepEqual(months[0], { year: 2026, month: 12 })
  assert.deepEqual(months[1], { year: 2027, month: 1 })
  assert.deepEqual(months[11], { year: 2027, month: 11 })
})

test('dates are sorted, and end of month follows the calendar', () => {
  const december = duesFor(config.deadlines, { year: 2026, month: 12 }, '2026-12-24')
  assert.deepEqual(december.map((d) => [d.id, d.day, d.daysLeft]), [['cnss', 10, -14], ['tva', 31, 7], ['ir', 31, 7], ['acompte', 31, 7]])
  assert.equal(duesFor(config.deadlines, { year: 2027, month: 2 }, '2026-12-24')[1].day, 28)
})

test('March adds the annual accounts', () => {
  assert.ok(duesFor(config.deadlines, { year: 2027, month: 3 }, '2026-12-24').some((d) => d.id === 'bilan'))
})

test('the estimate adds one line per answer', () => {
  const { lines, total } = estimate(config.pricing, { activity: 'sarl', invoices: 'many', staff: 'small' })
  assert.equal(lines.length, 3)
  assert.equal(total, 2200)
})

test('the WhatsApp link keeps the message intact', () => {
  assert.equal(whatsappUrl('+212 6', 'a & b\nc'), 'https://wa.me/2126?text=a%20%26%20b%0Ac')
})

test('the language follows the saved choice, then the phone', () => {
  assert.equal(pickLanguage('en', ['ar-MA']), 'en')
  assert.equal(pickLanguage(null, ['es-ES', 'ar-MA', 'fr']), 'ar')
  assert.equal(pickLanguage(null, ['es']), 'fr')
})

test('every entry in the settings has all three languages', () => {
  for (const lang of langs) {
    for (const d of config.deadlines) assert.ok(d.name[lang] && d.info[lang], `${d.id} ${lang}`)
    for (const o of Object.values(config.pricing).flat()) assert.ok(o.label[lang], `${o.id} ${lang}`)
    for (const s of config.services) assert.ok(s.name[lang] && s.info[lang] && s.bring[lang].length, `${s.id} ${lang}`)
    for (const r of config.reviews) assert.ok(r.text[lang], `${r.name} ${lang}`)
    for (const m of config.team.members) assert.ok(m.role[lang], `${m.name} ${lang}`)
    assert.ok(config.address[lang] && config.tagline[lang] && config.description[lang], lang)
  }
})

test('the three languages have the same texts', () => {
  const keys = (l) => Object.keys(strings[l]).sort()
  for (const lang of ['en', 'ar']) {
    assert.deepEqual(keys(lang), keys('fr'))
    assert.equal(strings[lang].steps.length, strings.fr.steps.length)
    assert.equal(strings[lang].faqs.length, strings.fr.faqs.length)
  }
})

test('the colours keep text readable (WCAG AA)', () => {
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
  for (const [mode, c] of [['light', config.colors], ['dark', config.darkColors]]) {
    for (const [fg, bg] of [['ink', 'bg'], ['ink', 'card'], ['muted', 'bg'], ['muted', 'card'], ['brand', 'bg'], ['brand', 'card'], ['brandInk', 'brand'], ['bg', 'ink'], ['no', 'card'], ['no', 'bg']]) {
      assert.ok(ratio(c[fg], c[bg]) >= 4.5, `${mode}: ${fg} on ${bg} is ${ratio(c[fg], c[bg]).toFixed(2)}`)
    }
    for (const tint of ['blue', 'mint', 'pink']) assert.ok(ratio('#1c1442', c[tint]) >= 4.5, `${mode}: review on ${tint}`)
  }
})
