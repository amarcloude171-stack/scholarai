"use client";

import { FLASHCARDS } from "@/lib/content";
import { computeNextState, type Rating } from "@/lib/sm2";
import type { DeckDetail, DeckSummary } from "@/lib/ai-types";

const STORAGE_KEY = "scholarai:local-workspace:v1";

type StoredState = {
  decks: DeckDetail[];
  builtInStates: Record<string, { ease: number; interval: number; reps: number; lapses: number; dueAt: string }>;
  reviews: { id: string; cardId: number; deckId?: number; subject: string; front: string; rating: number; reviewedAt: string }[];
  quizAttempts: { id: string; deck: string; score: number; total: number; durationMs: number; createdAt: string }[];
  exam: { name: string; date: string } | null;
};

function emptyState(): StoredState {
  return { decks: [], builtInStates: {}, reviews: [], quizAttempts: [], exam: null };
}

function readState(): StoredState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      decks: Array.isArray(parsed.decks) ? parsed.decks : [],
      builtInStates: parsed.builtInStates && typeof parsed.builtInStates === "object" ? parsed.builtInStates : {},
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      exam: parsed.exam && typeof parsed.exam.name === "string" && typeof parsed.exam.date === "string" ? parsed.exam : null,
    };
  } catch {
    return emptyState();
  }
}

function writeState(state: StoredState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    throw new Error("This browser could not save more local study data. Export your decks and clear some browser storage.");
  }
}

function summarizeDeck(deck: DeckDetail): DeckSummary {
  const now = Date.now();
  return {
    id: deck.id,
    title: deck.title,
    subject: deck.subject,
    sourceType: deck.sourceType,
    summary: deck.summary,
    generatedBy: deck.generatedBy,
    totalCards: deck.cards.length,
    dueCards: deck.cards.filter((card) => new Date(card.dueAt).getTime() <= now).length,
    masteredCards: deck.cards.filter((card) => card.reps >= 3).length,
    createdAt: deck.createdAt,
  };
}

export function getLocalDeck(deckId: number): DeckDetail | null {
  return readState().decks.find((deck) => deck.id === deckId) ?? null;
}

export function saveGeneratedDeck(input: {
  deckId: number;
  deck: { title: string; subject: string; summary: string; generatedBy: string; totalCards: number; sourceType?: string };
  cards: { front: string; back: string; kind: "qa" | "cloze" | "image" }[];
}): DeckDetail {
  const state = readState();
  const now = new Date().toISOString();
  const deck: DeckDetail = {
    id: input.deckId,
    title: input.deck.title,
    subject: input.deck.subject,
    sourceType: input.deck.sourceType ?? "prompt",
    summary: input.deck.summary,
    generatedBy: input.deck.generatedBy === "gemini" ? "gemini" : "deterministic",
    createdAt: now,
    imageId: null,
    cards: input.cards.map((card, index) => ({
      id: input.deckId * 1000 + index + 1,
      deckId: input.deckId,
      subject: input.deck.subject,
      kind: card.kind,
      front: card.front,
      back: card.back,
      imageId: null,
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      dueAt: now,
    })),
  };
  state.decks = [deck, ...state.decks.filter((item) => item.id !== deck.id)];
  writeState(state);
  return deck;
}

export function exportLocalWorkspace(): string {
  let bestQuiz: unknown = null;
  try { bestQuiz = JSON.parse(window.localStorage.getItem("scholarai:best-quiz") ?? "null"); } catch { bestQuiz = null; }
  return JSON.stringify({ app: "ScholarAI", version: 1, exportedAt: new Date().toISOString(), data: readState(), bestQuiz }, null, 2);
}

