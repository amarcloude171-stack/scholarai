# ScholarAI feature coverage — open local-only release

Legend: **Implemented** = available in the current source; **Partial** = useful part exists, full requested workflow is not complete; **Not implemented** = do not present as available.

## Student

| Feature | Status | Notes |
|---|---|---|
| Student landing/dashboard | Implemented | Local progress, exam countdown, quiz and review summaries. |
| AI doubt solver | Implemented | Stateless server API; uses optional local deck context. Live Gemini requires key. |
| AI tutor/chat | Partial | Doubt conversation is component state; no durable chat history. |
| Notes generator | Partial | General AI generation tools exist; separate full notes workspace is not present. |
| PDF analyzer | Partial | PDF text extraction and flashcard generation flow exist; no complete research-analysis workbench. |
| Document analyzer | Partial | PDF and image paths exist; broader Office-document parsing is not implemented. |
| Paper checker | Partial | Question paper extraction/analyzer capabilities are limited; see Teacher Copy Checker. |
| MCQ quiz generator | Partial | Built-in quiz and local deck-based quiz exist; not a general MCQ authoring suite. |
| Viva preparation | Not implemented | No dedicated viva module. |
| AI flashcard generator | Implemented | Topic/PDF/image generation endpoint; deck is saved locally in browser. |
| Flashcard deck management | Implemented | Local deck list, detail and deletion. |
| Spaced repetition | Implemented | SM-2-lite scheduling for local flashcards and AI decks. |
| Study sessions | Partial | Review interactions are tracked locally; no full session timer/reporting suite. |
| Study timetable | Partial | Basic exam date and generated weekly plan exist; no editable recurring timetable. |
| Study planner | Implemented | Browser-derived local study plan; no server database. |
| Study progress tracker | Partial | Local review/quiz summaries exist; broader analytics incomplete. |
| Learning history | Partial | Recent reviews and quiz attempts in local dashboard only. |
| Bookmarks | Not implemented | No dedicated bookmark collection. |
| Saved answers | Not implemented | No dedicated saved-answer collection. |
| Student profile | Not implemented | No accounts or central profiles by design. |
| Personal study space | Partial | Local decks, exam date and results; no full note manager. |
| Shared decks | Not implemented | No central sharing; use JSON workspace export/import for manual transfer. |
| AI insights | Partial | Weak-subject summaries are inferred from local review activity; no full insights service. |
| Image-based AI learning | Partial | Image-to-flashcard generation exists; full multimodal tutoring workflow is incomplete. |

## Teacher

| Feature | Status | Notes |
|---|---|---|
| Teacher dashboard | Implemented | Open workspace links to current teacher tools. No role login or verified faculty identity. |
| AI Copy Checker | Implemented | Gemini-assisted handwritten answer-sheet review draft; marks editable and exportable. |
| AI plagiarism/similarity checker | Not implemented | No external comparison corpus. Do not claim internet-wide plagiarism checking. |
| AI question paper generator | Implemented | Generates paper and marking guide from provided parameters; requires teacher review. |
| Question bank | Not implemented | No persistent bank. |
| MCQ generator | Partial | MCQs can be part of generated quiz/content flows; no separate teacher bank workflow. |
| Answer evaluation | Partial | Copy Checker drafts per-question marks and corrections. |
| Marking scheme generator | Implemented | Generated with question-paper workflow. |
| Student performance analytics | Not implemented | No student identities or shared records exist in this open architecture. |
| Assignment management | Not implemented | No classroom or assignment persistence. |
| Notes/material management | Not implemented | No teacher distribution workspace. |
| Classroom management | Not implemented | No classes, enrollments or shared data. |
| Teacher profile | Not implemented | No user accounts or profiles by design. |

## Local-only storage

- AI-generated deck content and review progress: LocalStorage.
- Built-in flashcard review progress: LocalStorage.
- Quiz attempts/best score: LocalStorage.
- Exam date: LocalStorage.
- JSON backup export/import: implemented on Dashboard.
- No central data or cross-device synchronization.

## Service dependencies

| Service | Status |
|---|---|
| Next.js API runtime | Source configured; verify after deployment. |
| Gemini | Configured only when `GEMINI_API_KEY` is supplied; live calls not verified in this source-only package. |
| PDF extraction (`unpdf`) | Source configured; verify after installing dependencies and testing PDFs. |
| Database | Intentionally removed. |
| Login/authentication | Intentionally removed. |
| Admin control | Intentionally removed. |
