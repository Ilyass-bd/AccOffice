import { useState } from 'react'
import config from '../site.config.json'
import { estimate, whatsappUrl } from './rules.js'

export default function Estimate({ lang, t }) {
  const [answers, setAnswers] = useState({ activity: 'sarl', invoices: 'few', staff: 'none' })
  const { lines, total } = estimate(config.pricing, answers)
  const summary = lines.map((l) => `- ${t.questions[l.question]} : ${l.label[lang]}`).join('\n')
  const message = t.sendText.replace('{s}', config.name).replace('{l}', summary).replace('{t}', total)

  return (
    <section className="estimate" id="price" tabIndex={-1} aria-labelledby="price-title">
      <div>
        <h2 id="price-title">{t.price}</h2>
        <p className="lead">{t.priceLead}</p>
        {Object.entries(config.pricing).map(([question, options]) => (
          <fieldset key={question}>
            <legend>{t.questions[question]}</legend>
            {options.map((o) => (
              <label key={o.id}>
                <input type="radio" name={question} checked={answers[question] === o.id} onChange={() => setAnswers({ ...answers, [question]: o.id })} />
                <span>{o.label[lang]}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div className="receipt">
        <ul>
          {lines.map((l) => (
            <li key={l.question}><span>{l.label[lang]}</span><span>{l.price ? <bdi>{l.price} DH</bdi> : t.included}</span></li>
          ))}
        </ul>
        <p className="total" aria-live="polite"><span>{t.total}</span><b><bdi>{total} DH</bdi></b></p>
        <a className="button" href={whatsappUrl(config.whatsappNumber, message)} target="_blank" rel="noreferrer">{t.send}</a>
        <p className="note">{t.samplePrice}</p>
      </div>
    </section>
  )
}
