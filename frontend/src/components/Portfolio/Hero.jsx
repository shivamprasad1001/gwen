import { LINKS } from "./data";

export default function Hero({ onChatClick }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto max-w-5xl px-4 pb-10 pt-12 md:pt-20">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-pro-accent">Shivam Prasad | AI/ML Engineer</p>
      <h1 id="hero-title" className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-pro-text-primary dark:text-white md:text-6xl">
        End-to-end AI products: from data to deployment.
      </h1>
      <p className="mt-4 max-w-2xl text-base text-pro-text-secondary dark:text-neutral-300 md:text-lg">
        I train models and ship live systems, not API demos.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="/chat"
          onClick={(e) => { e.preventDefault(); onChatClick?.(); }}
          className="rounded-full bg-pro-text-primary px-6 py-3 font-medium text-white hover:opacity-90 dark:bg-white dark:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pro-accent"
        >
          Try Gwen live
        </a>
        <a
          href={LINKS.github}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-pro-border px-6 py-3 font-medium text-pro-text-primary hover:border-pro-accent hover:text-pro-accent dark:text-white dark:border-white/20 dark:hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pro-accent"
        >
          View GitHub
        </a>
      </div>
    </section>
  );
}
