import { PRODUCTS } from "./data";

export default function Products() {
  return (
    <section id="products" aria-labelledby="products-title" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-10">
      <h2 id="products-title" className="text-2xl font-bold text-pro-text-primary dark:text-white">Products</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <article key={p.name} className="rounded-2xl border border-pro-border bg-white p-5 dark:bg-[#211d1a] dark:border-white/10">
            <p className="text-xs font-semibold uppercase tracking-widest text-pro-accent">{p.tag}</p>
            <h3 className="mt-1 text-lg font-bold text-pro-text-primary dark:text-white">{p.name}</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="font-semibold text-pro-text-primary dark:text-neutral-100">Problem</dt>
                <dd className="text-pro-text-secondary dark:text-neutral-300">{p.problem}</dd>
              </div>
              <div>
                <dt className="font-semibold text-pro-text-primary dark:text-neutral-100">What I built</dt>
                <dd className="text-pro-text-secondary dark:text-neutral-300">{p.built}</dd>
              </div>
              <div>
                <dt className="font-semibold text-pro-text-primary dark:text-neutral-100">Stack</dt>
                <dd className="text-pro-text-secondary dark:text-neutral-300">{p.stack.join(", ")}</dd>
              </div>
              {p.metric && (
                <div>
                  <dt className="font-semibold text-pro-text-primary dark:text-neutral-100">Result</dt>
                  <dd className="text-pro-text-secondary dark:text-neutral-300">{p.metric}</dd>
                </div>
              )}
            </dl>
            {p.links.length > 0 && (
              <div className="mt-3 flex gap-3 text-sm font-medium">
                {p.links.map((l) => (
                  <a
                    key={l.label + l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-pro-accent underline-offset-4 hover:text-pro-accent focus-visible:outline-2 focus-visible:outline-pro-accent"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
