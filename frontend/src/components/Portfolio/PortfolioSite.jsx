import Nav from "./Nav";
import Hero from "./Hero";
import DemoSection from "./DemoSection";
import Products from "./Products";
import { Method, Skills } from "./Method";
import Contact from "./Contact";

export default function PortfolioSite(props) {
  return (
    <div className="min-h-dvh bg-pro-base text-pro-text-primary dark:bg-[#1a1714] dark:text-neutral-100">
      <a href="/chat" onClick={(e) => { e.preventDefault(); props.onChatClick?.(); }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:px-4 focus:py-2">
        Skip to live demo
      </a>
      <Nav onChatClick={props.onChatClick} />
      <main>
        <Hero onChatClick={props.onChatClick} />
        <DemoSection {...props} />
        <Products />
        <Method />
        <Skills />
        <Contact />
      </main>
    </div>
  );
}
