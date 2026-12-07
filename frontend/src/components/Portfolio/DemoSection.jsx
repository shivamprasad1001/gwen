import ChatWindow from "../Chat/ChatWindow";
import InputBar from "../Input/InputBar";

export default function DemoSection({ messages, isLoading, onSend, suggestions, suggestionsVisible, setSuggestionsVisible, onNewChat, error }) {
  return (
    <section id="demo" aria-labelledby="demo-title" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-10">
      <h2 id="demo-title" className="text-2xl font-bold text-pro-text-primary dark:text-white">Live demo</h2>
      <p className="mt-1 text-pro-text-secondary dark:text-neutral-300">
        Gwen, a production RAG assistant. Ask about projects, stack or research.
      </p>
      <div className="mt-4 overflow-hidden rounded-2xl border border-pro-border bg-white dark:bg-[#211d1a] dark:border-white/10">
        <div className="flex items-center justify-between border-b border-pro-border px-4 py-2 dark:border-white/10">
          <p className="text-sm font-medium text-pro-text-secondary dark:text-neutral-300">Gwen | RAG over curated knowledge base</p>
          <button
            onClick={onNewChat}
            className="rounded-full border border-pro-border px-3 py-1 text-xs font-medium hover:border-pro-accent hover:text-pro-accent dark:border-white/20 dark:text-neutral-200 focus-visible:outline-2 focus-visible:outline-pro-accent"
          >
            New chat
          </button>
        </div>
        <div className="h-[480px] overflow-hidden md:h-[560px] flex flex-col">
          <ChatWindow messages={messages} isLoading={isLoading} onSendMessage={onSend} />
          <InputBar
            onSend={onSend}
            isLoading={isLoading}
            suggestions={suggestions}
            suggestionsVisible={suggestionsVisible}
            setSuggestionsVisible={setSuggestionsVisible}
          />
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </section>
  );
}
