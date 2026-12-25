import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import config from './site.config.json' with { type: 'json' }

// Title, description and link preview come from the settings file.
// WhatsApp only shows the picture when siteUrl holds the site's real address.
const head = {
  name: 'head-from-settings',
  transformIndexHtml() {
    const title = `${config.name}, ${config.tagline.fr}`
    const meta = (key, name, content) => ({ tag: 'meta', attrs: { [key]: name, content }, injectTo: 'head' })
    return [
      { tag: 'title', children: title, injectTo: 'head' },
      meta('name', 'description', config.description.fr),
      meta('property', 'og:type', 'website'),
      meta('property', 'og:title', title),
      meta('property', 'og:description', config.description.fr),
      meta('property', 'og:image', `${config.siteUrl.replace(/\/$/, '')}/share.png`),
      meta('name', 'twitter:card', 'summary_large_image'),
    ]
  },
}

export default defineConfig({ plugins: [react(), head] })
