"use client";

import { useState } from "react";
import { Download, FileCheck2, LoaderCircle, Trash2 } from "lucide-react";

type CopyQuestion = {
  question: string;
  maxMarks: number;
  awardedMarks: number;
  mistakes: string[];
  correction: string;
  feedback: string;
};
type Result = {
  perQuestion: CopyQuestion[];
  totalMarks: number;
  awardedMarks: number;
  overallFeedback: string;
  needsTeacherReview: true;
};
type ImagePayload = { mimeType: string; data: string; name: string };

const inputClass = "mt-2 w-full rounded-xl border border-hairline-strong bg-ink-2 px-4 py-3 text-sm text-cream outline-none placeholder:text-cream-faint focus:border-acid";
const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl bg-acid px-5 py-3 text-sm font-bold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result ?? "");
      resolve(value.slice(value.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function downloadCsv(result: Result) {
  const rows = [["Question", "Marks Awarded", "Maximum Marks", "Mistakes", "Correction", "Feedback"]];
  for (const q of result.perQuestion) {
    rows.push([q.question, String(q.awardedMarks), String(q.maxMarks), q.mistakes.join("; "), q.correction, q.feedback]);
  }
  rows.push(["TOTAL", String(result.awardedMarks), String(result.totalMarks), "", "", "Teacher review required"]);
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = "scholarai-copy-review.csv"; a.click(); URL.revokeObjectURL(url);
}

export default function CopyCheckerApp() {
  const [files, setFiles] = useState<File[]>([]);
  const [referenceAnswer, setReferenceAnswer] = useState("");
  const [rubric, setRubric] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function review() {
    setError(""); setResult(null);
    if (!files.length) { setError("Upload at least one answer-sheet page image."); return; }
    if (!referenceAnswer.trim() && !rubric.trim()) { setError("Add a reference answer or marking scheme."); return; }
    if (files.some((f) => !["image/png", "image/jpeg", "image/webp"].includes(f.type) || f.size > 2 * 1024 * 1024)) {
      setError("Use PNG, JPEG or WebP files up to 2 MB each."); return;
    }
    setBusy(true);
    try {
      const images: ImagePayload[] = await Promise.all(files.map(async (file) => ({ mimeType: file.type, data: await fileToBase64(file), name: file.name })));
      const response = await fetch("/api/teacher/copy-checker", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceAnswer, rubric, totalMarks: Number(totalMarks), images }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Evaluation could not be completed.");
      setResult(data as Result);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  function updateMarks(index: number, raw: string) {
    if (!result) return;
    const amount = Math.max(0, Math.min(result.perQuestion[index].maxMarks, Number(raw) || 0));
    const perQuestion = result.perQuestion.map((q, i) => i === index ? { ...q, awardedMarks: amount } : q);
    setResult({ ...result, perQuestion, awardedMarks: Math.min(result.totalMarks, perQuestion.reduce((sum, q) => sum + q.awardedMarks, 0)) });
  }

  return (
    <section className="mx-auto max-w-5xl px-5 pb-24 pt-10 md:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-acid">Teacher workspace / Assessment</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-cream sm:text-5xl">AI Copy Checker</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-cream-dim">Upload handwritten answer pages with a reference answer or rubric. Review question-wise marks, mistakes and suggested corrections.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="surface rounded-2xl p-6">
          <label className="block text-sm font-semibold text-cream">Answer-sheet pages (up to 8)</label>
          <input className={inputClass} type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []).slice(0, 8))} />
          <p className="mt-2 text-xs text-cream-faint">Clear, well-lit PNG/JPG/WebP images; 4 MB maximum per page.</p>
          {files.length > 0 && <div className="mt-3 space-y-2">{files.map((file, i) => <div key={`${file.name}-${i}`} className="flex items-center justify-between rounded-lg bg-ink-2 px-3 py-2 text-xs text-cream-dim"><span className="truncate">{i + 1}. {file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles(files.filter((_, j) => i !== j))} className="ml-3 text-cream-faint hover:text-red-300"><Trash2 size={14}/></button></div>)}</div>}

          <label className="mt-6 block text-sm font-semibold text-cream">Reference answer (optional)</label>
          <textarea className={`${inputClass} min-h-28 resize-y`} value={referenceAnswer} onChange={(e) => setReferenceAnswer(e.target.value)} placeholder="Paste the expected answer or key points..." />
          <label className="mt-5 block text-sm font-semibold text-cream">Marking rubric (optional)</label>
          <textarea className={`${inputClass} min-h-24 resize-y`} value={rubric} onChange={(e) => setRubric(e.target.value)} placeholder="Example: Concept 2 marks, steps 2 marks, final answer 1 mark..." />
          <label className="mt-5 block text-sm font-semibold text-cream">Total marks</label>
          <input className={inputClass} type="number" min="1" max="500" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} />
          {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
          <button type="button" className={`${buttonClass} mt-6 w-full`} disabled={busy} onClick={review}>{busy ? <><LoaderCircle className="size-4 animate-spin"/> Reviewing pages…</> : <><FileCheck2 size={16}/> Review answer sheet</>}</button>
        </div>

        <div className="surface rounded-2xl p-6">
          <h2 className="font-display text-2xl font-semibold text-cream">How review works</h2>
          <ol className="mt-5 space-y-4 text-sm leading-relaxed text-cream-dim">
            <li><strong className="text-cream">1. Upload</strong><br/>Add clear answer-sheet images in page order.</li>
            <li><strong className="text-cream">2. Set expectations</strong><br/>Provide a reference answer, rubric, or both.</li>
            <li><strong className="text-cream">3. Review suggestions</strong><br/>AI proposes marks, mistakes and corrections per question.</li>
            <li><strong className="text-cream">4. Confirm marks</strong><br/>Edit any score before exporting the CSV report.</li>
          </ol>
          <div className="mt-7 rounded-xl border border-acid/25 bg-acid/5 p-4 text-sm leading-relaxed text-cream-dim"><strong className="text-acid">Teacher verification required.</strong> Handwriting can be misread and AI marks may be wrong. This prototype does not submit or finalize grades.</div>
        </div>
      </div>

      {result && <div className="surface mt-8 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-acid">AI draft · editable</p><h2 className="mt-1 font-display text-2xl font-semibold text-cream">Suggested assessment</h2></div><button className="inline-flex items-center gap-2 rounded-xl border border-hairline-strong px-4 py-2 text-sm text-cream hover:border-acid" onClick={() => downloadCsv(result)}><Download size={15}/> Export CSV</button></div>
        <div className="mt-5 flex items-end gap-2"><span className="font-display text-4xl font-semibold text-acid">{result.awardedMarks}</span><span className="pb-1 text-cream-dim">/ {result.totalMarks} marks · edit scores below</span></div>
        <div className="mt-5 space-y-4">{result.perQuestion.map((q, i) => <article key={`${q.question}-${i}`} className="rounded-xl border border-hairline bg-ink-2 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold text-cream">{q.question}</h3><label className="flex items-center gap-2 text-xs text-cream-dim">Marks <input aria-label={`Marks for ${q.question}`} className="w-20 rounded-lg border border-hairline-strong bg-ink px-2 py-1 text-cream" type="number" min="0" max={q.maxMarks} value={q.awardedMarks} onChange={(e) => updateMarks(i, e.target.value)}/> / {q.maxMarks}</label></div>{q.mistakes.length > 0 && <p className="mt-3 text-sm text-orange-200"><strong>Mistakes:</strong> {q.mistakes.join("; ")}</p>}{q.correction && <p className="mt-2 text-sm text-cream-dim"><strong className="text-cream">Correction:</strong> {q.correction}</p>}{q.feedback && <p className="mt-2 text-sm text-cream-faint">{q.feedback}</p>}</article>)}</div>
        {result.overallFeedback && <p className="mt-5 leading-relaxed text-cream-dim">{result.overallFeedback}</p>}
        <p className="mt-5 rounded-lg bg-orange-300/10 px-3 py-2 text-xs text-orange-100">Teacher review required. Marks above are AI suggestions, not final grades.</p>
      </div>}
    </section>
  );
}
