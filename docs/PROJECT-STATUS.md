# ScholarAI — implementation status

## Target architecture selected for this release

This implementation follows the user's final choice: a public, login-free and database-free application with separate Student and Teacher tool areas. There is no administrator dashboard, approval workflow, account registration, PostgreSQL, Supabase, Drizzle persistence, central profile store or cross-device sync.

## Implemented in source

- Next.js App Router, React, TypeScript and Tailwind UI retained.
- Gemini remains a server-side integration; its key is read from `GEMINI_API_KEY` only.
- AI generation endpoint is stateless: it returns generated flashcards and does not insert database records.
- Doubt-solving endpoint is stateless and can receive local deck context from the browser.
- PDF extraction operates on the submitted request and does not save the uploaded file.
- Student deck creation, deck listing/detail/deletion, deck reviews, built-in flashcard reviews, quiz attempts, exam date, dashboard stats and study-plan summaries are handled by browser-only LocalStorage code in `src/lib/browser-store.ts`.
- JSON local-workspace export/import and clear-data actions are available on the Dashboard.
- Teacher AI Copy Checker and Question Paper Generator remain server-side Gemini endpoints. Evaluation is a draft requiring teacher review.
- Health route reports application and Gemini configuration status; it does not claim database health.
- Database-only route handlers, schema, ORM config, Supabase helper and database dependencies have been removed.

## Important behavior and trade-offs

- Local data stays in the current browser profile on the current device.
- It does not synchronize to another browser or device.
- Clearing browser site data can delete local decks, review state, quiz attempts and exam date. Users should export a backup.
- Browser LocalStorage is not private storage on shared/public devices. Do not save confidential or sensitive academic records there.
- Text/images/documents explicitly submitted to Gemini are transmitted to Google's Gemini service for processing.
- There is no login-based quota. Public AI requests may incur Gemini charges. Hosting/provider-side quotas and edge rate limiting should be configured before sharing the public URL widely.

## Not fully implemented

The current source still does not implement all 25 Student and 13 Teacher requirements in the original Master Prompt. In particular, full classroom and assignment management, a question bank, true external-source plagiarism comparisons, teacher profile management, complete student/teacher analytics, and collaboration/shared-deck hosting are not implemented. The feature matrix identifies these gaps instead of presenting them as completed.

## Verification status

- 52 TypeScript/TSX source files parsed with zero syntax diagnostics.
- Strict TypeScript check passed for `browser-store.ts` and its local pure-data dependencies (`content.ts`, `sm2.ts`, `ai-types.ts`).
- An isolated browser-storage runtime test passed for seed cards, review scheduling, local deck creation/listing/review, deck-based quiz generation, quiz persistence, exam date, study plan, dashboard statistics and JSON backup/restore.
- Source scan found no PostgreSQL/Supabase/Drizzle runtime dependencies or live-looking Gemini/private-key strings in text source files.
- Full app typecheck, ESLint and production build were not run because dependency installation timed out in the build workspace. No `node_modules` directory is included.
- Gemini live calls, sample-PDF runtime, Netlify deployment, public abuse controls and load/concurrency testing have not been verified.

See `docs/QA-STATUS.md` for the detailed test record and remaining release gates. This archive is an implementation package, not a certification of production readiness.
