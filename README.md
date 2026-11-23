# Growth Clarity Co. — Next.js website

Next.js App Router, TypeScript, Tailwind CSS, a separate Sanity Studio, server-side HubSpot integration, GoDaddy-compatible SMTP, Turnstile and consent-gated GA4. Vercel-compatible. No Supabase dependency.

This is a new source project. The existing Sites website and its Cloudflare D1 research records have not been changed or migrated. No production deployment is authorised by this delivery.

## Run and review

Use Node.js 24 LTS and npm. Run `npm ci`, copy `.env.example` to `.env.local`, then `npm run dev`. Visit http://localhost:3000. Reviewed repository content renders without a CMS account. The form explicitly stays unavailable until its CRM, owner, SMTP and Turnstile settings exist; it never pretends to save a lead locally.

Run `npm run lint`, `npm run build`, `npm run typecheck`, and `npm test`. GitHub Actions runs those checks without deploying. `TEST-RESULTS.md` records the checks actually completed for this delivery.

## Phase 1 implementation

- Homepage, two service divisions with ten offers, Approach, About, discovery form and contact/legal pages.
- Compact dark/green visual system, Bricolage Grotesque headings, Instrument Sans body, responsive layout, keyboard navigation and reduced-motion support.
- Form fields: name, business email, company, website, stage, GTM model, primary challenge, description, optional desired outcome, selected service and contact consent.
- Server validation, same-origin checks, streamed request-size limit, honeypot and server-validated Turnstile (including expected hostname and action).
- HubSpot lookup/create/update by email; a separate associated note preserves each enquiry, its reference and consent notice version. Existing contact ownership is preserved; Tony owns new/unassigned contacts and enquiry notes.
- Team notification through SMTP; note status records pending notification and SMTP acceptance. SMTP acceptance is not proof of final mailbox delivery.
- Sanity schemas for pages, services, articles, studies, findings, resources, authors and SEO metadata. Published content is queried server-side with a 60-second cache. If Sanity is unconfigured or temporarily unavailable, reviewed repository pages remain available.
- Canonical metadata, organisation JSON-LD, sitemap and robots. Previews remain noindex; public indexing and analytics require `PUBLIC_LAUNCH=true` after approval.

## Later phases

Research overview, participation principles, editorial Insights and three original practical guides are present. Study/finding/resource lists have truthful empty states and render published Sanity documents when supplied. New research submissions and newsletter subscriptions are Phase 2; community applications/events are Phase 3; diagnostics and the future platform are Phase 4. No fake study results, testimonials, client logos or product capabilities are included.

Existing research intake remains on the existing deployment; this project does not copy its private records or send research responses to the consulting CRM. Agree the storage and consent workflow before enabling Phase 2 intake. A Supabase database may be added then.

## Accounts to connect

Follow [SETUP.md](SETUP.md). Do not put passwords or tokens in chat, frontend files, GitHub, `NEXT_PUBLIC_*` secrets or the ZIP. Add private credentials through Vercel's environment-variable UI or a protected local `.env.local`.

Public identifiers currently used: GA4 `G-S6D0BZ3X9L`; intended HubSpot account `246429617`. `G-28TWC9G9TJ` is not a GTM container ID, and is not loaded. No duplicate GTM installation is needed for the direct GA4 integration.

## Source layout

- `app/`: routes, metadata, sitemap, robots and secure enquiry endpoint.
- `components/`: responsive site, enquiry form and analytics preference UI.
- `lib/content.ts`, `content/`: reviewed fallback content.
- `sanity/`, `sanity.config.ts`: editable content schemas and Studio.
- `scripts/seed-sanity.ts`: dry-run by default; with `--write` it creates missing seed documents without replacing editorial changes.
- `lib/integrations.ts`: server-only CRM, spam validation and email adapters.
- `tests/`: validation, delivery semantics and route-boundary tests using mocked providers.

## Operational limits before launch

Live HubSpot permissions, owner mapping, SMTP delivery, Turnstile and Sanity editing must be tested with the actual accounts. This source includes working adapters, not pre-authorised external accounts. Vercel preview deployment also needs account access.

No separate queue/database is introduced in Phase 1. A saved CRM note is the durable enquiry record. If email fails, it remains pending for manual review in HubSpot; there is no automatic retry worker. Common retries reuse a note reference, but concurrent requests or ambiguous provider timeouts can create duplicate notes or notifications. Contact lookup avoids routine duplicate contacts; references allow duplicate enquiry records to be recognised. Exact-once delivery is not promised. Add durable idempotency/outbox storage when that requirement warrants a database.

No broad PII is logged by the enquiry code. Runtime errors log a fixed message and random reference. Configure provider retention, access and monitoring before release. The included privacy/terms describe the implementation and should be approved by the business before public launch.

The `.env.example` contains placeholders only. Do not move the production domain or change DNS until the private preview is reviewed and explicit production approval is given.
