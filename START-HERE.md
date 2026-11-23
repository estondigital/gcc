# Quick import

1. Extract this ZIP. Upload the contents of `growth-clarity-next` to a new private GitHub repository, keeping `.github`, `.gitignore` and `.env.example`. Do not upload a ZIP file as the source repository.
2. For a local preview, install Node.js 24, open a terminal in the project, run `npm ci` and `npm run dev`.
3. To connect Sanity, copy `.env.example` to `.env.local`, confirm the `production` dataset in project `hfobpt0w`, and follow SETUP.md. Never commit `.env.local`.
4. Create/link a Vercel project. Enable authentication for all deployments first. Deploy a preview only, keeping `PUBLIC_LAUNCH=false`. Full steps and integration variable descriptions are in SETUP.md.
5. Add HubSpot, SMTP and Turnstile credentials securely and perform a controlled end-to-end test before enabling enquiries for visitors.
6. Review the private preview. Do not use a production deployment, attach the final domain or change DNS until explicit release approval.

No Supabase account is needed for Phase 1. The production domain and existing Sites deployment remain unchanged.
