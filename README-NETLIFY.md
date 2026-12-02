# Netlify deployment — ScholarAI

This version is intentionally database-free and login-free.

1. Import the project repository into Netlify.
2. Keep the build command as `npm run build`.
3. Set `GEMINI_API_KEY` as a Netlify environment variable (Functions/runtime scope). Optionally set `GEMINI_MODEL=gemini-2.5-flash`.
4. Never prefix the Gemini key with `NEXT_PUBLIC_` and never commit it to the repository.
5. Deploy and verify `/api/health`.

No `DATABASE_URL`, PostgreSQL, Supabase, Drizzle migrations, service-role key or user account setup is needed.

## Storage model

Study information is saved only in the current user's browser. It does not synchronize between devices and may be removed when browser site data is cleared. Users can export/import a local JSON backup. Do not use shared/public computers for personal study records.

## Public AI endpoint cost

The site is public and has no login-based quota. Server-side API keys are not sent to the browser, but public requests may still incur Gemini charges. Set provider-side billing alerts/quotas and, before a wide public launch, configure edge/WAF rate controls at the hosting layer.

## Health check

`/api/health` reports application availability and whether Gemini is configured. It does not claim database health because no database is used.
