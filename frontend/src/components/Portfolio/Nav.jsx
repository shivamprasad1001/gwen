import { LINKS } from "./data";

const links = [
  { href: "#demo", label: "Demo" },
  { href: "#products", label: "Products" },
  { href: "#method", label: "Method" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ onChatClick }) {
  return (
    <header className="sticky top-0 z-40 border-b border-pro-border bg-pro-base/90 backdrop-blur dark:bg-[#1a1714]/90 dark:border-white/10">
      <nav aria-label="Primary" className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <a href="#top" className="font-bold tracking-tight text-pro-text-primary dark:text-white rounded focus-visible:outline-2 focus-visible:outline-pro-accent">
          Shivam Prasad <span className="font-normal text-pro-text-secondary dark:text-neutral-400">| AI/ML Engineer</span>
        </a>
        <ul className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href === "#demo" ? "/chat" : l.href}
                onClick={(e) => {
                  if (l.href === "#demo") {
                    e.preventDefault();
                    onChatClick?.();
                  }
                }}
                className="rounded px-2 py-2 text-pro-text-secondary hover:text-pro-accent dark:text-neutral-300 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-pro-accent"
              >
                {l.label === "Demo" ? "Chat" : l.label}
              </a>
            </li>
          ))}
          <li className="hidden sm:block">
            <a
              href={LINKS.github}
              target="_blank"
              rel="noreferrer"
              className="ml-2 rounded-full border border-pro-border px-3 py-1.5 font-medium hover:border-pro-accent hover:text-pro-accent dark:border-white/20 dark:hover:border-white focus-visible:outline-2 focus-visible:outline-pro-accent"
            >
              GitHub
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
