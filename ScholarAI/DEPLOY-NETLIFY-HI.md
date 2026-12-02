# Netlify par ScholarAI deploy karne ke steps

1. Project ko GitHub repository mein push karein.
2. Netlify mein repository import karein.
3. Environment Variables mein `GEMINI_API_KEY` set karein. Optional: `GEMINI_MODEL=gemini-2.5-flash`.
4. Build command `npm run build` rakhein.
5. Deploy karein aur `/api/health` kholkar response check karein.

## Is version mein kya nahi hai

- Login/registration nahi.
- Admin dashboard/approval nahi.
- PostgreSQL, Supabase ya Drizzle database nahi.
- Shared user records ya cross-device sync nahi.

## Local data

Decks, flashcard progress, quiz attempts aur exam date sirf current browser mein save hote hain. Browser data clear karne par ye delete ho sakte hain. Dashboard se JSON backup export/import karein. Public/shared PC par personal notes save na karein.

## Gemini key

`GEMINI_API_KEY` ko Netlify environment variable mein rakhein. Isse frontend code ya `NEXT_PUBLIC_` variable mein kabhi na rakhein. Public AI endpoint ke API costs ke liye provider billing alerts/quotas set karein.
