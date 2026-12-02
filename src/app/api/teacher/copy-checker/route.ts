import { NextResponse } from "next/server";
import { geminiGenerate, parseJsonLoose } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_TOTAL_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_TOTAL_IMAGES = 8;

type CopyQuestion = {
  question: string;
  maxMarks: number;
  awardedMarks: number;
  mistakes: string[];
  correction: string;
  feedback: string;
};

function safeText(value: unknown, max = 1500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: {
    referenceAnswer?: string;
    rubric?: string;
    totalMarks?: number;
    images?: { mimeType?: string; data?: string }[];
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const referenceAnswer = safeText(body.referenceAnswer, 12_000);
  const rubric = safeText(body.rubric, 8_000);
  const totalMarks = Number(body.totalMarks);
  const images = Array.isArray(body.images) ? body.images : [];

  if (!Number.isFinite(totalMarks) || totalMarks <= 0 || totalMarks > 500) {
    return NextResponse.json({ error: "Enter a total mark value between 1 and 500." }, { status: 400 });
  }
  if (!referenceAnswer && !rubric) {
    return NextResponse.json({ error: "Provide a reference answer or marking rubric." }, { status: 400 });
  }
  if (images.length < 1 || images.length > MAX_TOTAL_IMAGES) {
    return NextResponse.json({ error: "Upload between 1 and 8 answer-sheet page images." }, { status: 400 });
  }

  const parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] = [
    {
      text: `You are an assessment assistant. Evaluate the attached student's handwritten answer-sheet pages against the reference and/or rubric. Return ONLY valid JSON with this shape: {"perQuestion":[{"question":"Q1","maxMarks":5,"awardedMarks":3,"mistakes":["..."],"correction":"...","feedback":"..."}],"overallFeedback":"...","totalMarks":${totalMarks},"awardedMarks":0,"needsTeacherReview":true}. Do not invent unreadable content. Use conservative marks where handwriting is unclear and explain uncertainty. The awardedMarks values must not exceed maxMarks. The sum of perQuestion awardedMarks must not exceed totalMarks. Always set needsTeacherReview to true.\n\nREFERENCE ANSWER:\n${referenceAnswer || "Not provided"}\n\nMARKING RUBRIC:\n${rubric || "Not provided"}`,
    },
  ];

  let totalImageBytes = 0;
  for (const image of images) {
    const mimeType = (image?.mimeType ?? "").toLowerCase();
    const data = image?.data ?? "";
    if (!/^image\/(png|jpeg|webp)$/.test(mimeType) || !/^[A-Za-z0-9+/=]+$/.test(data)) {
      return NextResponse.json({ error: "Use PNG, JPEG or WebP page images only." }, { status: 415 });
    }
    const imageBytes = Buffer.byteLength(data, "base64");
    totalImageBytes += imageBytes;
    if (imageBytes > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Each page image must be 2 MB or smaller." }, { status: 413 });
    }
    parts.push({ inlineData: { mimeType, data } });
  }

  if (totalImageBytes > MAX_TOTAL_IMAGE_BYTES) {
    return NextResponse.json({ error: "Compress the answer-sheet images; the combined upload must be 4 MB or smaller." }, { status: 413 });
  }

  try {
    const raw = await geminiGenerate({
      parts,
      system: "You help teachers review student work. Be fair, conservative and transparent. Never claim your marks are final. Output JSON only.",
      temperature: 0.2,
      maxOutputTokens: 5000,
      json: true,
    });
    const parsed = parseJsonLoose<{
      perQuestion?: Partial<CopyQuestion>[];
      overallFeedback?: string;
      totalMarks?: number;
      awardedMarks?: number;
    }>(raw);

    let remainingAwardedMarks = totalMarks;
    let remainingMaximumMarks = totalMarks;
    const perQuestion = Array.isArray(parsed.perQuestion)
      ? parsed.perQuestion.slice(0, 100).map((item, index) => {
          const requestedMaximum = Math.max(0, Math.min(totalMarks, Number(item.maxMarks) || 0));
          const max = Math.min(remainingMaximumMarks, requestedMaximum);
          remainingMaximumMarks -= max;
          const requested = Math.max(0, Math.min(max, Number(item.awardedMarks) || 0));
          const awarded = Math.min(remainingAwardedMarks, requested);
          remainingAwardedMarks -= awarded;
          return {
            question: safeText(item.question, 100) || `Question ${index + 1}`,
            maxMarks: max,
            awardedMarks: awarded,
            mistakes: Array.isArray(item.mistakes) ? item.mistakes.slice(0, 10).map((x) => safeText(x, 350)) : [],
            correction: safeText(item.correction, 1200),
            feedback: safeText(item.feedback, 800),
          };
        })
      : [];

    if (!perQuestion.length) {
      return NextResponse.json({ error: "The AI could not identify questions in these pages. Try clearer images." }, { status: 422 });
    }

    const awardedMarks = Math.min(totalMarks, perQuestion.reduce((sum, item) => sum + item.awardedMarks, 0));
    return NextResponse.json({
      perQuestion,
      totalMarks,
      awardedMarks,
      overallFeedback: safeText(parsed.overallFeedback, 2000),
      needsTeacherReview: true,
      generatedBy: "gemini",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI evaluation failed.";
    const status = message.includes("not configured") ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
