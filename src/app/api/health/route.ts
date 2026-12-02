import { aiEnabled, GEMINI_MODEL } from "@/lib/gemini";

export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json({
    ok: true,
    application: "ScholarAI",
    storage: "browser-local-only",
    database: "not-used",
    authentication: "not-used",
    aiConfigured: aiEnabled(),
    aiModel: GEMINI_MODEL,
    message: aiEnabled() ? "ScholarAI is available. Gemini credentials are configured." : "ScholarAI is available. Configure GEMINI_API_KEY to enable live Gemini responses.",
  }, { headers: { "Cache-Control": "no-store" } });
}
