import { LINKS } from "./data";

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-10">
      <h2 id="contact-title" className="text-2xl font-bold text-pro-text-primary dark:text-white">Contact</h2>
      <p className="mt-1 text-pro-text-secondary dark:text-neutral-300">Open to AI/ML Engineer roles. Remote or hybrid.</p>
      <ul className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
        <li>
          <a href={`mailto:${LINKS.email}`} className="rounded-full bg-pro-text-primary px-5 py-2.5 text-white dark:bg-white dark:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pro-accent">
            Email me
          </a>
        </li>
        <li>
          <a href={LINKS.github} target="_blank" rel="noreferrer" className="rounded-full border border-pro-border px-5 py-2.5 hover:border-pro-accent hover:text-pro-accent dark:text-white dark:border-white/20 focus-visible:outline-2 focus-visible:outline-pro-accent">
            GitHub
          </a>
        </li>
        <li>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-pro-border px-5 py-2.5 hover:border-pro-accent hover:text-pro-accent dark:text-white dark:border-white/20 focus-visible:outline-2 focus-visible:outline-pro-accent">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={LINKS.resume} download className="rounded-full border border-pro-border px-5 py-2.5 hover:border-pro-accent hover:text-pro-accent dark:text-white dark:border-white/20 focus-visible:outline-2 focus-visible:outline-pro-accent">
            Download resume (PDF)
          </a>
        </li>
      </ul>
      <footer className="mt-10 border-t border-pro-border pt-4 text-xs text-pro-text-muted dark:text-neutral-400 dark:border-white/10">
        <p>Shivam Prasad | Built with FastAPI, React, Pinecone and MongoDB. Live at gwen-xi.vercel.app.</p>
      </footer>
    </section>
  );
}
