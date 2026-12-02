# No-database / public-access mode

The final requested mode has no login, registration, admin panel, approval flow, central database, PostgreSQL, Supabase, Drizzle persistence or cross-device synchronization.

Student and Teacher sections are navigation areas, not verified user roles. Anyone who can open the public URL can use both sections.

Study data stays in the current browser's LocalStorage. It can be exported/imported as a JSON backup from the Dashboard. Clearing browser data may erase it. It is not suitable for confidential grades, personally identifying student records or shared/public computers.

Gemini remains server-side so the API key is not exposed in the browser. When the user submits text, image or documents for AI processing, that content is sent to Google Gemini. No permanent file storage is implemented by the app.

Because the site is public and has no account-level quotas, configure Gemini billing alerts/quotas and consider edge/WAF rate controls before wide public release.
