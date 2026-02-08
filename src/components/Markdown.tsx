"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 900);
  }

  return (
    <button
      onClick={copy}
      className="rounded-lg border border-zinc-700 bg-zinc-900/60 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-900"
      type="button"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function Markdown({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-zinc-800">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre({ children, ...props }) {
            let codeText = "";
            const child = Array.isArray(children) ? children[0] : children;
            if (React.isValidElement(child)) {
              const raw = (child as React.ReactElement<{ children?: React.ReactNode }>).props
                ?.children;
              if (raw !== undefined) {
                codeText = Array.isArray(raw) ? raw.join("") : String(raw);
                codeText = codeText.replace(/\n$/, "");
              }
            }

            return (
              <div className="relative">
                <div className="absolute right-2 top-2">
                  <CopyButton text={codeText} />
                </div>
                <pre {...props}>{children}</pre>
              </div>
            );
          },
          code({ inline, className, children, ...props }) {
            if (inline) {
              return (
                <code
                  className="rounded bg-zinc-900 px-1 py-0.5 text-zinc-100"
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
