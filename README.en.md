<div align="center">

# Online booking for small businesses

**A landing page with a real booking calendar for salons, studios, clinics and barbershops: clients pick a service, day and time in four steps, and all the content comes from a single `config.json`.**

[![Live demo](https://img.shields.io/badge/demo-live-0F5C55?style=flat-square)](https://any.bittracos.workers.dev/demos/agendamento/)
![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript%20(ES%20modules)-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![WCAG AA](https://img.shields.io/badge/contrast-WCAG%20AA-2EA043?style=flat-square)
[![MIT License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

[🇧🇷 Português](README.md) · 🇺🇸 English

**[Open the demo](https://any.bittracos.workers.dev/demos/agendamento/)** · admin password: `demo2026`

</div>

![The "Date and time" step: a December calendar with available days highlighted, time slots grouped into morning, afternoon and evening, and the booking summary on the side](docs/2-data-e-horario.webp)

> **Demo project.** The business ("Estúdio Exemplo"), people, phone numbers and address are fictional. Bookings are stored only in the visitor's browser. The interface is in Portuguese.

## The problem

Small service businesses still book appointments over WhatsApp, in a back-and-forth of messages ("do you have 3 pm?",
"no, only 5 pm"). Owners lose time replying, clients give up halfway through the conversation and slots go empty.
Off-the-shelf booking systems charge a monthly fee, look like the platform instead of the business, and rarely handle
simple everyday rules: a lunch break, prep time between clients, holidays.

## The solution

A complete website with four-step booking (service → date and time → details → confirmation), with no frameworks
and no dependencies, designed to be shown to prospective clients and adapted to each business:

- **Availability computed for real:** opening hours, breaks, the length of each service, prep time between appointments, minimum notice, holidays and slots already taken. A slot is only offered if it starts and ends within opening hours and does not cross the break.
- **"Next available slot"** computed on the spot, right on the home page, with a button to book it.
- **Conflict protection:** the slot is checked again before saving; if it was taken in the meantime, the visitor goes back to pick another.
- **Real-time validation** with a phone mask and error messages tied to each field.
- **`.ics` file** on confirmation, so the client can add the appointment to Google Calendar, Outlook or Apple Calendar.
- **Admin area** that lists bookings and messages and lets you cancel (the slot becomes free again).
- **Everything configurable from a single `config.json`:** name, contact, colors, fonts, copy, services, prices, weekly schedule, holidays and testimonials. Not a line of HTML or JavaScript has to change for a new client.

| | | |
|---|---|---|
| ![Booking confirmation with a button to download the calendar file](docs/4-confirmacao.webp) | ![Admin area with the list of bookings](docs/5-admin.webp) | ![Three screens of the site on mobile](docs/6-celular.webp) |

## Tech stack

| Area | What was used |
|---|---|
| Interface | Semantic HTML, CSS custom properties (colors from `config.json` become CSS variables), vanilla JavaScript ES modules |
| Scheduling rules | `js/agenda.js`, no date libraries |
| Demo data | Browser `localStorage` |
| Calendar | `.ics` (iCalendar) file generation |
| Local server | Dependency-free Node.js (`servidor.js`) |
| Quality | WCAG AA contrast script and a screenshot script that tests the scheduling rules and checks the console (headless Edge/Chrome) |

## Results

- **Live** as a demo in the [Bit & Traço](https://any.bittracos.workers.dev/demos/agendamento/) portfolio.
- **Lightweight:** the whole site (HTML, CSS, JS, config and images) is about 180 KB uncompressed, 57 KB of which are the two fonts, hosted in the project itself. No libraries.
- **WCAG AA contrast verified by script** (`ferramentas/contraste.js`) for text, buttons and field borders, including after changing the colors in `config.json`.
- **Scheduling rules tested automatically:** no slots in the past, Sunday closed, holiday closed, appointment within opening hours, break respected and taken slot blocked. All 6 screens are captured at 1280, 768 and 375 px with no console errors or warnings.
- **Keyboard accessible:** "Skip to content" link, calendar navigable with arrows, Home/End and PageUp/PageDown, focus moved to each step's heading, screen reader announcements, 44 px touch targets and support for reduced motion.

## Running locally

Requires [Node.js](https://nodejs.org) (any recent version). There are no dependencies to install.

```bash
node servidor.js
# open http://localhost:8080
```

On Windows you can double-click `abrir-demo.bat`. Different port: `PORT=3000 node servidor.js` (macOS/Linux) or
`set PORT=3000` first (Windows). To show it on a phone on the same Wi-Fi network, set `HOST=0.0.0.0` and open
`http://YOUR-COMPUTER-IP:8080`.

> The server is needed because browsers block reading `config.json` when the page is opened straight from disk (`file://`). In that case the page shows a notice explaining how to open it.

Quality tools:

```bash
node ferramentas/contraste.js   # checks WCAG AA contrast for the config colors
node ferramentas/capturas.mjs   # takes screenshots, tests the scheduling rules and checks the console
```

### Demo script

1. **Home:** point out the "Próximo horário livre" (next available slot) card and click **Reservar este horário** (book this slot).
2. **Booking:** change the date on the calendar. Crossed-out days have no slots (closed, holiday, fully booked or past).
3. **Your details:** type an incomplete phone number to show the validation, then fill it in correctly.
4. **Confirmation:** download the `.ics` and open it in a calendar.
5. **Admin** (link in the footer, password `demo2026`): the booking shows up in the list. Cancel it and show that the slot is free again.

## Adapting it for a client

Edit `config.json` and reload the page.

| Block | What it controls |
|---|---|
| `negocio` | Name, segment and short description (header, footer, tab title) |
| `contato` | Phone, WhatsApp (55 + area code), default WhatsApp message, email and address |
| `tema.cores` / `tema.fontes` | Colors (each key becomes a CSS variable: `primariaEscura` → `--cor-primaria-escura`) and fonts |
| `textos` | Section headings and copy |
| `agenda.horarioSemanal` | Opening, closing and breaks for each day (`null` = closed) |
| `agenda.intervaloEntreAtendimentosMinutos` | Prep time between clients |
| `agenda.passoDaGradeMinutos` | Interval between offered slots |
| `agenda.antecedenciaMinimaMinutos` | Minimum notice to book for today |
| `agenda.diasDisponiveisAFrente` | How many days ahead the calendar opens |
| `agenda.datasFechadas` | Holidays and days off (`"YYYY-MM-DD"`) |
| `agenda.ocupacoesSimuladas` | Slots already taken in the demo, relative to today (`0` = today, `1` = next open day…) |
| `servicos` | `id`, `nome`, `descricao`, `duracaoMinutos`, `preco` |
| `avaliacoes` | Testimonials: `nome`, `servico`, `nota` (1–5) and `texto` |
| `mapa` | Map image and alt text |
| `admin.senhaDemo` | Password for the demo admin area |

After changing the colors, run `node ferramentas/contraste.js`.

## Limitations and next steps

This is a front-end demo: bookings live in `localStorage`, the admin password sits in `config.json` and protects
nothing, and the model assumes one professional serving one client at a time, in the browser's time zone. A backend
with double-booking protection, real login, payments, email/WhatsApp reminders, Google Calendar sync and LGPD
(Brazil's data protection law) compliance are detailed in **[PRODUCAO.en.md](PRODUCAO.en.md)**.

<details>
<summary><strong>What is fictional or provisional in the demo</strong></summary>

| Item | Status |
|---|---|
| Business name | "Estúdio Exemplo" is a placeholder. Change it in `negocio.nome` |
| Logo | No logo: the first letter of the name in a colored square |
| Colors and fonts | Provisional palette (teal + terracotta); open-license Fraunces and Figtree fonts |
| Services, prices and hours | Made up, for a generic beauty studio |
| Phone / WhatsApp | `(00) 00000-0000` / `5500000000000`, invalid on purpose |
| Email | `contato@estudio.example`, a domain reserved for examples |
| Address and map | Rua das Amostras, Cidade Exemplo; the map is an illustration |
| Testimonials | Three testimonials with made-up names |
| Admin password | `demo2026`, visible in `config.json` |
| Bookings and messages | Only in the `localStorage` of the browser used |

</details>

## Project structure

```
index.html            home page (landing)
agendar.html          4-step booking
contato.html          contact form + WhatsApp
admin.html            bookings and messages (demo password)
config.json           all editable content
css/estilo.css        styles; colors and fonts as CSS variables
fontes/               Fraunces and Figtree (SIL OFL license)
js/nucleo.js          loads the config, applies the theme, builds header and footer
js/agenda.js          availability rules
js/armazenamento.js   stores bookings and messages in localStorage
js/validacao.js       real-time validation and phone mask
js/ics.js             generates the calendar file (.ics)
js/pagina-*.js        per-page logic
capturas/             6 screens × 3 widths (1280, 768, 375 px)
ferramentas/          screenshots, scheduling tests and contrast
servidor.js           minimal local server (no dependencies)
PRODUCAO.md           what is missing for production (PRODUCAO.en.md in English)
```

## License

[MIT](LICENSE).

---

<div align="center">

Made by **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

</div>
