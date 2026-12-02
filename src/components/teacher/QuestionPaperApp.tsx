"use client";

import { useState } from "react";
import { Download, FileText, LoaderCircle } from "lucide-react";

type Paper = {
  title: string;
  instructions: string[];
  questions: { number: number; type: string; question: string; marks: number; answerGuide: string }[];
  markingScheme: string;
  totalMarks: number;
  questionMarks: number;
  durationMinutes: number;
  exactMarksMatch: boolean;
};
const inputClass = "mt-2 w-full rounded-xl border border-hairline-strong bg-ink-2 px-4 py-3 text-sm text-cream outline-none placeholder:text-cream-faint focus:border-acid";
const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl bg-acid px-5 py-3 text-sm font-bold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";
const TYPES = ["MCQ", "Short answer", "Long answer", "Numerical", "True/False"];

function exportMarkdown(paper: Paper, includeAnswers = false) {
  const lines = [`# ${paper.title}`, "", `**Maximum marks:** ${paper.totalMarks}`, `**Duration:** ${paper.durationMinutes} minutes`, "", "## Instructions", ...paper.instructions.map((x) => `- ${x}`), "", "## Questions"];
  for (const q of paper.questions) lines.push(`### Q${q.number}. (${q.type}, ${q.marks} marks)`, q.question, ...(includeAnswers ? [`**Answer guide:** ${q.answerGuide}`] : []), "");
  if (includeAnswers && paper.markingScheme) lines.push("## Marking Scheme", paper.markingScheme);
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = includeAnswers ? "scholarai-question-paper-and-key.md" : "scholarai-question-paper.md"; a.click(); URL.revokeObjectURL(url);
}

export default function QuestionPaperApp() {
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("");
  const [chapters, setChapters] = useState("");
  const [difficulty, setDifficulty] = useState("Mixed");
  const [totalMarks, setTotalMarks] = useState("50");
  const [durationMinutes, setDurationMinutes] = useState("90");
  const [questionTypes, setQuestionTypes] = useState<string[]>(["MCQ", "Short answer", "Long answer"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paper, setPaper] = useState<Paper | null>(null);

  function toggleType(type: string) { setQuestionTypes((old) => old.includes(type) ? old.filter((x) => x !== type) : [...old, type]); }

  async function generate() {
    setError(""); setPaper(null);
    if (!subject.trim() || !level.trim() || !chapters.trim()) { setError("Fill in subject, level and chapters."); return; }
    if (!questionTypes.length) { setError("Choose at least one question type."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/teacher/question-paper", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject, level, chapters, difficulty, totalMarks: Number(totalMarks), durationMinutes: Number(durationMinutes), questionTypes }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Paper generation failed.");
      setPaper(data as Paper);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 pb-24 pt-10 md:px-8">
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.24em] text-acid">Teacher workspace / Assessment</p><h1 className="mt-3 font-display text-4xl font-semibold text-cream sm:text-5xl">Question Paper Generator</h1><p className="mt-3 max-w-2xl leading-relaxed text-cream-dim">Set the syllabus, difficulty and marks. Generate a draft paper with a marking scheme and answer guide.</p></div>
      <div className="surface rounded-2xl p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold text-cream">Subject<input className={inputClass} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Computer Science" /></label>
          <label className="text-sm font-semibold text-cream">Class / level<input className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)} placeholder="e.g. B.Tech 2nd Year" /></label>
          <label className="text-sm font-semibold text-cream sm:col-span-2">Chapters / topics<textarea className={`${inputClass} min-h-28 resize-y`} value={chapters} onChange={(e) => setChapters(e.target.value)} placeholder="List the included chapters and topics..." /></label>
          <label className="text-sm font-semibold text-cream">Difficulty<select className={inputClass} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option><option>Mixed</option></select></label>
          <label className="text-sm font-semibold text-cream">Total marks<input className={inputClass} type="number" min="1" max="500" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} /></label>
          <label className="text-sm font-semibold text-cream">Duration (minutes)<input className={inputClass} type="number" min="5" max="600" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} /></label>
          <fieldset className="sm:col-span-2"><legend className="text-sm font-semibold text-cream">Question types</legend><div className="mt-3 flex flex-wrap gap-2">{TYPES.map((type) => <label key={type} className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold ${questionTypes.includes(type) ? "border-acid bg-acid/10 text-acid" : "border-hairline-strong text-cream-dim"}`}><input type="checkbox" className="sr-only" checked={questionTypes.includes(type)} onChange={() => toggleType(type)} />{type}</label>)}</div></fieldset>
        </div>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
        <button type="button" className={`${buttonClass} mt-6 w-full sm:w-auto`} disabled={busy} onClick={generate}>{busy ? <><LoaderCircle className="size-4 animate-spin"/> Generating…</> : <><FileText size={16}/> Generate paper</>}</button>
      </div>

      {paper && <div className="surface mt-8 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-acid">AI-generated draft</p><h2 className="mt-1 font-display text-2xl font-semibold text-cream">{paper.title}</h2><p className="mt-1 text-sm text-cream-faint">{paper.totalMarks} marks · {paper.durationMinutes} minutes · {paper.questions.length} questions</p></div><div className="flex flex-wrap gap-2"><button onClick={() => exportMarkdown(paper, false)} className="rounded-xl border border-hairline-strong px-3 py-2 text-xs text-cream hover:border-acid"><Download size={14} className="mr-1 inline"/>Paper</button><button onClick={() => exportMarkdown(paper, true)} className="rounded-xl border border-hairline-strong px-3 py-2 text-xs text-cream hover:border-acid"><Download size={14} className="mr-1 inline"/>Paper + key</button></div></div>
        {!paper.exactMarksMatch && <p className="mt-4 rounded-lg bg-orange-300/10 px-3 py-2 text-xs text-orange-100">Question marks total {paper.questionMarks}, not {paper.totalMarks}. Adjust the paper before use.</p>}
        <h3 className="mt-7 text-xs font-bold uppercase tracking-widest text-cream-faint">Instructions</h3><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-cream-dim">{paper.instructions.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <div className="mt-6 space-y-4">{paper.questions.map((q) => <article key={q.number} className="rounded-xl border border-hairline bg-ink-2 p-4"><div className="flex flex-wrap justify-between gap-2"><span className="text-xs font-bold text-acid">Q{q.number} · {q.type}</span><span className="text-xs text-cream-faint">{q.marks} marks</span></div><p className="mt-2 leading-relaxed text-cream">{q.question}</p></article>)}</div>
        <details className="mt-7 rounded-xl border border-hairline p-4"><summary className="cursor-pointer font-semibold text-cream">Show marking scheme and answer guides</summary><div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-cream-dim">{paper.markingScheme || "No separate marking scheme was returned."}{paper.questions.map((q) => `\n\nQ${q.number} answer guide: ${q.answerGuide}`).join("")}</div></details>
        <p className="mt-5 text-xs text-orange-100">Teacher must review question accuracy, syllabus coverage, total marks and answer key before sharing or printing.</p>
      </div>}
    </section>
  );
}
