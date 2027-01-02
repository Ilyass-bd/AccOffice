# AccOffice

Demo showcase site for an accounting office. It is not a real business: the name, prices, phone numbers and reviews are samples.

| Opening screen | Estimate | Arabic |
|---|---|---|
| ![Home](screenshots/home.png) | ![Estimate](screenshots/estimate.png) | ![Arabic](screenshots/arabic.png) |

| Services | Missing fields in the form | Dark mode |
|---|---|---|
| ![Services](screenshots/services.png) | ![Form errors](screenshots/contact-error.png) | ![Dark mode](screenshots/dark.png) |

![Team](screenshots/team.png)

![Desktop](screenshots/desktop.png)

![Estimate on desktop](screenshots/desktop-estimate.png)

## What it does for the office

- **Shows why an accountant matters:** what a company has to file each month, how many days are left, and a button to ask for reminders.
- **Better requests:** three answers give a monthly price, sent to WhatsApp with the details already filled in.
- **Contact from anywhere on the page:** a WhatsApp button stays on screen.
- **Trust:** the team and the year the office opened.
- **Fewer repeated questions:** each service lists the papers to bring and its starting price.
- French, English and Arabic (right to left), light and dark mode. No server to pay for or maintain.

## Adapt it for a client

Edit `site.config.json`.

- `name`, `logo` (replace `public/logo.svg`), `whatsappNumber`, `phone`, `address`, `mapsQuery`, `hours`, `colors` and `darkColors`.
- `tagline`, `description`: the line under the name, and the text shown in search results and shared links.
- `siteUrl`: the address once online, for example `https://example.pages.dev`. Without it, shared links have no picture.
- `public/share.png`: the picture of a shared link (1200 × 630). Replace it with the client’s own.
- `team`: **the names included are invented.** Use the real people, then remove the `sampleTeam` line.
- `deadlines`: `day` is a day of the month or `"end"`; `months` limits a line to some months.
- `pricing`: the three questions and what each answer adds per month.
- `services`: name, description, papers to bring, starting price and colour (`pink`, `blue`, `yellow`, `mint`).
- `reviews`: **the ones included are invented examples and the site says so.** Use real reviews with permission, then remove the `sampleReviews` line.

`whatsappNumber` uses the international format, for example `+212 6...`. Empty (the demo) lets you pick who receives the message. Interface texts, steps and questions are in `src/i18n.js`.

**Deadlines must be checked by the accountant.** The ones included are the usual dates for a Moroccan company whose year ends on 31 December, filing online. They were compared with accounting-firm calendars, not with an official source (the tax administration's calendar page was unavailable in December 2026). The site does not move dates that fall on a weekend or holiday.

## Search, side menu and AI advice

- **Search bar:** services, tax dates, the price calculator and the frequent questions. Accents, capitals and Arabic spelling variants do not matter, and results appear while typing. What can be found is built in `src/entries.js`.
- **Side menu:** the sections of the site, one tap away.
- **AI advice chat:** it points a visitor to the right service, date or the price calculator. It gives no tax advice: the accountant answers at the first meeting. It can only suggest what is in `site.config.json`: anything else the AI might invent is removed by the server. What it knows and its rules are in `worker/advice.js`, its texts in `src/helper-texts.js`.
- The site now has a small server (`worker/`), used only by the chat. Everything else still works without it.

The chat runs on Cloudflare Workers AI and needs no key. Cloudflare's free plan includes a daily allowance **shared by all the sites of the same account**; once it is used up, the chat says it is unavailable and offers WhatsApp, and the rest of the site keeps working. On a paid plan, use above the allowance is billed. One client can ask at most 8 questions a minute and the whole site 40 (`wrangler.jsonc`).

**Privacy:** what a client writes in the chat is sent to Cloudflare to get the answer. The site does not save or log it, and the chat asks clients not to write personal details.

## Run it

You need Node 22 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

To open it on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address.

Tests (dates, estimate, links, translations, colour contrast):

```powershell
npm test
```

## Put it online for free

Live demo: https://accoffice.ilyass-bd.workers.dev

Cloudflare Workers (free plan), after `npm run build`: `npx wrangler deploy`. The settings are in `wrangler.jsonc`; change `name` for a new client, and set `siteUrl` to the new address.

## Credits

Fonts: Unbounded, Onest and Alexandria (SIL Open Font License). Logo made for this project.
