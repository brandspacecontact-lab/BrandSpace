# BrandSpace — Future of Business Growth

The website for **BrandSpace**, a digital growth agency working with businesses worldwide, offering Web Development + SEO,
Social Media Management, Meta Ads, Google Business Profile Optimization and Digital Branding.

Built with **Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS v4 · GSAP · Lenis**.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Light photographic hero → Services → Selected Work → Why BrandSpace → Results → Process → Client Feedback → CTA |
| `/portfolio`, `/portfolio/[slug]` | Case-study portfolio (6 projects) with full case study pages |
| `/about` | Story, vision, mission, philosophy, approach, difference, **Meet the Founding Team** |
| `/blog`, `/blog/[slug]`, `/blog/category/[category]` | Markdown blog with categories, TOC, related articles, sharing |
| `/contact` | Conversion-focused contact page with validated project-brief form |
| `/book-slot`, `/book-slot/confirmed` | Book Slot: slot booking after the first pitch: 3 quick steps → ₹500 booking amount on Dodo Payments. Linked from the navbar, hero, CTAs, footer and a floating button on every page. Old `/enroll` links redirect here. |
| `/privacy-policy`, `/terms`, `/refund-policy` | Legal templates (have them reviewed before launch). Dodo Payments requires the refund policy for website verification |

