# Validation results

Checked on 19 November 2026 (Asia/Calcutta), using Node.js 24.14.1 on Windows.

## Passed

- `npm run lint`: ESLint passed with no reported warnings or errors.
- `npm run typecheck`: strict TypeScript checks passed.
- `npm test`: 30 tests passed across 3 files.
- `npm run build`: production Next.js build succeeded; public routes are statically rendered or server rendered.
- `npm run cms:seed`: dry run succeeded for 26 seed documents; no remote documents were created.
- Local HTTP smoke check: 22 routes returned 200, unknown route returned 404, preview responses had noindex headers, robots disallowed crawling and preview sitemap contained no public URLs.
- Browser review: desktop homepage at 1440px and mobile homepage/enquiry page at 390px; no horizontal document overflow on inspected pages.
- Services dropdown navigation, offer expansion and service-to-enquiry selection verified in the browser.
- Enquiry form visibly disabled without required integration settings, with a usable email alternative. No false saved-success state.
- No browser error/warning logs were returned during the inspected enquiry flow.

## Automated coverage

Input validation, email normalisation, HTML escaping, consent, honeypot, field limits, origin checks, request body limit, malformed JSON, missing configuration, rejected Turnstile checks, successful CRM acknowledgement, private-ID exclusion, CRM failure and SMTP failure handling.

Provider adapters were tested with synthetic mocked responses: new contact plus associated note, preserved existing owner, common retry note reuse, rejected CRM authentication, Turnstile hostname/action verification, and authenticated TLS notification settings.

## Still requires live account verification

- Sanity project hfobpt0w dataset name, access, Studio editing and published content retrieval.
- Actual HubSpot token permissions, Tony Mathew's numeric owner ID and a controlled test enquiry.
- GoDaddy SMTP acceptance and actual mailbox delivery.
- Turnstile production/preview hostname configuration.
- GA4 consent, destination, page views and successful-enquiry events in the real account. Analytics intentionally remains off in previews.
- Protected Vercel preview deployment and signed-out access check.

These checks do not constitute a full accessibility audit, penetration test, cross-browser certification or live-provider delivery test. No production deployment, DNS change, live email notification or CRM record creation was performed.

Sanity schema extraction also passed: all configured schema types compiled successfully via `npx sanity schema extract` (local only).
