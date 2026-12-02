# ScholarAI — QA status for public, database-free build

## Environment

- Node.js available in the build workspace: v22.16.0.
- Project dependencies were not installed in this workspace. An `npm install --no-audit --no-fund` attempt timed out.
- The supplied `.env.example` contains placeholders only. No live Gemini key is included.

## Checks completed

| Check | Result | Notes |
|---|---|---|
| TypeScript/TSX syntax parse | PASS | 52 source files parsed; 0 syntax diagnostics. |
| Browser storage helper strict typecheck | PASS | `browser-store.ts`, `content.ts`, `sm2.ts` and `ai-types.ts` checked with strict TypeScript settings. |
| Local flashcard seed retrieval | PASS | 12 built-in cards returned. |
| Built-in flashcard review persistence | PASS | Review state stored in browser LocalStorage. |
| Local deck create/list/read/delete path | PASS | Verified with a generated local deck. |
| Spaced repetition for saved deck | PASS | Review updates ease, interval, repetitions and due date locally. |
| Deck-based local quiz generation | PASS | Uses saved deck cards; response explicitly states no AI quiz request was made. |
| Quiz attempt persistence and dashboard stats | PASS | Attempts and review summaries stored locally. |
| Exam date and local study plan | PASS | Saved and read from browser storage. |
| JSON workspace backup and restore | PASS | Local deck and review data restored successfully. |
| Database code/dependency cleanup | PASS | No PostgreSQL, Supabase or Drizzle runtime dependency remains in the app source/package manifest. |
| ZIP integrity | To be verified on final archive | Run `unzip -t` after packaging. |

## Not verified in this workspace

- Full Next.js typecheck: dependencies unavailable.
- ESLint: dependencies unavailable.
- `next build`: dependencies unavailable.
- Live Gemini API calls: no live API key supplied.
- Live PDF extraction against sample files: dependency install and runtime test not available.
- Live Netlify deployment, bandwidth, concurrency or cost profile: not deployed from this workspace.
- Automated browser end-to-end tests: not run.

## Known product limitations

- This is an open, no-login, no-admin, no-database release by explicit product choice.
- Browser study data belongs only to the current browser profile/device; it does not sync to other devices or users.
- Clearing browser data may erase locally stored decks, reviews, quiz attempts and exam date. Use JSON export for a manual backup.
- Browser LocalStorage is not suitable for confidential records or a shared/public computer.
- Text, images or documents submitted to Gemini are sent to Google's Gemini service for processing.
- Public anonymous Gemini endpoints can incur API charges. Provider billing limits and hosting-side abuse controls should be set before broad public launch. This source does not claim a globally shared quota/rate limiter.
- Teacher Copy Checker and Question Paper Generator produce AI-assisted drafts. A teacher must review outputs; they are not official grades or approved examination papers.
- Items marked partial/not implemented in `FEATURE-COVERAGE.md` remain outstanding.

## Release decision

**Not certified as production-ready yet.** The browser-only storage paths passed isolated functional checks and TypeScript syntax parsing, but the full dependency-backed build, live Gemini, PDF runtime, deployment and end-to-end verification remain outstanding.
