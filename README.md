# ScholarAI — Open, Database-Free Education Workspace

ScholarAI is a public educational workspace with separate Student and Teacher tool areas. It does not require login, registration, an administrator dashboard, or a shared database.

## Architecture

- Next.js App Router, React 19, TypeScript and Tailwind CSS.
- Google Gemini is called from server-side Route Handlers.
- Student study data (generated decks, reviews, quiz attempts and exam date) is stored only in the current browser's LocalStorage.
- No PostgreSQL, Supabase, Drizzle ORM, account system, central profiles or cross-device synchronization.
- PDF extraction is processed by a server route and is not saved by the application.
- Teacher AI tools generate review drafts; output is not an official academic result.

## Requirements

- Node.js 22 or later.
- npm.
- A Google Gemini API key for live Gemini features. The UI can still load without a key; AI endpoints report that the key is not configured.

## Local setup

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY to .env.local
npm run dev
```

Open http://localhost:3000.

## Build and checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Netlify deployment

1. Push the project to a Git repository.
2. Import the repository into Netlify.
3. Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in the site's environment variables. Do not use a `NEXT_PUBLIC_` prefix.
4. Use the repository's `netlify.toml` build command (`npm run build`). Netlify's supported Next.js integration handles app routes and server functions.
5. Deploy, then open `/api/health` and confirm the app responds. `aiConfigured` is true only when the Gemini key is present.

## Local data: important behavior

- Saved study data stays in the browser/device where it was created.
- It is not uploaded to ScholarAI and is not synchronized to another browser or device.
- Clearing browser site data can erase local decks, review history, quiz attempts and exam dates.
- Do not use a shared/public computer for personal notes or study records.
- Use the dashboard's local data tools to export a JSON backup or import a previous backup.
- AI prompts, uploaded images and document text sent to Gemini are transmitted to Google's AI service for processing. Do not submit confidential or sensitive academic records.

## Public access and AI cost

There is no login or user-level quota system in this requested architecture. The Gemini API key remains server-side, but public AI endpoints can still be abused and incur provider charges. Configure provider-side billing alerts and quotas, and consider an edge/WAF request limit before sharing the URL widely. This project does not claim a globally shared rate limiter.

## Features included in this source

- Student: dashboard, AI doubt solver, PDF extraction, AI flashcard generation, deck library, flashcard review, quiz, study planner and countdown.
- Teacher: AI copy-checker/handwritten answer review draft and question-paper/marking-scheme generation.
- Local browser data: decks, built-in flashcard scheduling, exam date, quiz attempts, dashboard statistics, JSON backup/restore.

Some items from the supplied Master Prompt (for example full classroom/assignment management, institution analytics, a true external plagiarism corpus, profile management and multi-user shared decks) are not implemented in this database-free public release. See `docs/FEATURE-COVERAGE.md`.

## Responsible use

AI output can be incorrect. Teachers must review grading suggestions and generated papers. Similarity checking can only compare material supplied to the tool; it is not internet-wide plagiarism detection.
