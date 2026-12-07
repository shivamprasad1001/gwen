import { METHOD, SKILLS } from "./data";

export function Method() {
  return (
    <section id="method" aria-labelledby="method-title" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-10">
      <h2 id="method-title" className="text-2xl font-bold text-pro-text-primary dark:text-white">How I build</h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {METHOD.map((m, i) => (
          <li key={m.step} className="rounded-2xl border border-pro-border bg-white p-4 dark:bg-[#211d1a] dark:border-white/10">
            <p className="text-xs font-bold text-pro-accent">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="font-bold text-pro-text-primary dark:text-white">{m.step}</h3>
            <p className="mt-1 text-sm text-pro-text-secondary dark:text-neutral-300">{m.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-10">
      <h2 id="skills-title" className="text-2xl font-bold text-pro-text-primary dark:text-white">Skills</h2>
      <div className="mt-4 space-y-2">
        {SKILLS.map((s) => (
          <div key={s.group} className="rounded-xl border border-pro-border bg-white px-4 py-3 dark:bg-[#211d1a] dark:border-white/10">
            <h3 className="text-sm font-bold text-pro-text-primary dark:text-white">{s.group}</h3>
            <p className="text-sm text-pro-text-secondary dark:text-neutral-300">{s.items}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
