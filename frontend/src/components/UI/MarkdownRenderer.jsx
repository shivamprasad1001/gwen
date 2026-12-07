import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';

const CodeBlock = ({ language = 'code', children, ...props }) => {
  const [copied, setCopied] = useState(false);

  const extractText = (node) => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (node?.props?.children) return extractText(node.props.children);
    return '';
  };

  const handleCopy = () => {
    const text = extractText(children).replace(/\n$/, '');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-3 rounded-lg border border-pro-border bg-pro-surface overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-pro-border bg-pro-elevated">
        <span className="font-mono text-xs text-pro-text-muted lowercase">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs text-pro-text-secondary hover:text-pro-text-primary hover:bg-pro-surface active:bg-pro-base transition-colors"
        >
          {copied ? (
            <>
              <Check size={14} strokeWidth={1.75} className="text-pro-ok" />
              <span className="text-pro-text-primary">Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} strokeWidth={1.75} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto">
        <code className="text-pro-text-primary font-mono text-sm leading-relaxed" {...props}>
          {children}
        </code>
      </pre>
    </div>
  );
};

const MarkdownRenderer = ({ content }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ node, ...props }) => <h1 className="font-sans text-lg font-semibold text-pro-text-primary mt-5 mb-2" {...props} />,
        h2: ({ node, ...props }) => <h2 className="font-sans text-md font-semibold text-pro-text-primary mt-4 mb-2" {...props} />,
        h3: ({ node, ...props }) => <h3 className="font-sans text-base font-semibold text-pro-text-primary mt-3 mb-1.5" {...props} />,
        p: ({ node, ...props }) => <p className="font-sans text-base text-pro-text-primary mb-3 last:mb-0" {...props} />,
        strong: ({ node, ...props }) => <strong className="font-semibold text-pro-text-primary" {...props} />,
        em: ({ node, ...props }) => <em className="italic text-pro-text-secondary" {...props} />,
        code: ({ node, inline, className, children, ...props }) => {
          const match = /language-([\w-]+)/.exec(className || '');
          const isBlock = !inline && (Boolean(match) || String(children).includes('\n'));
          if (!isBlock) {
            return (
              <code className="font-mono text-sm bg-pro-elevated border border-pro-border rounded-sm px-1.5 py-0.5 text-pro-text-primary" {...props}>
                {children}
              </code>
            );
          }
          return (
            <CodeBlock language={match?.[1] || 'code'} {...props}>
              {children}
            </CodeBlock>
          );
        },
        blockquote: ({ node, ...props }) => (
          <blockquote className="border-l-2 border-pro-accent pl-3 py-1 my-3 text-pro-text-secondary" {...props} />
        ),
        ul: ({ node, ...props }) => <ul className="list-disc pl-5 my-2 space-y-1.5" {...props} />,
        ol: ({ node, ...props }) => <ol className="list-decimal pl-5 my-2 space-y-1.5" {...props} />,
        li: ({ node, ...props }) => <li className="font-sans text-base text-pro-text-primary" {...props} />,
        hr: ({ node, ...props }) => <hr className="border-t border-pro-border my-4" {...props} />,
        a: ({ node, ...props }) => (
          <a
            className="text-pro-accent-text underline underline-offset-2 hover:text-blue-300 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
            {...props}
          />
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default MarkdownRenderer;
