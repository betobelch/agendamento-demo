# What was left out and what production would require

[🇧🇷 Português](PRODUCAO.md) · 🇺🇸 English

The demo proves the end-customer experience. To become a product in daily use, it needs the pieces below.

## 1. A real backend (required)

Today everything runs in the browser; bookings are stored in each device's `localStorage`.

- **API and database** (e.g. Node/Express, Python/FastAPI or PHP + PostgreSQL/MySQL; or a BaaS such as Supabase/Firebase) to store services, schedule, clients and bookings.
- **Availability computed on the server**, with a **lock against double booking** (a transaction or a unique constraint in the database). Today two visitors could take the same slot.
- **The business's fixed time zone** (e.g. `America/Sao_Paulo`) instead of the browser's.
- **Real login for the admin area** (hashed passwords, secure session, HTTPS, rate-limited attempts) and access levels. The demo password lives in `config.json` and protects nothing.
- **A complete admin panel:** confirm, reschedule and cancel; block slots; add days off; edit services and prices without touching files.
- **Multiple professionals/rooms** with their own schedules (the demo assumes one appointment at a time).
- **Self-service cancellation and rescheduling** (secure link in the email/WhatsApp), with deadline rules.
- **Spam and abuse protection:** invisible CAPTCHA or honeypot and rate limiting per IP.
- **Hosting with HTTPS**, a custom domain, automatic backups and error monitoring.

## 2. Payments (optional, depending on the business)

- Deposit or prepayment via **Pix, card or payment link** (e.g. Mercado Pago, PagSeguro, Stripe, Asaas).
- Automatic confirmation by webhook, refund and no-show policy, receipt/invoice issuing.
- No card data passes through our server (provider-hosted checkout), so PCI certification is not required.

## 3. Email and SMS/WhatsApp

- **Transactional email** for confirmation, reminders and cancellation (e.g. Amazon SES, Resend, SendGrid), with an authenticated domain (SPF, DKIM, DMARC) to stay out of spam.
- **WhatsApp or SMS reminders** 24 h / 2 h before. Automated WhatsApp requires the **official WhatsApp Business API** (Meta or a partner such as Twilio/Zenvia), with approved message templates and a per-conversation cost.
- Contact form delivering to the business's email (today it stays in the browser).

## 4. Google Calendar integration

- Today: the client downloads an `.ics` file and adds it to their own calendar (works with Google, Outlook and Apple).
- Production: **two-way sync** with the business calendar through the Google Calendar API (OAuth): new bookings become events, and appointments created directly in Google block slots on the site. Alternative: Microsoft Graph for Outlook.
- "Add to Google Calendar" and "Add to Outlook" links in addition to the `.ics`.

## 5. LGPD (Brazil's data protection law, Law 13.709/2018)

- A published **privacy policy**: which data is collected (name, phone, email, notes), why, for how long, and who it is shared with (email, WhatsApp, payments, hosting).
- A defined **legal basis** (contract performance for the booking; separate, optional consent for marketing). The demo's consent checkbox is illustrative.
- **Data minimization** and a **retention period** (e.g. delete or anonymize old bookings after X months).
- **Data subject rights:** a channel for access, correction and deletion; identification of the DPO or responsible contact.
- **Security:** HTTPS, restricted database access, hashed passwords, admin access logs, contracts with suppliers (processors).
- **Health notes** (allergies, etc.) may be sensitive data: assess whether the field is needed and handle it with extra care.
- A cookie banner only if there are non-essential cookies (e.g. traffic analytics).

## 6. Content and brand (pending from the client)

- The business's real name, logo, brand colors and fonts.
- Real photos of the space and services (optimized as WebP/AVIF, with responsive sizes).
- Real services, prices, durations and hours; address and a **real map** (embedded Google Maps/OpenStreetMap or a static image from the API).
- Real phone and WhatsApp; real testimonials (with permission) or integrated from Google Business Profile.

## 7. Other items outside the demo's scope

- Local SEO: `LocalBusiness` structured data (schema.org), `sitemap.xml`, Open Graph tags for sharing.
- Analytics (e.g. Plausible or GA4, in line with the LGPD) and a booking conversion funnel.
- Automated tests (unit tests for the scheduling rules and end-to-end tests of the flow), accessibility audit with a real screen reader (NVDA/VoiceOver).
- A PWA admin panel so the business owner gets notifications on their phone.
- Terms of use and cancellation policy visible before confirming.
