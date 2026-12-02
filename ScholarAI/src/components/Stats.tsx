export default function Stats() {
  const items = [
    ["Student workspace", "Doubt solving, study planning and revision"],
    ["Teacher workspace", "Copy review and paper preparation drafts"],
    ["AI-assisted tools", "Gemini-powered generation when configured"],
    ["Study persistence", "Saved locally in this browser, with manual backup export"],
  ];
  return (
    <section className="relative border-y border-hairline bg-ink-2/50">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:grid-cols-2 md:grid-cols-4 md:px-8">
        {items.map(([title, detail]) => (
          <div key={title} className="text-center">
            <div className="font-display text-xl font-semibold text-cream">{title}</div>
            <p className="mt-2 text-xs leading-relaxed text-cream-faint">{detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
