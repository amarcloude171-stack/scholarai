import { NextResponse } from "next/server";
import { geminiGenerate, parseJsonLoose } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

type Question = { number: number; type: string; question: string; marks: number; answerGuide: string };

export async function POST(req: Request) {
  let body: {
    subject?: string;
    level?: string;
    chapters?: string;
    difficulty?: string;
    totalMarks?: number;
    durationMinutes?: number;
    questionTypes?: string[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const subject = clean(body.subject, 100);
  const level = clean(body.level, 100);
  const chapters = clean(body.chapters, 4000);
  const difficulty = clean(body.difficulty, 40);
  const totalMarks = Number(body.totalMarks);
  const durationMinutes = Number(body.durationMinutes);
  const questionTypes = Array.isArray(body.questionTypes)
    ? body.questionTypes.filter((x) => typeof x === "string").slice(0, 6).map((x) => clean(x, 40))
    : [];

  if (!subject || !level || !chapters) {
    return NextResponse.json({ error: "Subject, level and chapters are required." }, { status: 400 });
  }
  if (!Number.isInteger(totalMarks) || totalMarks < 1 || totalMarks > 500) {
    return NextResponse.json({ error: "Total marks must be between 1 and 500." }, { status: 400 });
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 600) {
    return NextResponse.json({ error: "Duration must be between 5 and 600 minutes." }, { status: 400 });
  }
  if (!questionTypes.length) {
    return NextResponse.json({ error: "Select at least one question type." }, { status: 400 });
  }

  try {
    const raw = await geminiGenerate({
      parts: [{ text: `Create an educational examination paper and matching marking scheme. Return ONLY JSON with this structure: {"title":"...","instructions":["..."],"questions":[{"number":1,"type":"MCQ","question":"...","marks":1,"answerGuide":"..."}],"markingScheme":"...","totalMarks":${totalMarks},"durationMinutes":${durationMinutes}}. Make question marks add up exactly to ${totalMarks}. Use only the listed chapters. Avoid ambiguous questions. Make answer guides concise and clear.\nSubject: ${subject}\nLevel: ${level}\nChapters: ${chapters}\nDifficulty: ${difficulty || "Mixed"}\nTotal marks: ${totalMarks}\nDuration in minutes: ${durationMinutes}\nAllowed question types: ${questionTypes.join(", ")}` }],
      system: "You are an experienced teacher and assessment designer. Produce a balanced, unambiguous paper and transparent marking scheme. JSON only.",
      temperature: 0.35,
      maxOutputTokens: 7000,
      json: true,
    });
    const result = parseJsonLoose<{
      title?: string;
      instructions?: string[];
      questions?: Partial<Question>[];
      markingScheme?: string;
      totalMarks?: number;
      durationMinutes?: number;
    }>(raw);
    const questions = Array.isArray(result.questions)
      ? result.questions.slice(0, 100).map((q, index) => ({
          number: index + 1,
          type: clean(q.type, 40) || "Question",
          question: clean(q.question, 2000),
          marks: Math.max(0, Math.min(totalMarks, Number(q.marks) || 0)),
          answerGuide: clean(q.answerGuide, 1500),
        })).filter((q) => q.question)
      : [];
    if (!questions.length) {
      return NextResponse.json({ error: "The AI did not return usable questions. Adjust the chapter description and retry." }, { status: 422 });
    }
    const questionMarks = questions.reduce((sum, q) => sum + q.marks, 0);
    return NextResponse.json({
      title: clean(result.title, 160) || `${subject} Question Paper`,
      instructions: Array.isArray(result.instructions) ? result.instructions.slice(0, 12).map((x) => clean(x, 300)) : [],
      questions,
      markingScheme: clean(result.markingScheme, 12_000),
      totalMarks,
      questionMarks,
      durationMinutes,
      exactMarksMatch: questionMarks === totalMarks,
      generatedBy: "gemini",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Paper generation failed.";
    const status = message.includes("not configured") ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
