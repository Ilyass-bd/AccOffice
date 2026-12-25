import { useRef, useState } from 'react'
import config from '../site.config.json'
import { whatsappUrl } from './rules.js'

/** No server: the form writes the WhatsApp message, the visitor sends it. */
export default function Contact({ t }) {
  const [form, setForm] = useState({ name: '', message: '' })
  const [errors, setErrors] = useState({})
  const [link, setLink] = useState('')
  const refs = { name: useRef(null), message: useRef(null) }

  function send(event) {
    event.preventDefault()
    const found = Object.fromEntries(Object.keys(form).filter((key) => !form[key].trim()).map((key) => [key, true]))
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return refs[first].current.focus()
    const url = whatsappUrl(config.whatsappNumber, t.contactText.replace('{s}', config.name).replace('{n}', form.name.trim()).replace('{m}', form.message.trim()))
    setLink(url)
    window.open(url, '_blank', 'noopener')
  }

  const field = (key, Tag, props) => (
    <label>
      {t[key]}
      <Tag ref={refs[key]} name={key} value={form[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined}
        onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: false }); setLink('') }} {...props} />
      {errors[key] && <span className="error" id={`${key}-error`}>{t[`${key}Error`]}</span>}
    </label>
  )

  return (
    <form onSubmit={send} noValidate>
      <h2>{t.write}</h2>
      {field('name', 'input', { autoComplete: 'name' })}
      {field('message', 'textarea', { rows: 4, autoComplete: 'off' })}
      <button className="button" type="submit">{t.open}</button>
      <p role="status">{link && <>{t.opened} <a href={link} target="_blank" rel="noreferrer">{t.retry}</a></>}</p>
    </form>
  )
}
