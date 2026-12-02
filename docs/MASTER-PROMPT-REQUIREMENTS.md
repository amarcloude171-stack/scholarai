# ScholarAI Master Prompt — Complete Requirements

This is the checklist copied from the original project brief and grouped for implementation tracking. A feature is not considered done merely because it is listed here.

## Student module (25 requested areas)
1. Student Dashboard
2. AI Doubt Solver
3. AI Tutor
4. AI Chat
5. Notes Generator
6. PDF Analyzer
7. Document Analyzer
8. Paper Checker
9. MCQ Quiz Generator
10. Viva Preparation
11. AI Flashcard Generator
12. Flashcard Deck Management
13. Spaced Repetition System
14. Study Sessions
15. Study Timetable
16. Study Planner
17. Study Progress Tracker
18. Learning History
19. Bookmarks
20. Saved Answers
21. Student Profile
22. Personal Study Space
23. Shared Decks
24. AI Insights
25. Image-Based AI Learning

## Teacher module (13 requested areas)
1. Teacher Dashboard
2. AI Copy Checker
3. AI Plagiarism Checker
4. AI Question Paper Generator
5. Question Bank
6. MCQ Generator
7. Answer Evaluation
8. Marking Scheme Generator
9. Student Performance Analytics
10. Assignment Management
11. Notes and Study Material Management
12. Classroom Management
13. Teacher Profile

## Reusable AI services requested
- Doubt solving; document summarization; PDF analysis; notes generation; question generation; MCQ generation; answer checking; viva questions; flashcards; AI tutoring; image understanding; educational insights.
- Gemini API key must remain server-side.
- Loading states, error handling, input validation, conversation history and configurable model settings are required.
- An offline/deterministic fallback must be labelled as such and never presented as a real Gemini answer.

## Learning and flashcard system requested
- Create/edit/delete/search decks and cards; organize decks; shared decks; study mode; spaced repetition; learning statistics; review history; study-session tracking.

## Authentication and roles requested
- Login, registration, forgot password, Student Account, Teacher Account, role-based access control, profile management and logout.
- Demo accounts, if any, must be marked as demo and must not be called production authentication.

## Data/backend requested
- Persistent production database; profiles and roles; decks/cards; study history; saved answers; bookmarks; quiz results; learning progress; documents/uploads; secure API endpoints.
- LocalStorage is permitted for temporary/demo preferences only, not as a substitute for production database persistence.

## UI/UX requested
- Professional responsive dashboard, separate navigation, accessible reusable components, search/filter, dark/light mode, empty/loading/error/success states, consistent icons and spacing.
- Every feature should have a dedicated page/component; no dead links/buttons, placeholder-only pages or fake AI successes.

## Engineering and QA requested
- Preserve existing functionality and source files where possible.
- Inspect all ZIP/PPT sources, inventory features, map them, detect duplicates without losing unique behavior.
- Test routes, navigation, buttons, forms, Student/Teacher access, API, database operations, responsive layouts, TypeScript and production build.
- Do not claim untested functionality is complete.

## Final delivery requested
- One project ZIP with actual frontend/backend source, setup README, `.env.example`, database setup instructions and preserved features.

---

## Final architecture decision (supersedes incompatible original requirements)

The user later selected a public, login-free, database-free application. Therefore the following original requirements are intentionally not part of this implementation: user authentication, account registration, role-based authenticated accounts, central profiles, persistent PostgreSQL database, central/shared flashcard storage and cross-device synchronization. Student and Teacher are public navigation/workspace sections, not authenticated roles. Local browser storage is used for personal study artifacts on the current device.