All pages are statically generated except `/book-slot/confirmed`, `POST /api/contact`, `POST /api/book-slot` and `POST /api/dodo/webhook`.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build && npm start
```

## Editing content

Presentation components never hard-code business content. Edit these files:

| File | Controls |
| --- | --- |
| `src/data/site.ts` | Name, tagline, email, phone, WhatsApp number & message, address, social links, site URL |
| `src/data/services.ts` | The five services (what / how / outcome) |
| `src/data/portfolio.ts` | Projects, screenshots, metrics, narratives |
| `src/data/testimonials.ts` | Client feedback & reviewer photos |
| `src/data/team.ts` | Founders: roles, bios, portraits |
| `src/data/approach.ts` | Why-BrandSpace pillars and the 6-step process |
| `src/data/blog.ts` + `src/content/blog/*.md` | Blog index/metadata + article bodies (Markdown) |
| `src/data/enroll.ts` | Book Slot form options, booking amount (₹500) |
| `src/lib/images.ts` | Hero and editorial photography (Unsplash) |

### ⚠️ Placeholder content to replace before launch

These are **temporary design placeholders**. Each record carries `status: "placeholder"` and the UI
shows a discreet "illustrative" note beside it until you switch the record to `"verified"`:

- **Portfolio metrics** (Revenue Growth, ROAS, Lead/Conversion Growth), `src/data/portfolio.ts`
- **Testimonials**: quotes, reviewer names, roles and photos, `src/data/testimonials.ts`
- **Founder roles, bios and portraits**: `src/data/team.ts`. Add 4:5 photos to `/public/team/`
  and set `photo`. Until then, editorial monogram portraits are rendered.
- **Case-study narratives** (challenge/approach) and the **services delivered** per project
- **Lotus Family Dental** and **Eclectic Dental Care** previews: their sites were unreachable from
  the build environment, so a designed placeholder frame is shown. Add a 1600×900 screenshot at
  `/public/portfolio/<slug>/hero.webp` and set `preview` in `portfolio.ts`.
- **Blog articles** are launch drafts attributed to founders; review before publishing.
- **Social profiles**: add URLs in `site.socials`; empty entries are hidden.

Set `flagPlaceholderContent: false` in `site.ts` only once everything has been replaced.

## WhatsApp conversion

Primary CTAs ("Let's Grow", "Start Growing", "Start Your Project", "Talk to BrandSpace") open
`https://wa.me/919454509113` in a new tab with a pre-filled message. On phones this opens the
WhatsApp app. Change the number or message in `src/data/site.ts`.

## Contact form

Client and server share one zod schema (`src/lib/contact.ts`). Protection: honeypot field, minimum
fill time, per-IP rate limiting and optional Cloudflare Turnstile. Configure delivery with
environment variables:

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Send enquiries by email via Resend |
| `CONTACT_FROM_EMAIL` | Verified sender, e.g. `BrandSpace Website <hello@yourdomain>` |
| `CONTACT_TO_EMAIL` | Recipient (defaults to brandspace.contact@gmail.com) |
| `CONTACT_WEBHOOK_URL` | Alternative: POST enquiries as JSON (Make, Zapier, Slack, Sheets…) |
| `TURNSTILE_SECRET_KEY` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Enable Cloudflare Turnstile |

Without a delivery method, development logs the enquiry. Production returns a friendly error that
points visitors to WhatsApp and email, so enquiries are never silently lost.

## SEO

- Per-page titles, descriptions, canonical URLs, Open Graph and Twitter cards (`src/lib/seo.ts`)
- JSON-LD: Organization, ProfessionalService (LocalBusiness), WebSite, BreadcrumbList, BlogPosting,
  Blog, CreativeWork (case studies), AboutPage, ContactPage
- `sitemap.xml`, `robots.txt`, web manifest, app icons, default OG image (`/public/og`)
- **Set `NEXT_PUBLIC_SITE_URL`** (e.g. `https://www.yourdomain.com`) in production. On Vercel it
  falls back to the project's production domain automatically.

## Book Slot (`/book-slot`)

Every page has a **Book Slot** button. Flow: 3 short steps → pay the slot amount on **Cashfree** (used when its keys
are set) or Dodo Payments' hosted checkout →
`/book-slot/confirmed`. This is the booking amount collected after the first pitch; when the "paid" alert arrives, follow up with the customer on WhatsApp.

### Cashfree (preferred for India — works for unregistered individuals/proprietors)

Cashfree dashboard → Payment Gateway → Developers → API Keys. Also whitelist your domain there.

| Variable | Purpose |
| --- | --- |
| `CASHFREE_APP_ID` | App ID (`x-client-id`) |
| `CASHFREE_SECRET_KEY` | Secret key. Also used to verify webhooks |
| `CASHFREE_ENVIRONMENT` | `sandbox` while testing with test keys, `production` (default) with live keys |
| `NEXT_PUBLIC_BOOKING_FEE_INR` | Amount charged and shown (default 45). Cashfree's minimum is ₹1 |

Each order sets its webhook to `/api/cashfree/webhook` automatically (Payment Success → "paid & booked" alert).
When both Cashfree and Dodo keys are set, Cashfree is used.

### Dodo Payments (alternative)

Set these in the deployment environment (Dodo dashboard → Developer):

| Variable | Purpose |
| --- | --- |
| `DODO_PAYMENTS_API_KEY` | Secret API key |
| `DODO_PAYMENTS_ENVIRONMENT` | `test_mode` while testing, `live_mode` (default) in production |
| `DODO_SLOT_PRODUCT_ID` | ID of a one-time product priced in **INR** at the same amount as `NEXT_PUBLIC_BOOKING_FEE_INR` (₹45 while testing, ₹500 for launch) that you create in the Dodo dashboard |
| `NEXT_PUBLIC_BOOKING_FEE_INR` | Optional. Amount shown on the site (default 45, the test amount — set 500 for launch). Must equal the Dodo product price. Dodo's minimum one-time INR charge is about $0.50 (~₹45) |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Signing secret (`whsec_…`) of a webhook pointed at `/api/dodo/webhook`, subscribed to `payment.succeeded` |
| `NEXT_PUBLIC_SITE_URL` | Production URL, used as the checkout return URL |
| `RESEND_API_KEY` / `CONTACT_WEBHOOK_URL` | Same team-notification channel as the contact form: you get a lead alert when someone starts checkout and a "paid & booked" alert from the webhook |

## Asset scripts

| Script | Does |
| --- | --- |
| `node scripts/process-logo.mjs` | Cuts the supplied logo (`assets/source/brandspace-logo.jpg`) to a transparent PNG/WebP + app icons |
| `node scripts/process-portfolio.mjs` | Optimises portfolio screenshots from `assets/source/` |
| `node scripts/generate-covers.mjs` | Renders blog cover art (1600×900 WebP) |
| `node scripts/generate-og.mjs` | Renders the default social share image (needs Chromium) |

## Accessibility & motion

Semantic landmarks, skip link, one `h1` per page, labelled controls, focus-visible styles,
keyboard-operable menu (focus trap, Escape), WCAG AA text contrast (verified with axe-core), and
`prefers-reduced-motion` support throughout: smooth scrolling, reveals and the cinematic hero all
fall back to static presentations.
