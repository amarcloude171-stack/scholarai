"use client";

import { useRef, useState } from "react";
import { Download, FileUp, RotateCcw, Trash2 } from "lucide-react";
import { exportLocalWorkspace, importLocalWorkspace } from "@/lib/browser-store";

export default function LocalDataTools() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);

  function downloadBackup() {
    try {
      const blob = new Blob([exportLocalWorkspace()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `scholarai-local-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setError(false);
      setMessage("Your local backup was exported.");
    } catch (err) {
      setError(true);
      setMessage(err instanceof Error ? err.message : "Could not export a backup.");
    }
  }

  async function restoreBackup(file?: File) {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      importLocalWorkspace(parsed);
      setError(false);
      setMessage("Backup imported. Refresh the page to see all restored items.");
    } catch (err) {
      setError(true);
      setMessage(err instanceof Error ? err.message : "Could not import this file.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function clearLocalData() {
    if (!window.confirm("Clear all ScholarAI study data saved in this browser? This cannot be undone. Export a backup first if needed.")) return;
    try {
      window.localStorage.removeItem("scholarai:local-workspace:v1");
      window.localStorage.removeItem("scholarai:best-quiz");
      setError(false);
      setMessage("Local ScholarAI data cleared from this browser.");
    } catch {
      setError(true);
      setMessage("This browser did not allow local data to be cleared.");
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 md:px-8">
      <div className="surface rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-cream-faint">This browser only</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-cream">Local study data</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cream-dim">Your decks, card reviews, quiz attempts and exam date stay on this device. They are not uploaded to a ScholarAI database and do not sync to another browser.</p>
          </div>
          <span className="rounded-full border border-acid/30 bg-acid/10 px-3 py-1 text-[0.65rem] font-semibold text-acid">Browser storage</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={downloadBackup} className="press inline-flex items-center gap-2 rounded-full bg-acid px-4 py-2.5 text-sm font-bold text-ink"><Download className="size-4"/> Export backup</button>
          <button onClick={() => inputRef.current?.click()} className="press inline-flex items-center gap-2 rounded-full border border-hairline-strong px-4 py-2.5 text-sm font-semibold text-cream"><FileUp className="size-4"/> Import backup</button>
          <button onClick={clearLocalData} className="press inline-flex items-center gap-2 rounded-full border border-ember/40 px-4 py-2.5 text-sm font-semibold text-ember"><Trash2 className="size-4"/> Clear local data</button>
          <input ref={inputRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => void restoreBackup(event.target.files?.[0])}/>
        </div>
        {message && <p role="status" className={`mt-4 text-sm ${error ? "text-ember" : "text-acid"}`}>{message}</p>}
        <p className="mt-4 text-xs leading-relaxed text-cream-faint">Important: browser cleanup can erase local study data. Do not use a shared/public computer for personal material. When you request an AI feature, the text or files you submit are sent to Gemini for processing.</p>
      </div>
    </section>
  );
}