export function importLocalWorkspace(value: unknown): void {
  if (!value || typeof value !== "object" || !("data" in value)) throw new Error("This file is not a ScholarAI workspace export.");
  const backup = value as { data?: Partial<StoredState>; bestQuiz?: unknown };
  const raw = backup.data;
  if (!raw || !Array.isArray(raw.decks)) throw new Error("The workspace export is incomplete.");
  const decks = raw.decks.filter((deck): deck is DeckDetail => Boolean(deck && typeof deck.id === "number" && Array.isArray(deck.cards)));
  const state: StoredState = {
    decks,
    builtInStates: raw.builtInStates && typeof raw.builtInStates === "object" ? raw.builtInStates : {},
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    quizAttempts: Array.isArray(raw.quizAttempts) ? raw.quizAttempts : [],
    exam: raw.exam && typeof raw.exam.name === "string" && typeof raw.exam.date === "string" ? raw.exam : null,
  };
  writeState(state);
  try {
    if (backup.bestQuiz && typeof backup.bestQuiz === "object") window.localStorage.setItem("scholarai:best-quiz", JSON.stringify(backup.bestQuiz));
    else window.localStorage.removeItem("scholarai:best-quiz");
  } catch { /* the main workspace restore has already completed */ }
}

function reviewDeckCard(deckId: number, cardId: number, rating: number) {
  if (![0, 1, 2, 3].includes(rating)) return { status: 400, data: { error: "Choose a valid review rating." } };
  const state = readState();
  const deck = state.decks.find((item) => item.id === deckId);
  const card = deck?.cards.find((item) => item.id === cardId);
  if (!deck || !card) return { status: 404, data: { error: "Card not found in this local deck." } };
  const next = computeNextState({ ease: card.ease, interval: card.interval, reps: card.reps, lapses: card.lapses }, rating as Rating);
  Object.assign(card, { ease: next.ease, interval: next.interval, reps: next.reps, lapses: next.lapses, dueAt: next.dueAt.toISOString() });
  state.reviews.push({ id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, cardId, deckId, subject: card.subject, front: card.front, rating, reviewedAt: new Date().toISOString() });
  writeState(state);
  return { status: 200, data: { ease: next.ease, interval: next.interval, reps: next.reps, lapses: next.lapses, dueAt: next.dueAt.toISOString() } };
}

function statsPayload() {
  const state = readState();
  const now = new Date();
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const todayReviews = state.reviews.filter((review) => new Date(review.reviewedAt) >= start);
  const days = new Set(state.reviews.map((review) => dayKey(new Date(review.reviewedAt))));
  const cursor = new Date(start);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now); date.setDate(date.getDate() - (6 - index));
    return { label: date.toLocaleDateString("en-US", { weekday: "short" }), count: state.reviews.filter((review) => dayKey(new Date(review.reviewedAt)) === dayKey(date)).length };
  });
  const attempts = state.quizAttempts;
  const dueBuiltIns = FLASHCARDS.reduce((sum, _card, index) => { const saved = state.builtInStates[String(index + 1)]; return sum + (!saved || new Date(saved.dueAt).getTime() <= now.getTime() ? 1 : 0); }, 0);
  const dueCount = state.decks.reduce((sum, deck) => sum + deck.cards.filter((card) => new Date(card.dueAt).getTime() <= now.getTime()).length, 0) + dueBuiltIns;
  const recentReviews = state.reviews.slice(-6).reverse().map((review) => ({ kind: "review" as const, id: review.id, at: review.reviewedAt, title: review.front, subject: review.subject, meta: ["Again", "Hard", "Good", "Easy"][review.rating] ?? "Reviewed" }));
  const recentQuizzes = attempts.slice(-4).reverse().map((attempt) => ({ kind: "quiz" as const, id: attempt.id, at: attempt.createdAt, title: attempt.deck, subject: "Quiz", meta: `${attempt.score}/${attempt.total} · ${Math.round((attempt.score / attempt.total) * 100)}%` }));
  return {
    dueCount,
    reviewedToday: todayReviews.length,
    totalReviews: state.reviews.length,
    streak,
    weekly,
    attempts: {
      total: attempts.length,
      avgPercent: attempts.length ? Math.round(attempts.reduce((sum, item) => sum + item.score / item.total, 0) / attempts.length * 100) : null,
      bestPercent: attempts.length ? Math.round(Math.max(...attempts.map((item) => item.score / item.total * 100))) : null,
      totalQuestionsAnswered: attempts.reduce((sum, item) => sum + item.score, 0),
      totalQuestionsTotal: attempts.reduce((sum, item) => sum + item.total, 0),
    },
    recent: [...recentReviews, ...recentQuizzes].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 7),
  };
}

