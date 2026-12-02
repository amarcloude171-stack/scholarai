# ScholarAI College Presentation — Source Details

This document carries the content of `ScholarAI_College_Presentation.pptx` into the project repository. It records what the presentation says; it is not a claim that every item is implemented in the current ZIP.

## Slide 1 — Cover
- **AI-POWERED EDUCATION WORKSPACE**
- **ScholarAI**
- AI Study & Teacher-Grading Workspace
- Student tools + Teacher tools in one platform
- Presented by: Amarnath Chaurasiya, Ansh Singh, Prakhar Srivastav

## Slide 2 — Project Overview
- ScholarAI is a web-based educational workspace that gives students learning support and teachers assessment-preparation tools.
- Separate dashboards/workflows are provided for Student and Teacher.
- The presentation describes the application as built with Next.js App Router, React and TypeScript.
- The presentation's release is described as a functional prototype, not a secure multi-user production platform.

## Slide 3 — Problem Statement
### Student challenges
- Quick explanation of doubts.
- Revision from notes/PDFs.
- Practice questions and viva preparation.
### Teacher challenges
- Evaluating handwritten answers.
- Preparing feedback and corrections.
- Preparing question papers and marking schemes.
### Project response
- Provide AI-assisted tools in one common workspace to support repetitive academic tasks.
- AI is a learning and evaluation assistant, not a replacement for the teacher.

## Slide 4 — Objectives & Scope
- Profile-aware doubt solving and study-material analysis for students.
- Generate summaries, formulas, research gaps, exam questions and flashcards from PDF/image notes.
- Generate MCQ quizzes and viva questions from a topic or uploaded notes.
- AI-assisted evaluation of handwritten copies and question-paper generation for teachers.
- Teachers can review/edit marks awarded by AI.

## Slide 5 — Student Module
1. **Doubt Solver:** Gemini chat, streaming response, LaTeX math rendering and up to 3 image attachments.
2. **Paper Checker:** Generate an answer key from question-paper images (up to 8 pages).
3. **Notes & PDF Analyzer:** For PDF/images, generate summaries, formulas, research gaps, exam questions and text flashcards.
4. **Quiz & Viva:** MCQ quiz with browser-side scoring; viva/thesis-defense questions.
5. **My Study Space:** Subjects, study minutes, learning history, saved answers, bookmarks, notes and weekly timetable; the presentation says this data uses local browser storage.

## Slide 6 — Teacher Module
### AI Copy Checker
- Reference answer/rubric plus handwritten answer-sheet images.
- Per-question marks, mistakes and corrections.
- Teacher can edit awarded marks.
- CSV report export.
- AI marks must be verified by the teacher.
### Question Paper Generator
- Subject, level, chapters and difficulty.
- Total marks, duration and question types.
- Question paper plus marking scheme/answer key.
- Markdown export.
- Teacher should review the final paper and total marks.

## Slide 7 — Technology Stack
### Frontend
- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
### AI layer
- Google Gemini API
- Configured model: `gemini-2.5-flash`
- Streaming + structured JSON (as stated in the presentation)
### Document/UI
- React Markdown
- KaTeX math rendering
- Lucide icons
- PDF and image inputs
### Server
- Next.js Route Handler
- Presentation endpoint: `/src/app/api/ai/route.ts`
- Server-side API key
### Database status stated in the presentation
- PostgreSQL + Drizzle packages configured.
- Schema empty; no migrations or persistent records yet.
- The presentation says localStorage is used for demo profiles and Study Space data on the current browser/device.

## Slide 8 — System Architecture (Current Implementation in Presentation)
- User: Student / Teacher.
- Browser UI: dashboards, feature components and localStorage.
- Next.js frontend sends requests to AI API route.
- AI API route: `POST /api/ai`, input validation and task routing.
- Gemini API: `gemini-2.5-flash`, generated answers and JSON/stream response.
- PostgreSQL/Drizzle are described as configured but not yet connected to app data persistence.
- Flow: User input → UI → Next.js API → Gemini → response to UI. Study Space/profile data stays in browser localStorage.

## Slide 9 — DFD Level 0 & Level 1
### DFD Level 0 — Context
- External entities: Student, Teacher.
- Main process: ScholarAI System.
- External service: Google Gemini API.
- Student/Teacher requests go to ScholarAI; AI tasks are sent to Gemini; responses return to the relevant dashboard.
### DFD Level 1 — Main processes
1. Profile / role selection (browser only).
2. Student learning tools.
3. Teacher grading & paper tools.
4. Next.js AI API validation + task routing.
5. Gemini content generation.
6. Browser-side result display / local saving.
- Persistent database process is stated as not implemented in that presentation version.

## Slide 10 — Data Storage & Security: Honest Status in Presentation
- Profile and Study Space items are stored in browser localStorage; not synced across devices.
- Chat history is held in component state; quiz and analysis outputs are not durable database records.
- Drizzle ORM and PostgreSQL driver are installed, but `src/db/schema.ts` is described as empty and there are no migrations.
- AI key is read server-side from `GEMINI_API_KEY`; it must not be placed in frontend code or the PPT.
- Teacher role currently comes from the browser profile; this is not secure authentication/authorization.
- API has request-size, input, base64 and file-signature validation; these checks do not replace account security or rate limiting.

## Slide 11 — Limitations & Risk Controls
### Current limitations stated in presentation
- No real account/password authentication.
- Client-selected role; teacher endpoints can be forged.
- No per-user/distributed AI quota control.
- No DB-backed chat, quiz or progress history.
- No automated test suite / lockfile in archive.
- Large files / OCR workflows are limited.
### Responsible use
- AI-generated answers can be wrong.
- Handwriting readability affects grading.
- Teacher must verify marks and feedback.
- Do not upload sensitive student records.
- Secure auth, authorization and quotas before public deployment.
- Treat the release as a college demo prototype.

## Slide 12 — Future Scope
- Secure login, server-managed sessions and role-based authorization.
- PostgreSQL schema + migrations for profiles, chats, quiz attempts and study progress.
- Per-user/per-IP rate limits, usage quotas and monitoring for Gemini API calls.
- Cloud file storage, OCR, chunking and reliable processing for larger documents.
- Admin dashboard, analytics, cross-device sync and data export/deletion.
- Accessibility, multilingual UI, automated tests and deployment hardening.

## Slide 13 — Live Demonstration Plan & Conclusion
### Live demonstration sequence
1. Student onboarding: name, level, stream and course.
2. Doubt Solver: ask a course-related question and show the response.
3. Notes & PDF Analyzer: upload a small sample PDF and generate a summary.
4. Quiz & Viva: generate MCQs, answer and show score.
5. Teacher Copy Checker: use a sample answer image plus reference and review marks.
6. Paper Generator: generate a short paper and marking scheme.
- Before demo: test internet, API key, uploads and one working example per module.
### Conclusion
- One workspace. Two academic workflows.
- ScholarAI demonstrates how generative AI can support student learning and assist teachers with assessment preparation.
- The presentation's current build is a prototype, with next steps for secure accounts, persistent data and responsible deployment.
- Closing: Thank you | Questions?
