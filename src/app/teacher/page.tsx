import Link from "next/link";
import Nav from "@/components/Nav";
import AppTabs from "@/components/AppTabs";
import Footer from "@/components/Footer";
import { ClipboardCheck, FileQuestion, BarChart3, Users, BookOpenCheck } from "lucide-react";

export const metadata = { title: "Teacher Dashboard — ScholarAI", description: "Teacher assessment workspace for ScholarAI." };

const tools = [
  { href: "/teacher/copy-checker", title: "AI Copy Checker", body: "Review handwritten answer sheets, view question-wise marks and corrections, edit scores and export CSV.", icon: ClipboardCheck },
  { href: "/teacher/question-paper", title: "Question Paper Generator", body: "Create a question paper and marking scheme from subject, chapters, difficulty and marks.", icon: FileQuestion },
];
const planned = ["Question bank and reusable questions", "Assignment and classroom management", "Notes and study-material distribution", "Local performance summaries", "Downloadable teacher reports"];

export default function TeacherDashboardPage() {
  return <main className="relative min-h-screen bg-ink text-cream"><Nav/><AppTabs/><section className="mx-auto max-w-6xl px-5 pb-24 pt-10 md:px-8"><p className="text-xs font-bold uppercase tracking-[0.24em] text-acid">ScholarAI / Teacher workspace</p><h1 className="mt-3 font-display text-4xl font-semibold text-cream sm:text-5xl">Teacher Dashboard</h1><p className="mt-3 max-w-2xl leading-relaxed text-cream-dim">Assessment preparation and AI-assisted review tools in one place. AI outputs are drafts and must be checked by a teacher.</p><div className="mt-8 grid gap-5 md:grid-cols-2">{tools.map((tool) => <Link key={tool.href} href={tool.href} className="surface group rounded-2xl p-6 transition hover:-translate-y-1 hover:border-acid/40"><div className="grid size-12 place-items-center rounded-xl bg-acid/10 text-acid"><tool.icon size={23}/></div><h2 className="mt-5 font-display text-2xl font-semibold text-cream">{tool.title}</h2><p className="mt-2 leading-relaxed text-cream-dim">{tool.body}</p><span className="mt-5 inline-block text-sm font-bold text-acid">Open tool →</span></Link>)}</div><div className="surface mt-8 rounded-2xl p-6"><div className="flex items-center gap-3"><BarChart3 className="text-acid"/><h2 className="font-display text-2xl font-semibold">More teacher tools</h2></div><p className="mt-2 text-sm text-cream-faint">These requested tools are not yet implemented in this build. They are listed clearly rather than shown as working features.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{planned.map((item) => <div key={item} className="flex items-start gap-2 rounded-xl bg-ink-2 p-3 text-sm text-cream-dim"><BookOpenCheck className="mt-0.5 size-4 shrink-0 text-cream-faint"/>{item}</div>)}</div></div><div className="mt-6 rounded-xl border border-orange-300/25 bg-orange-300/5 p-4 text-sm leading-relaxed text-cream-dim"><strong className="text-orange-200">Open workspace:</strong> No login, accounts, admin panel or central database are used. Do not enter confidential student records. Files and generated reports stay in your current browser/device unless you explicitly send content to Gemini for AI processing.</div></section><Footer/></main>;
}
