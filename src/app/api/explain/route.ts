import { NextResponse } from "next/server";
import { explainDoubt } from "@/lib/generator";
import { aiEnabled } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type CardContext = { front: string; back: string; subject: string };
export async function POST(req: Request) {
  let body: { question?: string; cards?: CardContext[]; examName?: string; daysLeft?: number };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }

  const question = (body.question ?? "").trim();
  if (question.length < 4) return NextResponse.json({ error: "Ask a fuller question." }, { status: 400 });
  if (question.length > 1200) return NextResponse.json({ error: "Keep the doubt under 1200 characters." }, { status: 400 });
  const cards = Array.isArray(body.cards) ? body.cards.slice(0, 40).filter((card) => card && typeof card.front === "string" && typeof card.back === "string").map((card) => ({ front: card.front.slice(0, 500), back: card.back.slice(0, 1200), subject: typeof card.subject === "string" ? card.subject.slice(0, 60) : "General" })) : [];
  try {
    const result = await explainDoubt({ question, cards, examName: (body.examName ?? "your exam").slice(0, 80), daysLeft: Math.max(0, Math.min(3650, Number(body.daysLeft) || 45)) });
    return NextResponse.json({ ...result, aiEnabled: aiEnabled() });
  } catch (err) {
    console.error("[explain] failed:", err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ error: "The tutor is unavailable right now. Try again." }, { status: 503 });
  }
}
