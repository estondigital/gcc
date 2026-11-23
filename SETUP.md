# Account setup and private preview

## Vercel — what is needed

1. The destination GitHub repository (owner/repository) and Vercel team/project name. A new project is fine.
2. Sign in through Vercel's normal browser/CLI flow. Do not share the account password. If working with a developer, give access to the intended project through the account's supported collaboration controls.
3. Set the framework to Next.js and Node.js to 24. Install with `npm ci`; build with `npm run build`.
4. Keep `PUBLIC_LAUNCH=false`. Enable Vercel Authentication for **all deployments**, including any initial production-labelled deployment, before uploading code. Noindex alone is not access protection.
5. Link the local project using `npx vercel link`. Deploy a preview using `npx vercel deploy` without `--prod`. Check authentication in a signed-out browser before sharing. Do not attach growthclarityco.com or change its DNS yet.
6. Add integration variables to the Preview environment through Vercel Settings. Do not connect automatic Git production deployments until release controls are agreed. The included GitHub workflow validates only; it does not deploy.

Before a later approved release, confirm the domain/DNS account, set `SITE_URL=https://growthclarityco.com`, configure protection/access intentionally, verify all providers, and only then enable `PUBLIC_LAUNCH=true`. Do not install a second GA4 tag via GTM.

Reference: [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication), [protect all deployments](https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan).

## Supabase — nothing needed now

Do not create or pay for a Supabase project for Phase 1. Enquiries live in HubSpot, editorial content in Sanity, and existing research records stay in the current D1 database. For a future migration, agree the region, retention, access rules, participant/consent tables and migration plan first. Only then provide the project URL and required keys through secure environment settings. No existing data should be exported or moved implicitly.

## Sanity

Your supplied Sanity project ID is `hfobpt0w`, included in `.env.example`. The dataset is assumed to be `production`; confirm it exists in the project or replace both dataset variables with its actual name. These identifiers are public, not credentials. Set both `NEXT_PUBLIC_SANITY_PROJECT_ID` and `SANITY_STUDIO_PROJECT_ID`, and both dataset variables in `.env.local` / Studio configuration. No documents have been written to your project by this delivery.

Run `npm run studio` and sign in to Sanity. For a private dataset, set a read-only `SANITY_READ_TOKEN` on the server. Use a separate write token locally only if importing the reviewed seed content. `npm run cms:seed` is a dry run; `npm run cms:seed -- --write` creates missing documents. Keep the write token out of the frontend and production runtime unless a separate feature requires it. Add the Studio's actual origin to Sanity's CORS settings.

Pages edit hero copy, infographic steps, banners, sections and cards. Services edit audience, challenges, deliverables and inputs. Articles and publications use Portable Text. Articles, resources and studies/findings only appear from Sanity when their status is `published`. Sanity document drafts are excluded. Never publish invented findings; findings require study, method, evidence and limitations.

Reference: [Sanity client configuration](https://www.sanity.io/docs/js-client).

## HubSpot — no pre-existing form required

Account: Growth Clarity Co., portal `246429617`. The website uses the CRM API directly, so you do not need to create a HubSpot form or provide a form ID for this implementation.

An authorised HubSpot administrator must create a private app with the minimum CRM contact read/write permissions needed for contact lookup/update and associated notes. Verify the Notes API permission requirements shown for the account. Put the resulting token in Vercel as `HUBSPOT_ACCESS_TOKEN`. Do not paste it into chat. Confirm a test contact can be created, updated by email and given an associated note before accepting real enquiries.

Enquiry owner: **Tony Mathew — growth@growthclarityco.com**. Provide Tony's numeric HubSpot owner ID as `HUBSPOT_OWNER_ID`. An account ID, email address or user ID is not a substitute. An administrator can inspect owner records using HubSpot's Owners API with the appropriate read permission. Do not create a second user or paid seat without checking existing account membership.

The integration updates basic contact details and creates an enquiry note. It does not enrol contacts in marketing lists, change lifecycle stages or book meetings. An already-owned contact retains its owner; the new enquiry note is assigned to Tony.

Reference: [Contacts API](https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/contacts/guide), [Notes API](https://developers.hubspot.com/docs/api-reference/legacy/crm/activities/notes/guide).

## GoDaddy email

The notification destination is growth@growthclarityco.com. Confirm that this mailbox exists and that the Professional Email plan allows authenticated SMTP from the app. The supplied example uses `smtpout.secureserver.net`, TLS port 465, and the full mailbox address as username. Set `SMTP_PASSWORD` securely in Vercel; use the provider-supported credential for the mailbox. If the actual mailbox uses different settings, use its documented settings. Do not weaken account authentication to make the integration work.

The website sender must be an authorised mailbox (`NOTIFICATION_FROM`), not the visitor's address. The visitor's email is only the Reply-To. Test delivery to the team mailbox, including spam-folder placement. No automated acknowledgement is sent to visitors in this release.

Reference: [GoDaddy Professional Email SMTP setup](https://www.godaddy.com/en-uk/help/use-imap-settings-to-add-my-professional-email-to-a-client-32204).

## Turnstile

Create a Cloudflare Turnstile widget with allowed preview and final hostnames. Add the public site key and server-only secret. The server checks both hostname and the `enquiry` action. Use official test keys only in a separate test environment; do not leave bypass/test keys on the public site. Also configure an appropriate Vercel Firewall rate rule for `/api/enquiries` before launch.

Reference: [server-side verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## GA4

Account ID 396801528 is for account management, not the script. Measurement ID **G-S6D0BZ3X9L** is configured. The supplied `G-28TWC9G9TJ` is another measurement-style ID. Your additional ID `GT-NBJ39S8V` identifies a Google tag; a full Tag Manager container uses the `GTM-…` prefix. The application loads one direct GA4 integration using `G-S6D0BZ3X9L`. Do not additionally install either supplied tag ID without first reviewing its destinations and replacing the existing integration deliberately.

Before public launch, review the web stream and disable enhanced measurement for form interactions, site search and automatic page changes to avoid duplicate events or unexpected query-based collection. This application sends its own clean page views and counts `generate_lead` only after the CRM save succeeds. Mark `generate_lead` as the enquiry key event. It means enquiry saved, not sales-qualified or meeting booked.

Check consent accepted/declined, withdrawal, one event per successful save, failed-save behaviour and absence of contact/free-text fields in DebugView/Realtime on the final domain. Preview deployments intentionally send no GA4 events. Search Console verification can be added after domain ownership and release approval.

Reference: [GA4 enhanced measurement](https://support.google.com/analytics/answer/9216061), [Google consent guidance](https://developers.google.com/tag-platform/security/concepts/consent-mode), [Google tag ID types](https://developers.google.com/tag-platform/devguides/existing).