function planPayload() {
  const state = readState();
  const stats = statsPayload();
  const dueToday = stats.dueCount;
  const exam = state.exam;
  const daysLeft = exam ? Math.max(0, Math.ceil((new Date(`${exam.date}T23:59:59`).getTime() - Date.now()) / 86_400_000)) : 45;
  const subjects = new Map<string, { attempts: number; lapses: number; good: number }>();
  for (const review of state.reviews) {
    const item = subjects.get(review.subject) ?? { attempts: 0, lapses: 0, good: 0 };
    item.attempts += 1; if (review.rating <= 1) item.lapses += 1; if (review.rating >= 2) item.good += 1;
    subjects.set(review.subject, item);
  }
  const weakSubjects = [...subjects.entries()].map(([subject, value]) => ({ subject, attempts: value.attempts, mastery: Math.round(value.good / value.attempts * 100), lapses: value.lapses, due: 0 })).sort((a, b) => a.mastery - b.mastery).slice(0, 5);
  const plan = {
    headline: exam ? `${daysLeft} days to ${exam.name}: keep revision focused` : "A balanced study week, built from your local activity",
    rationale: "This plan is generated from the study data saved in this browser. It is not shared or synced.",
    days: Array.from({ length: 7 }, (_, index) => ({ day: new Date(Date.now() + index * 86_400_000).toLocaleDateString("en-US", { weekday: "short" }), focus: weakSubjects[index % Math.max(1, weakSubjects.length)]?.subject ?? "Core revision", task: index === 0 && dueToday ? `Review ${dueToday} due cards, then solve 10 practice questions.` : "Revise one topic, practise retrieval and record what needs another pass.", minutes: index < 5 ? 35 : 25 })),
    tips: ["Use active recall before rereading notes.", "Keep this browser's local data if you want to retain your progress.", "Export a workspace backup before changing or clearing browsers."],
  };
  return { daysLeft, examName: exam?.name ?? "Your exam", dueToday, cardsTotal: state.decks.reduce((sum, deck) => sum + deck.cards.length, 0), reviewedToday: stats.reviewedToday, quizAvg: stats.attempts.avgPercent, weakSubjects, plan, generatedBy: "local" as const, aiEnabled: false, decks: state.decks.map((deck) => ({ id: deck.id, title: deck.title, subject: deck.subject })) };
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

async function parseBody(init?: RequestInit): Promise<Record<string, unknown>> {
  if (!init?.body || typeof init.body !== "string") return {};
  try { return JSON.parse(init.body) as Record<string, unknown>; } catch { return {}; }
}

/** Browser-only replacement for the former database-backed APIs. Nothing is sent to a server. */
export async function browserFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (typeof window === "undefined") throw new Error("Browser storage is available only in the browser.");
  const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
  const url = new URL(rawUrl, window.location.origin);
  const path = url.pathname;
  const method = (init?.method ?? (typeof input !== "string" && !(input instanceof URL) ? input.method : "GET")).toUpperCase();
  const body = await parseBody(init);
  const state = readState();

  if (path === "/api/decks" && method === "GET") return jsonResponse({ decks: state.decks.map(summarizeDeck), aiEnabled: false });
  const deckMatch = path.match(/^\/api\/decks\/(\d+)(?:\/review)?$/);
  if (deckMatch) {
    const deckId = Number(deckMatch[1]);
    if (path.endsWith("/review") && method === "POST") {
      const result = reviewDeckCard(deckId, Number(body.cardId), Number(body.rating));
      return jsonResponse(result.data, result.status);
    }
    if (method === "GET") {
      const deck = getLocalDeck(deckId);
      return deck ? jsonResponse({ deck }) : jsonResponse({ error: "Deck not found in this browser." }, 404);
    }
    if (method === "DELETE") {
      const next = readState(); next.decks = next.decks.filter((deck) => deck.id !== deckId); writeState(next);
      return jsonResponse({ ok: true });
    }
  }
  if (path === "/api/flashcards" && method === "GET") {
    const cards = FLASHCARDS.map((card, index) => ({ id: index + 1, ...card, state: state.builtInStates[String(index + 1)] ?? null }));
    return jsonResponse({ cards });
  }
  if (path === "/api/progress" && method === "POST") {
    const id = Number(body.flashcardId); const rating = Number(body.rating);
    if (!Number.isInteger(id) || !FLASHCARDS[id - 1] || ![0, 1, 2, 3].includes(rating)) return jsonResponse({ error: "Invalid card or rating." }, 400);
    const current = state.builtInStates[String(id)] ?? { ease: 2.5, interval: 0, reps: 0, lapses: 0, dueAt: new Date().toISOString() };
    const next = computeNextState(current, rating as Rating);
    state.builtInStates[String(id)] = { ...next, dueAt: next.dueAt.toISOString() };
    const card = FLASHCARDS[id - 1]; state.reviews.push({ id: `builtin-${Date.now()}-${id}`, cardId: id, subject: card.subject, front: card.front, rating, reviewedAt: new Date().toISOString() });
    writeState(state);
    return jsonResponse(state.builtInStates[String(id)]);
  }
  if (path === "/api/stats" && method === "GET") return jsonResponse(statsPayload());
  if (path === "/api/exam" && method === "GET") return jsonResponse({ exam: state.exam });
  if (path === "/api/exam" && method === "PUT") {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "My exam";
    const date = typeof body.date === "string" ? body.date : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T00:00:00`).getTime())) return jsonResponse({ error: "Choose a valid exam date." }, 400);
    state.exam = { name: name || "My exam", date }; writeState(state); return jsonResponse({ exam: state.exam });
  }
  if (path === "/api/plan" && method === "POST") return jsonResponse(planPayload());
  if (path === "/api/quiz/generate" && method === "POST") {
    const deck = state.decks.find((item) => item.id === Number(body.deckId));
    if (!deck) return jsonResponse({ error: "Choose a deck saved in this browser." }, 404);
    if (deck.cards.length < 2) return jsonResponse({ error: "Add at least two cards before building a quiz." }, 422);
    const count = Math.max(2, Math.min(20, Number(body.count) || 10));
    const questions = deck.cards.slice(0, count).map((card, index) => {
      const distractors = deck.cards.filter((other) => other.id !== card.id && other.back !== card.back).slice(0, 3).map((other) => other.back);
      const options = [card.back, ...distractors].slice(0, Math.max(2, Math.min(4, distractors.length + 1)));
      for (let i = options.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
      return { id: `local-${deck.id}-${index}`, subject: deck.subject, question: card.front, options, correctIndex: options.indexOf(card.back), explanation: card.back };
    });
    return jsonResponse({ deckTitle: deck.title, deckId: deck.id, questions, generatedBy: "local-deck", warning: "Questions are formed from the saved flashcards in this browser; no AI quiz request was made." });
  }
  if (path === "/api/quiz" && method === "POST") {
    const score = Number(body.score); const total = Number(body.total);
    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) return jsonResponse({ error: "Invalid quiz result." }, 400);
    const attempt = { id: `quiz-${Date.now()}`, deck: typeof body.deck === "string" ? body.deck.slice(0, 120) : "Practice quiz", score: Math.round(score), total: Math.round(total), durationMs: Math.max(0, Number(body.durationMs) || 0), createdAt: new Date().toISOString() };
    state.quizAttempts.push(attempt); writeState(state); return jsonResponse({ ok: true, attempt });
  }
  return jsonResponse({ error: `No local browser handler exists for ${method} ${path}.` }, 404);
}
