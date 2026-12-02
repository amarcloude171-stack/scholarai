import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const WORKFLOWS = [
  { title: "Understand", body: "Ask a subject question and get a guided explanation. Gemini responses require a configured server-side key." },
  { title: "Prepare", body: "Turn a topic, PDF text or study image into flashcards and practice questions." },
  { title: "Assess", body: "Draft question papers and review handwritten answer pages, then let the teacher verify the result." },
];

export default function Voices() {
  return (
    <section id="workflows" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading tag="Workflows" title={<>One workspace.<br/><span className="italic text-acid">Two academic roles.</span></>} lede="A practical set of student learning and teacher assessment workflows. AI outputs remain reviewable drafts." />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {WORKFLOWS.map((item, i) => (
            <Reveal key={item.title} delay={i * 90}>
              <article className="surface h-full rounded-2xl p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-acid">0{i + 1}</p>
                <h3 className="mt-4 font-display text-2xl font-semibold text-cream">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-cream-dim">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
